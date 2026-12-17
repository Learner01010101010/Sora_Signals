export interface LiveArbitrageDirection {
  direction: 'CEX_TO_DEX' | 'DEX_TO_CEX';
  grossUsd: number;
  grossSpreadBps: number;
  netUsd: number;
  netSpreadBps: number;
  costsUsd: number;
  dexInputAmount: number;
  dexOutputAmount: number;
}

export interface LiveArbitragePayload {
  source: {
    cex: string;
    dex: string;
  };
  pair: string;
  notionalUsd: number;
  timestamps: {
    binanceDepth: string;
    dexPool: string;
  };
  cex: {
    buyAsk: { averagePrice: number; quantity: number };
    sellBid: { averagePrice: number; quantity: number };
  };
  dex: {
    poolAddress: string;
    quoterAddress: string;
    feeTier: number;
    usdcPerEth: number;
  };
  costs: {
    binanceFeeBps: number;
    dexFeeBps: number;
    estimatedGasUsd: number;
    assumedSlippageBps: number;
  };
  directions: LiveArbitrageDirection[];
  disclaimer: string;
}
