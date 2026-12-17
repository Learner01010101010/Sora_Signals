export interface BinanceMarketPair {
  symbol: string;
  price: string;
  priceChange24h: string;
  priceChangePercent24h: string;
  volume24h: string;
  quoteVolume24h: string;
}

export interface BinanceMarketDataPayload {
  source: string;
  retrievedAt: string;
  stale: boolean;
  warning?: string;
  pairs: BinanceMarketPair[];
}

export interface DexMarketDataPayload {
  source: string;
  protocol: string;
  network: string;
  pair: string;
  poolAddress: string;
  feeTier: number;
  retrievedAt: string;
  blockNumber: number;
  stale: boolean;
  warning?: string;
  priceUsdcPerEth: string;
  sqrtPriceX96: string;
  tick: string;
  activeLiquidity: string;
  reserves: {
    usdcRaw: string;
    usdc: string;
    wethRaw: string;
    weth: string;
  };
}
