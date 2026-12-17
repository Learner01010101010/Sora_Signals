import test from 'node:test';
import assert from 'node:assert/strict';
import { createAlertEvaluator } from './telegramAlerts.js';

const freshPayload = () => ({
  stale: false,
  timestamps: {
    binanceDepth: new Date().toISOString(),
    dexPool: new Date().toISOString(),
  },
});

const route = (overrides = {}) => ({
  id: 'route-1',
  pair: 'ETH/USDC',
  buyVenue: 'Binance',
  sellVenue: 'Uniswap V3',
  thresholdBps: 20,
  paused: false,
  ...overrides,
});

const direction = (netSpreadBps = 25) => ({
  netSpreadBps,
  netUsd: 100,
  costsUsd: 50,
});

test('sends once on threshold crossing and suppresses duplicate above-threshold evaluations', async () => {
  let sends = 0;
  const evaluate = createAlertEvaluator({ sendTelegram: async () => { sends += 1; } });

  const first = await evaluate({ route: route(), direction: direction(), chatId: '123', payload: freshPayload() });
  const duplicate = await evaluate({ route: route(), direction: direction(), chatId: '123', payload: freshPayload() });

  assert.equal(first.sent, true);
  assert.equal(duplicate.sent, false);
  assert.equal(duplicate.reason, 'already_above');
  assert.equal(sends, 1);
});

test('requires a below-threshold reset before sending again', async () => {
  let sends = 0;
  const evaluate = createAlertEvaluator({ sendTelegram: async () => { sends += 1; } });

  await evaluate({ route: route(), direction: direction(25), chatId: '123', payload: freshPayload() });
  await evaluate({ route: route(), direction: direction(10), chatId: '123', payload: freshPayload() });
  await evaluate({ route: route(), direction: direction(25), chatId: '123', payload: freshPayload() });

  assert.equal(sends, 2);
});

test('paused and stale routes do not send', async () => {
  let sends = 0;
  const evaluate = createAlertEvaluator({ sendTelegram: async () => { sends += 1; } });

  const paused = await evaluate({ route: route({ paused: true }), direction: direction(), chatId: '123', payload: freshPayload() });
  const stale = await evaluate({ route: route(), direction: direction(), chatId: '123', payload: { ...freshPayload(), stale: true } });

  assert.equal(paused.reason, 'paused');
  assert.equal(stale.reason, 'data_unavailable');
  assert.equal(sends, 0);
});

test('Telegram failures are surfaced and do not advance duplicate state', async () => {
  const evaluate = createAlertEvaluator({
    sendTelegram: async () => { throw new Error('Telegram unavailable'); },
  });

  const failed = await evaluate({ route: route(), direction: direction(), chatId: '123', payload: freshPayload() });
  assert.equal(failed.sent, false);
  assert.equal(failed.reason, 'telegram_failed');
});
