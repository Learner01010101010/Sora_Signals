export type VenueType = 'CEX' | 'DEX';

export type TradeSizeUsd = 5000 | 25000 | 100000;

export interface VenueQuote {
  id: string;
  name: string;
  type: VenueType;
  networkOrRegion: string;
  bidPrice: number;
  askPrice: number;
  feeBps: number;
  gasUsd: number;
  /** Slippage in bps at $5k, $25k, and $100k notional */
  slippageBySizeBps: Record<TradeSizeUsd, number>;
  liquidityDepthLabel: string;
}

export interface ArbitragePairDemo {
  id: string;
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  referencePrice: number;
  priceDecimals: number;
  venues: VenueQuote[];
}

export interface ComputedRoute {
  id: string;
  buyVenue: VenueQuote;
  sellVenue: VenueQuote;
  buyPrice: number;
  sellPrice: number;
  grossSpreadBps: number;
  grossSpreadPct: number;
  grossProfitUsd: number;
  buyFeeUsd: number;
  sellFeeUsd: number;
  venueFeesUsd: number;
  venueFeesBps: number;
  gasUsd: number;
  gasBps: number;
  slippageUsd: number;
  slippageBps: number;
  totalFrictionUsd: number;
  totalFrictionBps: number;
  netProfitUsd: number;
  netSpreadBps: number;
  netSpreadPct: number;
}
