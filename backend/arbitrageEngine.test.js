import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDirection,
  executableQuote,
  executableSellQuote,
  positiveFinite,
} from './arbitrageEngine.js';

test('executable buy quote consumes depth in ascending ask order', () => {
  const quote = executableQuote([['100', '2'], ['101', '2']], 250);
  assert.ok(Math.abs(quote.averagePrice - 100.1984126984127) < 1e-9);
  assert.ok(Math.abs(quote.quantity - 2.495049504950495) < 1e-9);
});

test('executable sell quote rejects insufficient bid depth', () => {
  assert.equal(executableSellQuote([['100', '1']], 2), null);
  assert.deepEqual(executableSellQuote([['100', '2']], 1), {
    averagePrice: 100,
    proceeds: 100,
  });
});

test('CEX to DEX calculation includes fees gas and slippage', () => {
  const result = calculateDirection({
    direction: 'CEX_TO_DEX',
    notionalUsd: 1000,
    cexBuyAsk: 100,
    dexUsdcForEth: 110,
    binanceFeeBps: 10,
    dexFeeBps: 5,
    gasUsd: 5,
    slippageBps: 10,
  });
  assert.ok(result.grossUsd > 0);
  assert.ok(result.netUsd < result.grossUsd);
  assert.ok(result.netSpreadBps < result.grossSpreadBps);
});

test('DEX to CEX calculation handles both venue legs', () => {
  const result = calculateDirection({
    direction: 'DEX_TO_CEX',
    notionalUsd: 1000,
    cexSellBid: 110,
    dexEthForUsdc: 0.009,
    binanceFeeBps: 10,
    dexFeeBps: 5,
    gasUsd: 5,
    slippageBps: 10,
  });
  assert.ok(Number.isFinite(result.netUsd));
  assert.equal(result.direction, 'DEX_TO_CEX');
});

test('invalid and unavailable values are rejected', () => {
  assert.equal(positiveFinite(0), null);
  assert.equal(positiveFinite('not-a-number'), null);
  assert.equal(executableQuote([['0', '1']], 100), null);
  assert.throws(() =>
    calculateDirection({
      direction: 'CEX_TO_DEX',
      notionalUsd: 100,
      cexBuyAsk: null,
      dexUsdcForEth: 100,
      binanceFeeBps: 10,
      dexFeeBps: 5,
      gasUsd: 5,
      slippageBps: 10,
    }),
  );
});
