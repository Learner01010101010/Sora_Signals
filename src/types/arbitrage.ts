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

export type RouteDirectionType = 'CEX->DEX' | 'DEX->CEX' | 'CEX->CEX' | 'DEX->DEX';

export interface OrderBookDepthLevel {
  price: number;
  sizeUsd: number;
  cumulativeUsd: number;
}

export interface DemoOpportunity {
  id: string;
  pair: string;
  baseAsset: string;
  priceDecimals: number;
  buyVenue: string;
  buyType: VenueType;
  sellVenue: string;
  sellType: VenueType;
  direction: RouteDirectionType;
  settlementRail: string;
  buyPrice: number;
  sellPrice: number;
  buyFeeBps: number;
  sellFeeBps: number;
  gasUsd: number;
  slippageBps: number;
  referenceNotionalUsd: number;
  liquidityDepthUsd: number;
  volume24hUsd: number;
  executionTier: 'Deep' | 'Balanced' | 'Thin';
  snapshotLabel: string;
  buyDepthLevels: readonly OrderBookDepthLevel[];
  sellDepthLevels: readonly OrderBookDepthLevel[];
}

export interface CalculatorInput {
  investmentUsd: number;
  buyPrice: number;
  sellPrice: number;
  buyFeeBps: number;
  sellFeeBps: number;
  gasUsd: number;
  slippageBps: number;
}

export interface CalculatorResult {
  grossSpreadPct: number;
  grossSpreadBps: number;
  grossProfitUsd: number;
  buyFeeUsd: number;
  sellFeeUsd: number;
  venueFeesUsd: number;
  slippageUsd: number;
  gasUsd: number;
  totalCostsUsd: number;
  totalCostsBps: number;
  netProfitUsd: number;
  netSpreadPct: number;
  netSpreadBps: number;
  breakEvenCapitalUsd: number | null;
}
