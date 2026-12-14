import type { ArbitragePairDemo, ComputedRoute, TradeSizeUsd, VenueQuote } from '../types/arbitrage';

export function computeRouteMetrics(
  buyVenue: VenueQuote,
  sellVenue: VenueQuote,
  notionalUsd: TradeSizeUsd,
): ComputedRoute {
  const buyPrice = buyVenue.askPrice;
  const sellPrice = sellVenue.bidPrice;

  const grossSpreadBps = ((sellPrice - buyPrice) / buyPrice) * 10000;
  const grossSpreadPct = grossSpreadBps / 100;
  const grossProfitUsd = notionalUsd * (grossSpreadBps / 10000);

  const buyFeeUsd = notionalUsd * (buyVenue.feeBps / 10000);
  const sellFeeUsd = notionalUsd * (sellVenue.feeBps / 10000);
  const venueFeesUsd = buyFeeUsd + sellFeeUsd;
  const venueFeesBps = buyVenue.feeBps + sellVenue.feeBps;

  const gasUsd = buyVenue.gasUsd + sellVenue.gasUsd;
  const gasBps = (gasUsd / notionalUsd) * 10000;

  const slippageBps =
    buyVenue.slippageBySizeBps[notionalUsd] + sellVenue.slippageBySizeBps[notionalUsd];
  const slippageUsd = notionalUsd * (slippageBps / 10000);

  const totalFrictionUsd = venueFeesUsd + gasUsd + slippageUsd;
  const totalFrictionBps = venueFeesBps + gasBps + slippageBps;

  const netProfitUsd = grossProfitUsd - totalFrictionUsd;
  const netSpreadBps = grossSpreadBps - totalFrictionBps;
  const netSpreadPct = netSpreadBps / 100;

  return {
    id: `${buyVenue.id}->${sellVenue.id}`,
    buyVenue,
    sellVenue,
    buyPrice,
    sellPrice,
    grossSpreadBps,
    grossSpreadPct,
    grossProfitUsd,
    buyFeeUsd,
    sellFeeUsd,
    venueFeesUsd,
    venueFeesBps,
    gasUsd,
    gasBps,
    slippageUsd,
    slippageBps,
    totalFrictionUsd,
    totalFrictionBps,
    netProfitUsd,
    netSpreadBps,
    netSpreadPct,
  };
}

export function getRankedDemoRoutes(
  pair: ArbitragePairDemo,
  notionalUsd: TradeSizeUsd,
): ComputedRoute[] {
  const candidates: ComputedRoute[] = [];

  for (const buyVenue of pair.venues) {
    for (const sellVenue of pair.venues) {
      if (buyVenue.id === sellVenue.id) continue;
      if (sellVenue.bidPrice <= buyVenue.askPrice) continue;
      candidates.push(computeRouteMetrics(buyVenue, sellVenue, notionalUsd));
    }
  }

  return candidates.sort((a, b) => b.netProfitUsd - a.netProfitUsd);
}

export function formatUsd(value: number, showSign = false): string {
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: abs >= 1000 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);

  if (value < 0) return `-${formatted}`;
  if (showSign && value > 0) return `+${formatted}`;
  return formatted;
}

export function formatQuotePrice(value: number, decimals: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatBps(value: number, showSign = false): string {
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)} bps`;
}
