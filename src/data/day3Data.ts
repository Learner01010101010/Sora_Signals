export type SpreadTimeRange = '1D' | '7D' | '30D';

export interface HistoricalSpreadPoint {
  label: string;
  grossBps: number;
  frictionBps: number;
  netBps: number;
}

export interface HistoricalSpreadSeries {
  pairId: string;
  pairLabel: string;
  routeLabel: string;
  ranges: Record<SpreadTimeRange, readonly HistoricalSpreadPoint[]>;
}

export const HISTORICAL_SPREAD_SERIES: readonly HistoricalSpreadSeries[] = [
  {
    pairId: 'eth-usdc',
    pairLabel: 'ETH / USDC',
    routeLabel: 'HeliosEX (CEX) → PulseSwap v3 (DEX)',
    ranges: {
      '1D': [
        { label: '00:00', grossBps: 44, frictionBps: 25, netBps: 19 },
        { label: '03:00', grossBps: 58, frictionBps: 26, netBps: 32 },
        { label: '06:00', grossBps: 31, frictionBps: 27, netBps: 4 },
        { label: '09:00', grossBps: 74, frictionBps: 26, netBps: 48 },
        { label: '12:00', grossBps: 22, frictionBps: 28, netBps: -6 },
        { label: '15:00', grossBps: 92, frictionBps: 27, netBps: 65 },
        { label: '18:00', grossBps: 68, frictionBps: 26, netBps: 42 },
        { label: '21:00', grossBps: 86.7, frictionBps: 26.1, netBps: 60.6 },
      ],
      '7D': [
        { label: 'Mon', grossBps: 49, frictionBps: 26, netBps: 23 },
        { label: 'Tue', grossBps: 63, frictionBps: 25, netBps: 38 },
        { label: 'Wed', grossBps: 24, frictionBps: 29, netBps: -5 },
        { label: 'Thu', grossBps: 78, frictionBps: 27, netBps: 51 },
        { label: 'Fri', grossBps: 95, frictionBps: 28, netBps: 67 },
        { label: 'Sat', grossBps: 54, frictionBps: 24, netBps: 30 },
        { label: 'Sun', grossBps: 86.7, frictionBps: 26.1, netBps: 60.6 },
      ],
      '30D': [
        { label: 'D1', grossBps: 38, frictionBps: 25, netBps: 13 },
        { label: 'D5', grossBps: 62, frictionBps: 26, netBps: 36 },
        { label: 'D9', grossBps: 21, frictionBps: 29, netBps: -8 },
        { label: 'D13', grossBps: 84, frictionBps: 27, netBps: 57 },
        { label: 'D17', grossBps: 56, frictionBps: 25, netBps: 31 },
        { label: 'D21', grossBps: 104, frictionBps: 30, netBps: 74 },
        { label: 'D25', grossBps: 48, frictionBps: 25, netBps: 23 },
        { label: 'D30', grossBps: 86.7, frictionBps: 26.1, netBps: 60.6 },
      ],
    },
  },
  {
    pairId: 'btc-usdt',
    pairLabel: 'BTC / USDT',
    routeLabel: 'MeridianX (CEX) → VeloceAMM (DEX)',
    ranges: {
      '1D': [
        { label: '00:00', grossBps: 36, frictionBps: 22, netBps: 14 },
        { label: '03:00', grossBps: 45, frictionBps: 22, netBps: 23 },
        { label: '06:00', grossBps: 19, frictionBps: 23, netBps: -4 },
        { label: '09:00', grossBps: 61, frictionBps: 22, netBps: 39 },
        { label: '12:00', grossBps: 52, frictionBps: 21, netBps: 31 },
        { label: '15:00', grossBps: 74, frictionBps: 23, netBps: 51 },
        { label: '18:00', grossBps: 59, frictionBps: 22, netBps: 37 },
        { label: '21:00', grossBps: 69.1, frictionBps: 22.9, netBps: 46.2 },
      ],
      '7D': [
        { label: 'Mon', grossBps: 41, frictionBps: 22, netBps: 19 },
        { label: 'Tue', grossBps: 58, frictionBps: 23, netBps: 35 },
        { label: 'Wed', grossBps: 34, frictionBps: 22, netBps: 12 },
        { label: 'Thu', grossBps: 20, frictionBps: 24, netBps: -4 },
        { label: 'Fri', grossBps: 79, frictionBps: 23, netBps: 56 },
        { label: 'Sat', grossBps: 47, frictionBps: 21, netBps: 26 },
        { label: 'Sun', grossBps: 69.1, frictionBps: 22.9, netBps: 46.2 },
      ],
      '30D': [
        { label: 'D1', grossBps: 35, frictionBps: 22, netBps: 13 },
        { label: 'D5', grossBps: 52, frictionBps: 22, netBps: 30 },
        { label: 'D9', grossBps: 67, frictionBps: 23, netBps: 44 },
        { label: 'D13', grossBps: 18, frictionBps: 24, netBps: -6 },
        { label: 'D17', grossBps: 61, frictionBps: 22, netBps: 39 },
        { label: 'D21', grossBps: 83, frictionBps: 24, netBps: 59 },
        { label: 'D25', grossBps: 46, frictionBps: 22, netBps: 24 },
        { label: 'D30', grossBps: 69.1, frictionBps: 22.9, netBps: 46.2 },
      ],
    },
  },
  {
    pairId: 'sol-usdc',
    pairLabel: 'SOL / USDC',
    routeLabel: 'PulseSwap v3 (DEX) → HeliosEX (CEX)',
    ranges: {
      '1D': [
        { label: '00:00', grossBps: 55, frictionBps: 22, netBps: 33 },
        { label: '03:00', grossBps: 81, frictionBps: 23, netBps: 58 },
        { label: '06:00', grossBps: 42, frictionBps: 22, netBps: 20 },
        { label: '09:00', grossBps: 98, frictionBps: 24, netBps: 74 },
        { label: '12:00', grossBps: 67, frictionBps: 22, netBps: 45 },
        { label: '15:00', grossBps: 112, frictionBps: 24, netBps: 88 },
        { label: '18:00', grossBps: 78, frictionBps: 23, netBps: 55 },
        { label: '21:00', grossBps: 107.0, frictionBps: 22.4, netBps: 84.6 },
      ],
      '7D': [
        { label: 'Mon', grossBps: 62, frictionBps: 23, netBps: 39 },
        { label: 'Tue', grossBps: 89, frictionBps: 24, netBps: 65 },
        { label: 'Wed', grossBps: 51, frictionBps: 22, netBps: 29 },
        { label: 'Thu', grossBps: 116, frictionBps: 25, netBps: 91 },
        { label: 'Fri', grossBps: 74, frictionBps: 23, netBps: 51 },
        { label: 'Sat', grossBps: 83, frictionBps: 22, netBps: 61 },
        { label: 'Sun', grossBps: 107.0, frictionBps: 22.4, netBps: 84.6 },
      ],
      '30D': [
        { label: 'D1', grossBps: 48, frictionBps: 22, netBps: 26 },
        { label: 'D5', grossBps: 77, frictionBps: 23, netBps: 54 },
        { label: 'D9', grossBps: 119, frictionBps: 25, netBps: 94 },
        { label: 'D13', grossBps: 61, frictionBps: 22, netBps: 39 },
        { label: 'D17', grossBps: 39, frictionBps: 22, netBps: 17 },
        { label: 'D21', grossBps: 96, frictionBps: 24, netBps: 72 },
        { label: 'D25', grossBps: 88, frictionBps: 23, netBps: 65 },
        { label: 'D30', grossBps: 107.0, frictionBps: 22.4, netBps: 84.6 },
      ],
    },
  },
];

export interface ResearchGuideItem {
  category: string;
  title: string;
  summary: string;
}

export const RESEARCH_BLOG_TOPICS: readonly ResearchGuideItem[] = [
  {
    category: 'Microstructure',
    title: 'Cross-Venue Order-Book Depth & Pre-Trade Slippage',
    summary:
      'Why top-of-book spreads diverge from executable fills once 10–50 order-book tiers and AMM tick depth are accounted for.',
  },
  {
    category: 'Friction Accounting',
    title: 'Fee Deduction & Network Gas Modeling Across CEX and DEX Rails',
    summary:
      'Breaking down taker fee schedules, LP pool tiers, and gas amortization across Ethereum L1, Arbitrum, Base, and Solana.',
  },
  {
    category: 'Quantitative Strategy',
    title: 'Funding Rate & Cointegrated Pair Arbitrage Mechanics',
    summary:
      'Evaluating statistical spread convergence alongside spatial cross-exchange price discrepancies.',
  },
  {
    category: 'Security Architecture',
    title: 'Non-Custodial Arbitrage Workflows Without API Keys',
    summary:
      'Structuring intelligence, alerts, and sizing simulation separately from direct exchange execution.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-net-spread',
    question: 'How does SoraSignals calculate estimated net spread?',
    answer:
      'Rather than comparing midpoint quotes, SoraSignals pairs the buy-side ask against the sell-side bid, then deducts combined exchange/LP fees, estimated network gas, and size-adjusted slippage to report net basis points and dollar margin.',
  },
  {
    id: 'faq-custody',
    question: 'Does this demo connect to wallets, exchange APIs, or trades?',
    answer:
      'No. This landing-page prototype has no wallet connection, exchange API integration, credential collection, or trade execution.',
  },
  {
    id: 'faq-sorapilot',
    question: 'Does SoraPilot use live market data or execute trades?',
    answer:
      'SoraPilot sends questions to Gemini through the local backend. Its API key remains server-side; the assistant has no live market feed, alert connection, or trade execution.',
  },
  {
    id: 'faq-demo',
    question: 'Is the market data shown on this page live?',
    answer:
      'No. Every table, chart, quote, alert preview, and SoraPilot response on this landing page uses illustrative sample snapshots and static demo data for evaluation purposes only, with no backend services or live trading functionality.',
  },
];
