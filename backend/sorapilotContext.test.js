import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMarketContext, needsMarketContext } from './sorapilotContext.js';

test('detects market-dependent questions', () => {
  assert.equal(needsMarketContext('What is the current ETH USDC arbitrage spread?'), true);
  assert.equal(needsMarketContext('Explain fee friction.'), true);
  assert.equal(needsMarketContext('How are you today?'), false);
});

test('builds unavailable and stale context explicitly', () => {
  const context = buildMarketContext({
    binancePayload: null,
    dexPayload: null,
    arbitragePayload: null,
    savedRoutes: [],
  });
  assert.match(context, /BINANCE_SNAPSHOT status=UNAVAILABLE/);
  assert.match(context, /DEX_SNAPSHOT status=UNAVAILABLE/);
  assert.match(context, /ARBITRAGE_SNAPSHOT status=UNAVAILABLE/);
});

test('marks old arbitrage snapshots stale', () => {
  const old = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const context = buildMarketContext({
    binancePayload: null,
    dexPayload: null,
    arbitragePayload: {
      source: { cex: 'Binance', dex: 'Uniswap' },
      timestamps: { binanceDepth: old, dexPool: old },
      notionalUsd: 25000,
      directions: [],
    },
    savedRoutes: [],
  });
  assert.match(context, /ARBITRAGE_SNAPSHOT status=STALE_OR_TOO_OLD/);
});
