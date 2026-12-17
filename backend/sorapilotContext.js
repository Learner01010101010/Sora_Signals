const MARKET_QUESTION =
  /\b(binance|uniswap|dex|cex|eth|usdc|price|spread|arbitrage|opportunity|liquidity|fee|gas|slippage|saved route|watchlist|market)\b/i;

export function needsMarketContext(message) {
  return MARKET_QUESTION.test(String(message || ''));
}

export function buildMarketContext({
  binancePayload,
  dexPayload,
  arbitragePayload,
  savedRoutes,
}) {
  const now = Date.now();
  const sections = [];

  if (binancePayload) {
    const age = now - new Date(binancePayload.retrievedAt).getTime();
    sections.push(
      `BINANCE_SNAPSHOT status=${binancePayload.stale || age > 120000 ? 'STALE_OR_TOO_OLD' : 'VALID'} ` +
      `source=${binancePayload.source || 'Binance'} retrievedAt=${binancePayload.retrievedAt} ` +
      `pairs=${JSON.stringify(binancePayload.pairs || [])}`,
    );
  } else {
    sections.push('BINANCE_SNAPSHOT status=UNAVAILABLE');
  }

  if (dexPayload) {
    const age = now - new Date(dexPayload.retrievedAt).getTime();
    sections.push(
      `DEX_SNAPSHOT status=${dexPayload.stale || age > 300000 ? 'STALE_OR_TOO_OLD' : 'VALID'} ` +
      `source=${dexPayload.source || 'Ethereum RPC'} retrievedAt=${dexPayload.retrievedAt} ` +
      `protocol=${dexPayload.protocol} network=${dexPayload.network} pair=${dexPayload.pair} ` +
      `pool=${dexPayload.poolAddress} priceUsdcPerEth=${dexPayload.priceUsdcPerEth} ` +
      `activeLiquidity=${dexPayload.activeLiquidity} reserves=${JSON.stringify(dexPayload.reserves || {})}`,
    );
  } else {
    sections.push('DEX_SNAPSHOT status=UNAVAILABLE');
  }

  if (arbitragePayload && !arbitragePayload.error) {
    const binanceAge =
      now - new Date(arbitragePayload.timestamps?.binanceDepth).getTime();
    const dexAge =
      now - new Date(arbitragePayload.timestamps?.dexPool).getTime();
    sections.push(
      `ARBITRAGE_SNAPSHOT status=${
        !Number.isFinite(binanceAge) ||
        !Number.isFinite(dexAge) ||
        binanceAge > 120000 ||
        dexAge > 300000
          ? 'STALE_OR_TOO_OLD'
          : 'VALID'
      } source=${JSON.stringify(arbitragePayload.source)} timestamps=${JSON.stringify(arbitragePayload.timestamps)} ` +
      `notionalUsd=${arbitragePayload.notionalUsd} costs=${JSON.stringify(arbitragePayload.costs)} ` +
      `directions=${JSON.stringify(arbitragePayload.directions)}`,
    );
  } else {
    sections.push('ARBITRAGE_SNAPSHOT status=UNAVAILABLE');
  }

  sections.push(
    `SAVED_ROUTES=${JSON.stringify(
      Array.isArray(savedRoutes) ? savedRoutes.slice(0, 20) : [],
    )}`,
  );
  return sections.join('\n');
}
