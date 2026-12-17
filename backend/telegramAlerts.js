export function createAlertEvaluator({ sendTelegram }) {
  const states = new Map();

  return async function evaluateAlert({
    route,
    direction,
    chatId,
    payload,
  }) {
    if (!route || route.paused) return { sent: false, reason: 'paused' };
    if (!payload || payload.stale) return { sent: false, reason: 'data_unavailable' };
    if (!direction || !Number.isFinite(Number(direction.netSpreadBps))) {
      return { sent: false, reason: 'data_unavailable' };
    }
    if (!chatId) return { sent: false, reason: 'chat_not_configured' };

    const binanceAge = Date.now() - new Date(payload.timestamps.binanceDepth).getTime();
    const dexAge = Date.now() - new Date(payload.timestamps.dexPool).getTime();
    if (
      !Number.isFinite(binanceAge) ||
      !Number.isFinite(dexAge) ||
      binanceAge > 120000 ||
      dexAge > 300000
    ) {
      return { sent: false, reason: 'stale' };
    }

    const key = String(route.id);
    const above = Number(direction.netSpreadBps) >= Number(route.thresholdBps);
    const previous = states.get(key);

    if (!above) {
      states.set(key, 'below');
      return { sent: false, reason: 'below_threshold' };
    }

    if (previous === 'above') return { sent: false, reason: 'already_above' };

    const timestamp = new Date().toISOString();
    const message =
      'SoraSignals live route threshold crossed\n' +
      `Pair: ${route.pair}\n` +
      `Route: ${route.buyVenue} -> ${route.sellVenue}\n` +
      `Estimated net spread: ${Number(direction.netSpreadBps).toFixed(2)} bps\n` +
      `Estimated profit: $${Number(direction.netUsd).toFixed(2)}\n` +
      `Costs: $${Number(direction.costsUsd).toFixed(2)}\n` +
      `Timestamp: ${timestamp}\n` +
      'Estimate only; no guaranteed executable profit.';

    try {
      await sendTelegram({ chatId, text: message });
      states.set(key, 'above');
      return { sent: true, reason: 'crossed' };
    } catch (error) {
      states.set(key, previous || 'below');
      return {
        sent: false,
        reason: 'telegram_failed',
        error: error instanceof Error ? error.message : 'Telegram API failed.',
      };
    }
  };
}
