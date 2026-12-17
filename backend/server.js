
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { GoogleGenAI } from '@google/genai';
import WebSocket, { WebSocketServer } from 'ws';
import { calculateDirection, executableQuote, executableSellQuote, positiveFinite } from './arbitrageEngine.js';
import { createAlertEvaluator } from './telegramAlerts.js';
import { buildMarketContext, needsMarketContext } from './sorapilotContext.js';

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_MESSAGE_LENGTH = 4000;
const BINANCE_BASE_URL = (
  process.env.BINANCE_BASE_URL || 'https://api.binance.com'
).replace(/\/$/, '');
const MARKET_DATA_PAIRS = (process.env.MARKET_DATA_PAIRS ||
  'BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT,XRPUSDT')
  .split(',')
  .map((symbol) => symbol.trim().toUpperCase())
  .filter((symbol) => /^[A-Z0-9]{5,20}$/.test(symbol));
const MARKET_DATA_CACHE_MS = Math.max(
  1000,
  Number.parseInt(process.env.MARKET_DATA_CACHE_MS || '15000', 10) || 15000
);
const BINANCE_TIMEOUT_MS = Math.max(
  1000,
  Number.parseInt(process.env.BINANCE_TIMEOUT_MS || '8000', 10) || 8000
);
const BINANCE_WS_URL = (
  process.env.BINANCE_WS_URL || 'wss://stream.binance.com:9443'
).replace(/\/$/, '');
const ETHEREUM_RPC_URL = (
  process.env.ETHEREUM_RPC_URL || 'https://ethereum.publicnode.com'
).replace(/\/$/, '');
const DEX_DATA_CACHE_MS = Math.max(
  1000,
  Number.parseInt(process.env.DEX_DATA_CACHE_MS || '30000', 10) || 30000
);
const DEX_REQUEST_TIMEOUT_MS = Math.max(
  1000,
  Number.parseInt(process.env.DEX_REQUEST_TIMEOUT_MS || '10000', 10) || 10000
);

const UNISWAP_ETH_USDC_POOL = '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640';
const USDC_ADDRESS = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
const WETH_ADDRESS = '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2';

let marketDataCache = null;
let dexDataCache = null;
let binanceUpstream = null;
let upstreamReconnectTimer = null;
let upstreamReconnectAttempt = 0;
let upstreamLastUpdate = null;
let upstreamStatus = 'RECONNECTING';
const TELEGRAM_API_BASE = (
  process.env.TELEGRAM_API_BASE || 'https://api.telegram.org'
).replace(/\/$/, '');
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
let configuredTelegramChatId = process.env.TELEGRAM_CHAT_ID || '';

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '200kb' }));

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SoraPilot AI backend' });
});

async function sendTelegramMessage({ chatId, text }) {
  if (!TELEGRAM_BOT_TOKEN) throw new Error('Telegram bot is not configured.');
  const response = await fetch(`${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Telegram API returned HTTP ${response.status}.`);
  const payload = await response.json();
  if (!payload.ok) throw new Error('Telegram API rejected the notification.');
}

const evaluateTelegramAlert = createAlertEvaluator({ sendTelegram: sendTelegramMessage });

app.post('/api/telegram/configure', (req, res) => {
  const chatId = typeof req.body?.chatId === 'string' ? req.body.chatId.trim() : '';
  if (!/^-?\d+$/.test(chatId)) {
    return res.status(400).json({ error: 'A valid Telegram chat ID is required.' });
  }
  configuredTelegramChatId = chatId;
  return res.json({ configured: true });
});

app.post('/api/alerts/evaluate', async (req, res) => {
  const chatId = (
    typeof req.body?.chatId === 'string' ? req.body.chatId.trim() : ''
  ) || configuredTelegramChatId;
  const route = req.body?.route;
  const payload = req.body?.payload;
  const directionName = req.body?.direction;
  const direction = payload?.directions?.find(
    (candidate) => candidate.direction === directionName,
  );

  if (!route || typeof route.id !== 'string') {
    return res.status(400).json({ error: 'A saved route is required.' });
  }
  if (!directionName || !direction) {
    return res.status(400).json({ error: 'A valid live route direction is required.' });
  }

  const result = await evaluateTelegramAlert({
    route,
    direction,
    chatId,
    payload,
  });
  return res.json(result);
});

async function fetchBinanceMarketData() {
  const symbolsParam = encodeURIComponent(JSON.stringify(MARKET_DATA_PAIRS));
  const url = `${BINANCE_BASE_URL}/api/v3/ticker/24hr?symbols=${symbolsParam}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'SoraSignals-Assignment/1.0' },
        signal: AbortSignal.timeout(BINANCE_TIMEOUT_MS)
      });

      if (response.ok) {
        const payload = await response.json();
        if (!Array.isArray(payload)) {
          throw new Error('Binance returned an unexpected market-data response.');
        }
        return payload;
      }

      if ((response.status === 429 || response.status === 418) && attempt === 0) {
        const retryAfter = Number.parseInt(response.headers.get('retry-after') || '1', 10);
        await new Promise((resolve) =>
          setTimeout(resolve, Math.min(Math.max(retryAfter || 1, 1), 5) * 1000)
        );
        continue;
      }

      if (response.status === 451) {
        throw new Error('Binance market data is unavailable from this server location.');
      }

      throw new Error(`Binance returned HTTP ${response.status}.`);
    } catch (error) {
      if (attempt === 1) throw error;
      if (error instanceof TypeError || error?.name === 'TimeoutError') continue;
      throw error;
    }
  }

  throw new Error('Unable to retrieve Binance market data.');
}

app.get('/api/market-data', async (req, res) => {
  const now = Date.now();

  if (marketDataCache && now - marketDataCache.retrievedAt < MARKET_DATA_CACHE_MS) {
    return res.json(marketDataCache.payload);
  }

  try {
    const tickers = await fetchBinanceMarketData();
    const configuredSymbols = new Set(MARKET_DATA_PAIRS);
    const marketData = tickers
      .filter((ticker) =>
        ticker &&
        typeof ticker === 'object' &&
        configuredSymbols.has(String(ticker.symbol).toUpperCase())
      )
      .map((ticker) => ({
        symbol: String(ticker.symbol),
        price: String(ticker.lastPrice),
        priceChange24h: String(ticker.priceChange),
        priceChangePercent24h: String(ticker.priceChangePercent),
        volume24h: String(ticker.volume),
        quoteVolume24h: String(ticker.quoteVolume)
      }))
      .filter((ticker) =>
        [ticker.price, ticker.priceChange24h, ticker.priceChangePercent24h,
          ticker.volume24h, ticker.quoteVolume24h].every((value) =>
          value !== 'undefined' && value !== 'null'
        )
      );

    const payload = {
      source: 'Binance public market data',
      retrievedAt: new Date().toISOString(),
      stale: false,
      pairs: marketData
    };
    marketDataCache = { retrievedAt: now, payload };
    return res.json(payload);
  } catch (error) {
    if (marketDataCache) {
      return res.json({
        ...marketDataCache.payload,
        stale: true,
        warning: 'Live Binance data could not be refreshed; cached data is shown.'
      });
    }

    const message = error instanceof Error ? error.message : 'Unknown market-data error.';
    console.error('Binance market-data request failed:', message);
    return res.status(503).json({
      error: 'Binance market data is temporarily unavailable.'
    });
  }
});

function strip0x(value) {
  return value.startsWith('0x') ? value.slice(2) : value;
}

function decodeUint256(hexValue) {
  if (typeof hexValue !== 'string' || !/^0x[0-9a-fA-F]{1,64}$/.test(hexValue)) {
    throw new Error('RPC returned invalid uint256 data.');
  }
  return BigInt(hexValue);
}

function decodeSlot0(hexValue) {
  if (typeof hexValue !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hexValue)) {
    throw new Error('RPC returned invalid Uniswap slot0 data.');
  }
  const data = strip0x(hexValue).padStart(448, '0');
  const sqrtPriceX96 = BigInt(`0x${data.slice(0, 64)}`);
  const tickUnsigned = BigInt(`0x${data.slice(64, 128)}`);
  const tick = tickUnsigned >= (1n << 255n)
    ? tickUnsigned - (1n << 256n)
    : tickUnsigned;
  return { sqrtPriceX96, tick };
}

function formatTokenAmount(rawValue, decimals, fractionDigits = 6) {
  const divisor = 10n ** BigInt(decimals);
  const whole = rawValue / divisor;
  const fraction = rawValue % divisor;
  if (fraction === 0n) return whole.toString();
  const digits = fraction.toString().padStart(decimals, '0').slice(0, fractionDigits);
  return `${whole}.${digits.replace(/0+$/, '') || '0'}`;
}

async function ethereumRpc(requests) {
  const response = await fetch(ETHEREUM_RPC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'SoraSignals-Assignment/1.0'
    },
    body: JSON.stringify(requests),
    signal: AbortSignal.timeout(DEX_REQUEST_TIMEOUT_MS)
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Ethereum RPC rate limit exceeded.');
    }
    throw new Error(`Ethereum RPC returned HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error('Ethereum RPC returned an unexpected response.');
  }
  for (const result of payload) {
    if (result.error) {
      throw new Error(`Ethereum RPC error: ${result.error.message || 'request failed'}`);
    }
  }
  return payload;
}

function formatUsdPrice(sqrtPriceX96) {
  const q96 = 1n << 96n;
  if (sqrtPriceX96 <= 0n) throw new Error('Uniswap pool returned an invalid sqrt price.');
  const scaled = (10n ** 18n) * q96 * q96;
  const priceScaled = scaled / (sqrtPriceX96 * sqrtPriceX96);
  const whole = priceScaled / 1000000n;
  const fraction = (priceScaled % 1000000n).toString().padStart(6, '0').replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

app.get('/api/dex/market-data', async (req, res) => {
  const pair = typeof req.query.pair === 'string'
    ? req.query.pair.trim().toUpperCase().replace(/\s+/g, '')
    : 'ETH/USDC';
  if (pair !== 'ETH/USDC') {
    return res.status(400).json({
      error: 'Unsupported DEX pair.',
      supportedPairs: ['ETH/USDC']
    });
  }

  const now = Date.now();
  if (dexDataCache && now - dexDataCache.retrievedAt < DEX_DATA_CACHE_MS) {
    return res.json(dexDataCache.payload);
  }

  const balanceOfSelector = '0x70a08231';
  const addressArgument = (address) => address.slice(2).padStart(64, '0');
  const requests = [
    { jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] },
    { jsonrpc: '2.0', id: 2, method: 'eth_call', params: [{ to: UNISWAP_ETH_USDC_POOL, data: '0x3850c7bd' }, 'latest'] },
    { jsonrpc: '2.0', id: 3, method: 'eth_call', params: [{ to: UNISWAP_ETH_USDC_POOL, data: '0x1a686502' }, 'latest'] },
    { jsonrpc: '2.0', id: 4, method: 'eth_call', params: [{ to: USDC_ADDRESS, data: `${balanceOfSelector}${addressArgument(UNISWAP_ETH_USDC_POOL)}` }, 'latest'] },
    { jsonrpc: '2.0', id: 5, method: 'eth_call', params: [{ to: WETH_ADDRESS, data: `${balanceOfSelector}${addressArgument(UNISWAP_ETH_USDC_POOL)}` }, 'latest'] }
  ];

  try {
    const results = await ethereumRpc(requests);
    const byId = new Map(results.map((result) => [result.id, result]));
    const blockNumberHex = byId.get(1)?.result;
    const slot0 = decodeSlot0(byId.get(2)?.result);
    const activeLiquidity = decodeUint256(byId.get(3)?.result);
    const usdcBalance = decodeUint256(byId.get(4)?.result);
    const wethBalance = decodeUint256(byId.get(5)?.result);

    if (typeof blockNumberHex !== 'string') {
      throw new Error('Ethereum RPC returned no block number.');
    }

    const blockResponse = await ethereumRpc([
      {
        jsonrpc: '2.0',
        id: 6,
        method: 'eth_getBlockByNumber',
        params: [blockNumberHex, false]
      }
    ]);
    const block = blockResponse[0]?.result;
    const timestampHex = block?.timestamp;
    const retrievedAt = typeof timestampHex === 'string'
      ? new Date(Number.parseInt(timestampHex, 16) * 1000).toISOString()
      : new Date().toISOString();

    const payload = {
      source: 'Ethereum RPC + Uniswap V3 pool',
      protocol: 'Uniswap V3',
      network: 'Ethereum',
      pair: 'ETH/USDC',
      poolAddress: UNISWAP_ETH_USDC_POOL,
      feeTier: 500,
      retrievedAt,
      blockNumber: Number.parseInt(blockNumberHex, 16),
      stale: false,
      priceUsdcPerEth: formatUsdPrice(slot0.sqrtPriceX96),
      sqrtPriceX96: slot0.sqrtPriceX96.toString(),
      tick: slot0.tick.toString(),
      activeLiquidity: activeLiquidity.toString(),
      reserves: {
        usdcRaw: usdcBalance.toString(),
        usdc: formatTokenAmount(usdcBalance, 6),
        wethRaw: wethBalance.toString(),
        weth: formatTokenAmount(wethBalance, 18)
      }
    };

    dexDataCache = { retrievedAt: now, payload };
    return res.json(payload);
  } catch (error) {
    if (dexDataCache) {
      return res.json({
        ...dexDataCache.payload,
        stale: true,
        warning: 'Live DEX data could not be refreshed; cached data is shown.'
      });
    }
    console.error('DEX market-data request failed:', error instanceof Error ? error.message : error);
    return res.status(503).json({
      error: 'Ethereum Uniswap V3 market data is temporarily unavailable.'
    });
  }
});

function uint256Hex(value) {
  return value.toString(16).padStart(64, '0');
}

function addressHex(address) {
  return address.slice(2).toLowerCase().padStart(64, '0');
}

function encodeQuoterExactInputSingle(tokenIn, tokenOut, amountIn, fee) {
  const selector = '0xc6a5026a';
  return `${selector}${addressHex(tokenIn)}${addressHex(tokenOut)}${uint256Hex(amountIn)}${uint256Hex(BigInt(fee))}${uint256Hex(0n)}`;
}

async function binanceDepth(symbol) {
  const response = await fetch(
    `${BINANCE_BASE_URL}/api/v3/depth?symbol=${encodeURIComponent(symbol)}&limit=1000`,
    { headers: { 'User-Agent': 'SoraSignals-Assignment/1.0' }, signal: AbortSignal.timeout(BINANCE_TIMEOUT_MS) }
  );
  if (!response.ok) throw new Error(`Binance depth returned HTTP ${response.status}.`);
  const payload = await response.json();
  if (!Array.isArray(payload.asks) || !Array.isArray(payload.bids)) {
    throw new Error('Binance returned invalid depth data.');
  }
  return payload;
}

app.get('/api/arbitrage/cex-dex', async (req, res) => {
  const pair = typeof req.query.pair === 'string'
    ? req.query.pair.trim().toUpperCase().replace(/\s+/g, '')
    : 'ETH/USDC';
  const notionalUsd = Number(req.query.notionalUsd);

  if (pair !== 'ETH/USDC') {
    return res.status(400).json({ error: 'Unsupported pair.', supportedPairs: ['ETH/USDC'] });
  }
  if (!Number.isFinite(notionalUsd) || notionalUsd < 100 || notionalUsd > 1000000) {
    return res.status(400).json({ error: 'notionalUsd must be between 100 and 1000000.' });
  }

  try {
    const [depth, dexPayload] = await Promise.all([
      binanceDepth('ETHUSDC'),
      (async () => {
        const response = await fetch(`${process.env.INTERNAL_BASE_URL || 'http://127.0.0.1:' + String(PORT)}/api/dex/market-data?pair=ETH%2FUSDC`);
        if (!response.ok) throw new Error('Uniswap market data unavailable.');
        return response.json();
      })()
    ]);

    if (dexPayload.stale) throw new Error('Uniswap market data is stale.');
    const dexSpot = positiveFinite(dexPayload.priceUsdcPerEth);
    if (!dexSpot) throw new Error('Uniswap market price unavailable.');

    const asks = executableQuote(depth.asks, notionalUsd);
    const ethToSell = notionalUsd / dexSpot;
    const bids = executableSellQuote(depth.bids, ethToSell);
    if (!asks) throw new Error('Binance ask liquidity is insufficient for the requested notional.');
    if (!bids) throw new Error('Binance bid liquidity is insufficient for the requested notional.');

    const quoter = '0x61fFE014bA17989E743c5F6cB21bf9697530B21e';
    const wethAddress = WETH_ADDRESS;
    const usdcAddress = USDC_ADDRESS;
    const wethAmountIn = BigInt(Math.max(1, Math.round(notionalUsd / dexSpot * 1e18)));
    const usdcAmountIn = BigInt(Math.max(1, Math.round(notionalUsd * 1e6)));
    const quoterRequests = [
      { jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: quoter, data: encodeQuoterExactInputSingle(wethAddress, usdcAddress, wethAmountIn, 500) }, 'latest'] },
      { jsonrpc: '2.0', id: 2, method: 'eth_call', params: [{ to: quoter, data: encodeQuoterExactInputSingle(usdcAddress, wethAddress, usdcAmountIn, 500) }, 'latest'] }
    ];
    const quoterResults = await ethereumRpc(quoterRequests);
    const decodeQuotedAmount = (result) => {
      if (!/^0x[0-9a-fA-F]+$/.test(result || '')) throw new Error('Quoter returned invalid data.');
      return BigInt(`0x${strip0x(result).padStart(256, '0').slice(0, 64)}`);
    };
    const dexUsdcForEth = Number(decodeQuotedAmount(quoterResults[0]?.result)) / 1e6;
    const wethOut = Number(decodeQuotedAmount(quoterResults[1]?.result)) / 1e18;
    const dexEthPerUsdc = wethOut / notionalUsd;

    const binanceFeeBps = Number(process.env.BINANCE_FEE_BPS || 10);
    const dexFeeBps = 5;
    const gasLimit = Number(process.env.ARBITRAGE_GAS_LIMIT || 180000);
    const gasPriceRequests = [
      { jsonrpc: '2.0', id: 3, method: 'eth_gasPrice', params: [] }
    ];
    const gasPriceResults = await ethereumRpc(gasPriceRequests);
    const gasPriceWei = decodeUint256(gasPriceResults[0]?.result);
    const gasEth = Number(gasPriceWei) * gasLimit / 1e18;
    const gasUsd = gasEth * dexSpot;
    const slippageBps = Math.max(
      1,
      Number(process.env.ARBITRAGE_SLIPPAGE_BPS || 10)
    );

    const cexToDex = calculateDirection({
      direction: 'CEX_TO_DEX',
      notionalUsd,
      cexBuyAsk: asks.averagePrice,
      dexUsdcForEth: dexUsdcForEth / (notionalUsd / dexSpot),
      binanceFeeBps,
      dexFeeBps,
      gasUsd,
      slippageBps
    });
    const dexToCex = calculateDirection({
      direction: 'DEX_TO_CEX',
      notionalUsd,
      cexSellBid: bids.averagePrice,
      dexEthForUsdc: dexEthPerUsdc,
      binanceFeeBps,
      dexFeeBps,
      gasUsd,
      slippageBps
    });

    return res.json({
      source: {
        cex: 'Binance public depth endpoint',
        dex: 'Ethereum RPC + Uniswap V3 QuoterV2',
      },
      pair: 'ETH/USDC',
      notionalUsd,
      timestamps: {
        binanceDepth: new Date().toISOString(),
        dexPool: dexPayload.retrievedAt
      },
      cex: {
        buyAsk: asks,
        sellBid: bids
      },
      dex: {
        poolAddress: UNISWAP_ETH_USDC_POOL,
        quoterAddress: quoter,
        feeTier: 500,
        usdcPerEth: dexUsdcForEth / (notionalUsd / dexSpot)
      },
      costs: {
        binanceFeeBps,
        dexFeeBps,
        estimatedGasUsd: gasUsd,
        assumedSlippageBps: slippageBps
      },
      directions: [cexToDex, dexToCex],
      disclaimer: 'Estimate only; no guaranteed executable profit.'
    });
  } catch (error) {
    console.error('CEX-DEX arbitrage request failed:', error instanceof Error ? error.message : error);
    return res.status(503).json({
      error: error instanceof Error ? error.message : 'Market data unavailable.',
      stale: false
    });
  }
});

const listenPort = Number.parseInt(String(PORT), 10) || 3001;
const chatWindows = new Map();

function chatRateAllowed(key) {
  const now = Date.now();
  const windowStart = chatWindows.get(key) || 0;
  if (now - windowStart >= 10000) {
    chatWindows.set(key, now);
    return true;
  }
  return false;
}

app.use('/api/chat', (req, res, next) => {
  if (req.method !== 'POST') return next();
  const key = req.ip || 'unknown';
  if (!chatRateAllowed(key)) {
    return res.status(429).json({ error: 'Please wait before sending another SoraPilot request.' });
  }
  return next();
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: 'SoraPilot is unavailable because GEMINI_API_KEY is not configured.'
      });
    }
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'A JSON message is required.' });
    }

    const { message, history = [] } = body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a message.'
      });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
      });
    }

    if (!Array.isArray(history) || history.length > MAX_HISTORY_MESSAGES) {
      return res.status(400).json({
        error: `Conversation history must contain no more than ${MAX_HISTORY_MESSAGES} messages.`
      });
    }

    const historyIsValid = history.every((entry) =>
      entry &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      (entry.role === 'user' || entry.role === 'model') &&
      typeof entry.content === 'string' &&
      entry.content.trim().length > 0 &&
      entry.content.length <= MAX_HISTORY_MESSAGE_LENGTH
    );

    if (!historyIsValid) {
      return res.status(400).json({
        error: 'Conversation history contains an invalid message.'
      });
    }

    let marketContext = '';
    if (needsMarketContext(message)) {
      const [binanceResponse, dexResponse, arbitrageResponse] = await Promise.allSettled([
        fetch(`${process.env.INTERNAL_BASE_URL || `http://127.0.0.1:${listenPort}`}/api/market-data`),
        fetch(`${process.env.INTERNAL_BASE_URL || `http://127.0.0.1:${listenPort}`}/api/dex/market-data?pair=ETH%2FUSDC`),
        fetch(`${process.env.INTERNAL_BASE_URL || `http://127.0.0.1:${listenPort}`}/api/arbitrage/cex-dex?pair=ETH%2FUSDC&notionalUsd=25000`)
      ]);
      const readJson = async (settled) => {
        if (settled.status !== 'fulfilled' || !settled.value.ok) return null;
        return settled.value.json().catch(() => null);
      };
      const [binancePayload, dexPayload, arbitragePayload] = await Promise.all([
        readJson(binanceResponse),
        readJson(dexResponse),
        readJson(arbitrageResponse)
      ]);
      marketContext = buildMarketContext({
        binancePayload,
        dexPayload,
        arbitragePayload,
        savedRoutes: Array.isArray(body.savedRoutes) ? body.savedRoutes.slice(0, 20) : [],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        ...history.map(({ role, content }) => ({
          role,
          parts: [{ text: content.trim() }]
        })),
        {
          role: 'user',
          parts: [{ text: message.trim() }]
        }
      ],
      config: {
        abortSignal: AbortSignal.timeout(60000),
        systemInstruction: `
          You are SoraPilot, an AI arbitrage research assistant
          on the SoraSignals platform.

          Help users understand cryptocurrency arbitrage,
          centralized and decentralized exchanges, trading fees,
          network fees, spreads, liquidity, and trading risks.

          Explain concepts clearly and provide useful examples.

          Never invent live prices, exchange liquidity, or
          executable arbitrage opportunities.
          Use only the VERIFIED MARKET CONTEXT supplied below.
          If a snapshot is STALE_OR_TOO_OLD or UNAVAILABLE, say so
          clearly and do not present it as current or guarantee an opportunity.
          Do not infer DEX executable arbitrage from Binance data alone.

          Distinguish illustrative calculations from verified
          market information. Never guarantee profits.

          The landing page's ETH/USDC examples are illustrative only:
          (1) HeliosEX → PulseSwap v3 at $25,000 notional uses a
          $3,276.40 buy ask, $3,304.80 sell bid, 8/5 bps venue fees,
          $3.90 estimated gas, and 11.5 bps estimated slippage. The
          modeled result is about +60.6 bps / +$151.55 net.
          (2) HeliosEX → OrbitPool uses 38.8 bps gross spread,
          8/30 bps venue fees, $17 estimated gas, and 18 bps slippage,
          resulting in about -24 bps / -$60.05 net at $25,000.
          (3) On the PulseSwap v3 route, $5,000 sizing uses 3.5 bps
          slippage and $100,000 sizing uses 35 bps; fixed $3.90 gas
          contributes 7.8 bps and 0.39 bps respectively.
          On the illustrative Arbitrum route, about 62.2 bps of
          variable edge offsets $3.90 fixed gas at roughly $627
          notional. This is a sample calculation only.
          Explain filtering as a general concept; do not claim a
          specific production engine algorithm unless supplied by data.
          All prices, costs, and results are static examples, never
          current market data or evidence of production engine behavior.

          VERIFIED MARKET CONTEXT:
          ${marketContext || 'No live market context was requested or available.'}

          Be conversational, concise, and helpful.
        `,
        maxOutputTokens: 800
      }
    });

    if (typeof response.text !== 'string' || !response.text.trim()) {
      throw new Error('Gemini returned an empty response.');
    }

    res.json({
      reply: response.text.trim()
    });

  } catch (error) {
    console.error(
      'Gemini request failed:',
      error instanceof Error ? error.message : error
    );

    res.status(500).json({
      error: 'SoraPilot could not respond right now. Please try again.'
    });
  }
});

const clientSockets = new Set();
const relayStatusMessage = () => JSON.stringify({
  type: 'status',
  status: upstreamStatus,
  stale: upstreamStatus !== 'LIVE',
  lastUpdate: upstreamLastUpdate
});

function broadcastToClients(message) {
  for (const socket of clientSockets) {
    if (socket.readyState === WebSocket.OPEN) socket.send(message);
  }
}

function setUpstreamStatus(status) {
  upstreamStatus = status;
  broadcastToClients(relayStatusMessage());
}

function connectBinanceUpstream() {
  if (!MARKET_DATA_PAIRS.length) {
    setUpstreamStatus('DISCONNECTED');
    return;
  }

  setUpstreamStatus(upstreamReconnectAttempt === 0 ? 'RECONNECTING' : 'RECONNECTING');
  const streams = MARKET_DATA_PAIRS
    .map((symbol) => `${symbol.toLowerCase()}@ticker`)
    .join('/');

  binanceUpstream = new WebSocket(
    `${BINANCE_WS_URL}/stream?streams=${streams}`
  );

  binanceUpstream.on('open', () => {
    // Only a valid ticker frame promotes this relay to LIVE.
  });

  binanceUpstream.on('message', (rawMessage) => {
    try {
      const envelope = JSON.parse(rawMessage.toString());
      if (!envelope?.data?.s || !envelope.data.c) return;
      upstreamReconnectAttempt = 0;
      upstreamLastUpdate = new Date().toISOString();
      setUpstreamStatus('LIVE');
      broadcastToClients(rawMessage.toString());
    } catch {
      // Ignore malformed upstream frames.
    }
  });

  binanceUpstream.on('error', (error) => {
    console.error('Binance WebSocket upstream error:', error.message);
  });

  binanceUpstream.on('close', () => {
    setUpstreamStatus('RECONNECTING');
    const delay = Math.min(30000, 1000 * 2 ** upstreamReconnectAttempt);
    upstreamReconnectAttempt += 1;
    if (upstreamReconnectTimer) clearTimeout(upstreamReconnectTimer);
    upstreamReconnectTimer = setTimeout(connectBinanceUpstream, delay);
  });
}

const marketWebSocketServer = new WebSocketServer({
  server,
  path: '/ws/market-data'
});

marketWebSocketServer.on('connection', (socket) => {
  clientSockets.add(socket);
  socket.send(relayStatusMessage());
  socket.on('close', () => clientSockets.delete(socket));
  socket.on('error', () => clientSockets.delete(socket));
});

server.listen(listenPort, () => {
  console.log(`SoraPilot backend running at http://localhost:${listenPort}`);
  connectBinanceUpstream();
  setInterval(() => {
    if (
      upstreamLastUpdate &&
      upstreamStatus === 'LIVE' &&
      Date.now() - new Date(upstreamLastUpdate).getTime() > 45000
    ) {
      setUpstreamStatus('DISCONNECTED');
    }
  }, 5000);
});
