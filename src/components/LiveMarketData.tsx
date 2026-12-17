import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  BinanceMarketDataPayload,
  BinanceMarketPair,
} from '../types/marketData';
import { getApiUrl, getMarketWebSocketUrl } from '../utils/api';
import './LiveMarketData.css';

type ConnectionStatus = 'LIVE' | 'RECONNECTING' | 'DISCONNECTED';

interface LiveTicker {
  symbol: string;
  price: string;
  priceChange24h: string;
  priceChangePercent24h: string;
  volume24h: string;
  quoteVolume24h: string;
  high24h?: string;
  low24h?: string;
  open24h?: string;
  weightedAveragePrice?: string;
}

const DEFAULT_SYMBOLS = 'BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT,XRPUSDT';
const CONFIGURED_SYMBOLS =
  (import.meta.env.VITE_MARKET_DATA_PAIRS as string | undefined)?.trim() ||
  DEFAULT_SYMBOLS;

const fallbackSymbols = CONFIGURED_SYMBOLS.split(',')
  .map((symbol) => symbol.trim().toUpperCase())
  .filter((symbol) => /^[A-Z0-9]{5,20}$/.test(symbol));

function formatPrice(value: string) {
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: number < 1 ? 6 : 2,
  }).format(number);
}

function formatNumber(value: string | number | undefined, compact = false) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return new Intl.NumberFormat('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 2 : 4,
  }).format(number);
}

function getErrorMessage(payload: unknown) {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as { error?: unknown }).error === 'string'
  ) {
    return (payload as { error: string }).error;
  }
  return 'Live market data could not be loaded.';
}

function normalizePair(pair: BinanceMarketPair): LiveTicker {
  return {
    symbol: pair.symbol,
    price: pair.price,
    priceChange24h: pair.priceChange24h,
    priceChangePercent24h: pair.priceChangePercent24h,
    volume24h: pair.volume24h,
    quoteVolume24h: pair.quoteVolume24h,
  };
}

function Sparkline({ values, positive }: { values: number[]; positive: boolean }) {
  if (values.length < 2) {
    return <div className="market-sparkline market-sparkline--empty">Waiting for live ticks</div>;
  }

  const width = 260;
  const height = 72;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg
      className="market-sparkline"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${positive ? 'Positive' : 'Negative'} recent price movement`}
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function LiveMarketData() {
  const [symbols, setSymbols] = useState<string[]>(
    fallbackSymbols.length > 0 ? fallbackSymbols : [DEFAULT_SYMBOLS],
  );
  const [tickers, setTickers] = useState<Record<string, LiveTicker>>({});
  const [history, setHistory] = useState<Record<string, number[]>>({});
  const [selectedSymbol, setSelectedSymbol] = useState(fallbackSymbols[0] || 'BTCUSDT');
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('RECONNECTING');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [restLoading, setRestLoading] = useState(true);
  const [restError, setRestError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const reconnectAttempt = useRef(0);
  const intentionalClose = useRef(false);
  const lastUpdateRef = useRef<Date | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const startRequest = window.setTimeout(async () => {
      try {
        const response = await fetch(getApiUrl('/api/market-data'), {
          signal: controller.signal,
        });
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) throw new Error(getErrorMessage(payload));
        const marketPayload = payload as BinanceMarketDataPayload;
        if (!Array.isArray(marketPayload.pairs)) {
          throw new Error('Live market data returned an invalid response.');
        }

        const receivedSymbols = marketPayload.pairs
          .map((pair) => pair.symbol)
          .filter((symbol) => /^[A-Z0-9]{5,20}$/.test(symbol));
        if (receivedSymbols.length > 0) setSymbols(receivedSymbols);
        setSelectedSymbol((current) =>
          receivedSymbols.includes(current) ? current : receivedSymbols[0] || current,
        );
        setTickers((current) => {
          const next = { ...current };
          marketPayload.pairs.forEach((pair) => {
            next[pair.symbol] = normalizePair(pair);
          });
          return next;
        });
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setRestError(
          requestError instanceof Error
            ? requestError.message
            : 'Live market data could not be loaded.',
        );
      } finally {
        if (!controller.signal.aborted) setRestLoading(false);
      }
    }, 0);

    return () => {
      window.clearTimeout(startRequest);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (symbols.length === 0) return;

    let socket: WebSocket | null = null;
    let reconnectTimer: number | undefined;
    let staleTimer: number | undefined;
    intentionalClose.current = false;

    const connect = () => {
      if (intentionalClose.current) return;
      setConnectionStatus(reconnectAttempt.current === 0 ? 'RECONNECTING' : 'RECONNECTING');
      socket = new WebSocket(getMarketWebSocketUrl());

      socket.onopen = () => {
        // Backend status frames determine the effective connection state.
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as {
            type?: string;
            status?: ConnectionStatus;
            stale?: boolean;
            lastUpdate?: string;
            data?: {
              s?: string;
              c?: string;
              p?: string;
              P?: string;
              v?: string;
              q?: string;
              h?: string;
              l?: string;
              o?: string;
              w?: string;
            };
          };
          if (parsed.type === 'status') {
            if (parsed.status) setConnectionStatus(parsed.status);
            setStale(Boolean(parsed.stale));
            if (parsed.lastUpdate) {
              const update = new Date(parsed.lastUpdate);
              setLastUpdate(update);
              lastUpdateRef.current = update;
            }
            if (parsed.status === 'LIVE') reconnectAttempt.current = 0;
            return;
          }

          const envelope = parsed;
          const ticker = envelope.data;
          if (!ticker?.s || !ticker.c) return;

          const liveTicker: LiveTicker = {
            symbol: ticker.s,
            price: ticker.c,
            priceChange24h: ticker.p || '0',
            priceChangePercent24h: ticker.P || '0',
            volume24h: ticker.v || '0',
            quoteVolume24h: ticker.q || '0',
            high24h: ticker.h,
            low24h: ticker.l,
            open24h: ticker.o,
            weightedAveragePrice: ticker.w,
          };
          setTickers((current) => ({ ...current, [ticker.s as string]: liveTicker }));
          setHistory((current) => {
            const values = [...(current[ticker.s as string] || []), Number(ticker.c)];
            return { ...current, [ticker.s as string]: values.slice(-48) };
          });
          setLastUpdate(new Date());
          lastUpdateRef.current = new Date();
          setStale(false);
          setConnectionStatus('LIVE');
        } catch {
          // Ignore malformed individual frames; the socket remains usable.
        }
      };

      socket.onerror = () => {
        setConnectionStatus('RECONNECTING');
      };

      socket.onclose = () => {
        if (intentionalClose.current) return;
        setConnectionStatus('RECONNECTING');
        setStale(true);
        const delay = Math.min(30000, 1000 * 2 ** reconnectAttempt.current);
        reconnectAttempt.current += 1;
        reconnectTimer = window.setTimeout(connect, delay);
      };
    };

    connect();
    staleTimer = window.setInterval(() => {
      if (lastUpdateRef.current && Date.now() - lastUpdateRef.current.getTime() > 45000) {
        setStale(true);
        setConnectionStatus('DISCONNECTED');
      }
    }, 5000);

    return () => {
      intentionalClose.current = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (staleTimer) window.clearInterval(staleTimer);
      socket?.close();
    };
  }, [symbols]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('sorasignals-market-status', {
        detail: { status: connectionStatus, stale },
      }),
    );
  }, [connectionStatus, stale]);

  useEffect(() => {
    const respondToStatusRequest = () => {
      window.dispatchEvent(
        new CustomEvent('sorasignals-market-status', {
          detail: { status: connectionStatus, stale },
        }),
      );
    };
    window.addEventListener('sorasignals-market-status-request', respondToStatusRequest);
    return () =>
      window.removeEventListener('sorasignals-market-status-request', respondToStatusRequest);
  }, [connectionStatus, stale]);

  const selectedTicker = tickers[selectedSymbol];
  const selectedHistory = history[selectedSymbol] || [];
  const change = Number(selectedTicker?.priceChangePercent24h);
  const selectedPositive = Number.isFinite(change) ? change >= 0 : true;
  const marketBreadth = useMemo(() => {
    const values = symbols.map((symbol) => Number(tickers[symbol]?.priceChangePercent24h));
    const advances = values.filter((value) => Number.isFinite(value) && value >= 0).length;
    return { advances, total: values.filter(Number.isFinite).length };
  }, [symbols, tickers]);

  return (
    <section className="live-market-section" aria-labelledby="live-market-heading">
      <div className="container">
        <div className="live-market-terminal">
          <header className="live-market-terminal-head">
            <div>
              <span className="editorial-kicker">Binance public WebSocket terminal</span>
              <h2 id="live-market-heading" className="live-market-title">
                Live market desk
              </h2>
            </div>
            <div className="live-market-connection-group">
              <span
                className={`live-market-status-dot live-market-status-dot--${connectionStatus.toLowerCase()}`}
                aria-hidden="true"
              />
              <strong>{connectionStatus}</strong>
              <span>
                Last update:{' '}
                {lastUpdate
                  ? lastUpdate.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })
                  : 'Waiting'}
              </span>
            </div>
          </header>

          {(restLoading || restError || stale) && (
            <div
              className={`live-market-callout ${
                restError || stale ? 'live-market-callout--warning' : ''
              }`}
              role={restError || stale ? 'alert' : 'status'}
            >
              {restError
                ? `${restError} WebSocket prices remain authoritative if received.`
                : stale
                  ? 'No recent live update received. Displayed values may be stale.'
                  : 'Loading initial market snapshot…'}
            </div>
          )}

          <div className="live-market-overview">
            <div>
              <span>Tracked symbols</span>
              <strong>{symbols.length}</strong>
            </div>
            <div>
              <span>Positive 24h</span>
              <strong>{marketBreadth.advances}/{marketBreadth.total || '—'}</strong>
            </div>
            <div>
              <span>Stream</span>
              <strong>{symbols.length > 0 ? `${symbols.length} × ticker@24hr` : '—'}</strong>
            </div>
          </div>

          <div className="live-market-layout">
            <aside className="live-market-watchlist" aria-label="Live trading pairs">
              {symbols.map((symbol) => {
                const ticker = tickers[symbol];
                const tickerChange = Number(ticker?.priceChangePercent24h);
                const positive = Number.isFinite(tickerChange) && tickerChange >= 0;
                return (
                  <button
                    type="button"
                    key={symbol}
                    className="live-market-watchlist-row"
                    data-selected={selectedSymbol === symbol}
                    onClick={() => setSelectedSymbol(symbol)}
                  >
                    <span>
                      <strong>{symbol.replace(/USDT$/, '')}</strong>
                      <small>/USDT</small>
                    </span>
                    <span className="live-market-watchlist-price">
                      <strong>{ticker ? formatPrice(ticker.price) : 'Unavailable'}</strong>
                      <small className={positive ? 'positive' : 'negative'}>
                        {Number.isFinite(tickerChange)
                          ? `${positive ? '+' : ''}${tickerChange.toFixed(2)}%`
                          : '—'}
                      </small>
                    </span>
                  </button>
                );
              })}
            </aside>

            <div className="live-market-chart-pane">
              {selectedTicker ? (
                <>
                  <div className="live-market-instrument-head">
                    <div>
                      <span>{selectedSymbol.replace(/USDT$/, '')} / USDT</span>
                      <strong>{formatPrice(selectedTicker.price)}</strong>
                    </div>
                    <span className={selectedPositive ? 'positive' : 'negative'}>
                      {Number.isFinite(change) ? `${selectedPositive ? '+' : ''}${change.toFixed(2)}%` : '—'} 24h
                    </span>
                  </div>
                  <div className={selectedPositive ? 'market-chart positive' : 'market-chart negative'}>
                    <Sparkline values={selectedHistory} positive={selectedPositive} />
                  </div>
                  <div className="live-market-stats">
                    <div><span>24h open</span><strong>{formatPrice(selectedTicker.open24h || selectedTicker.price)}</strong></div>
                    <div><span>24h high</span><strong>{formatPrice(selectedTicker.high24h || selectedTicker.price)}</strong></div>
                    <div><span>24h low</span><strong>{formatPrice(selectedTicker.low24h || selectedTicker.price)}</strong></div>
                    <div><span>Base volume</span><strong>{formatNumber(selectedTicker.volume24h, true)}</strong></div>
                    <div><span>Quote volume</span><strong>{formatNumber(selectedTicker.quoteVolume24h, true)}</strong></div>
                    <div><span>Weighted avg.</span><strong>{formatPrice(selectedTicker.weightedAveragePrice || selectedTicker.price)}</strong></div>
                  </div>
                </>
              ) : (
                <div className="live-market-unavailable">Waiting for the first live update for {selectedSymbol}.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
