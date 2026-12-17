import { useEffect, useState } from 'react';
import { useInView } from '../hooks/useInView';
import type { SavedRoute } from '../types/watchlist';
import type { LiveArbitragePayload } from '../types/arbitrageLive';
import { getApiUrl } from '../utils/api';
import './AlertsWatchlistsSection.css';

interface AlertsWatchlistsSectionProps {
  routes: SavedRoute[];
  onRoutesChange: (routes: SavedRoute[]) => void;
  livePayloads: Partial<Record<5000 | 25000 | 100000, LiveArbitragePayload>>;
  liveUnavailable: boolean;
}

type MarketStatusDetail = {
  status?: 'LIVE' | 'RECONNECTING' | 'DISCONNECTED';
  stale?: boolean;
};

export function AlertsWatchlistsSection({
  routes,
  onRoutesChange,
  livePayloads,
  liveUnavailable,
}: AlertsWatchlistsSectionProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [marketStatus, setMarketStatus] = useState<'LIVE' | 'RECONNECTING' | 'DISCONNECTED'>('RECONNECTING');
  const [marketStale, setMarketStale] = useState(false);
  const [telegramChatId, setTelegramChatId] = useState(
    () => localStorage.getItem('sorasignals.telegramChatId') || '',
  );
  const [telegramStatus, setTelegramStatus] = useState<string | null>(null);

  useEffect(() => {
    const handleStatus = (event: Event) => {
      const detail = (event as CustomEvent<MarketStatusDetail>).detail;
      if (detail.status) setMarketStatus(detail.status);
      setMarketStale(Boolean(detail.stale));
    };
    window.addEventListener('sorasignals-market-status', handleStatus);
    window.dispatchEvent(new Event('sorasignals-market-status-request'));
    return () => window.removeEventListener('sorasignals-market-status', handleStatus);
  }, []);

  const updateRoute = (id: string, patch: Partial<SavedRoute>) => {
    onRoutesChange(routes.map((route) => (route.id === id ? { ...route, ...patch } : route)));
  };

  const removeRoute = (id: string) => {
    onRoutesChange(routes.filter((route) => route.id !== id));
  };

  const configureTelegram = async () => {
    setTelegramStatus(null);
    try {
      const response = await fetch(getApiUrl('/api/telegram/configure'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId: telegramChatId }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(
        typeof payload === 'object' && payload !== null &&
        typeof (payload as { error?: unknown }).error === 'string'
          ? (payload as { error: string }).error
          : 'Telegram configuration failed.',
      );
      localStorage.setItem('sorasignals.telegramChatId', telegramChatId);
      setTelegramStatus('Configured');
    } catch (error) {
      setTelegramStatus(error instanceof Error ? error.message : 'Telegram configuration failed.');
    }
  };

  useEffect(() => {
    if (!telegramChatId || routes.length === 0) return;
    const timer = window.setTimeout(() => {
      routes.forEach(async (route) => {
        if (route.source !== 'live' || route.paused) return;
        const payload = livePayloads[route.notionalUsd as 5000 | 25000 | 100000];
        if (!payload || isPayloadStale(payload)) return;
        await fetch(getApiUrl('/api/alerts/evaluate'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatId: telegramChatId,
            route,
            direction: route.liveDirection,
            payload,
          }),
        }).catch(() => undefined);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [livePayloads, routes, telegramChatId]);

  const marketAvailable = marketStatus === 'LIVE' && !marketStale;
  const formatTimestamp = (payload?: LiveArbitragePayload) =>
    payload
      ? new Date(payload.timestamps.binanceDepth).toLocaleString()
      : 'Unavailable';

  return (
    <section
      id="alerts"
      ref={ref}
      className="alerts-section"
      aria-labelledby="alerts-heading"
    >
      <div className="container">
        <div className={`alerts-header reveal ${isVisible ? 'is-visible' : ''}`}>
          <div style={{ maxWidth: '680px' }}>
            <span className="editorial-kicker">07 · Alerts &amp; Watchlists</span>
            <h2 id="alerts-heading" className="editorial-heading">
              Route watchlist
            </h2>
            <p className="editorial-lead">
              Monitor saved live CEX–DEX routes and estimated spread thresholds.
            </p>
          </div>
          <span className={`watchlist-market-status ${marketAvailable ? 'is-live' : ''}`}>
            Market {marketAvailable ? 'LIVE' : marketStale ? 'STALE' : 'UNAVAILABLE'}
          </span>
        </div>

        <div className="telegram-config">
          <label>
            <span>Telegram chat ID</span>
            <input
              type="text"
              inputMode="text"
              value={telegramChatId}
              onChange={(event) => setTelegramChatId(event.target.value)}
              placeholder="Numeric chat ID"
            />
          </label>
          <button type="button" onClick={() => void configureTelegram()}>
            Configure notifications
          </button>
          {telegramStatus && <small>{telegramStatus}</small>}
        </div>

        {routes.length === 0 ? (
          <div className={`watchlist-empty reveal ${isVisible ? 'is-visible' : ''}`}>
            <strong>No routes saved</strong>
            <p>Select an opportunity in the scanner and choose “Save route to watchlist.”</p>
            <a href="#scanner">Open scanner</a>
          </div>
        ) : (
          <div className={`watchlist-terminal reveal ${isVisible ? 'is-visible' : ''}`}>
            <div className="watchlist-terminal-head">
              <span>Saved routes</span>
              <span>{routes.length} route{routes.length === 1 ? '' : 's'}</span>
            </div>

            {routes.map((route) => {
              const livePayload =
                livePayloads[route.notionalUsd as 5000 | 25000 | 100000];
              const liveDirection = route.liveDirection
                ? livePayload?.directions.find(
                    (direction) => direction.direction === route.liveDirection,
                  )
                : undefined;
              const illustrative = route.source !== 'live';

              if (illustrative) {
                return (
                  <article className="watchlist-row" key={route.id}>
                    <strong>{route.pair}</strong>
                    <span className="watchlist-status unavailable">Live opportunity unavailable</span>
                    <button type="button" onClick={() => removeRoute(route.id)}>Delete</button>
                  </article>
                );
              }

              const dataFresh =
                !liveUnavailable &&
                Boolean(livePayload) &&
                !isPayloadStale(livePayload);
              const status = route.paused
                ? 'PAUSED'
                : !dataFresh
                  ? 'DATA UNAVAILABLE'
                  : liveDirection
                    ? liveDirection.netSpreadBps >= route.thresholdBps
                      ? 'LIVE · THRESHOLD MET'
                      : 'LIVE · BELOW THRESHOLD'
                    : 'DATA UNAVAILABLE';

              const stale = livePayload ? isPayloadStale(livePayload) : false;
              const statusLabel = route.paused
                ? 'PAUSED'
                : stale
                  ? 'STALE'
                  : status;

              return (
                <article className="watchlist-row" key={route.id}>
                  <div className="watchlist-route">
                    <strong>{route.pair}</strong>
                    <span>{route.buyVenue} → {route.sellVenue}</span>
                  </div>

                  <dl className="watchlist-metrics">
                    <div>
                      <dt>Est. net spread</dt>
                      <dd>{liveDirection ? `${liveDirection.netSpreadBps.toFixed(2)} bps` : '—'}</dd>
                    </div>
                    <div>
                      <dt>Est. result</dt>
                      <dd>{liveDirection ? `$${liveDirection.netUsd.toFixed(2)}` : '—'}</dd>
                    </div>
                  </dl>

                  <div className="watchlist-controls">
                    <label>
                      <span>Threshold</span>
                      <input
                        type="number"
                        min="-500"
                        max="500"
                        step="1"
                        value={route.thresholdBps}
                        onChange={(event) =>
                          updateRoute(route.id, {
                            thresholdBps: Number(event.target.value),
                          })
                        }
                      />
                      <small>bps</small>
                    </label>
                    <label>
                      <span>Notional</span>
                      <select
                        value={route.notionalUsd}
                        onChange={(event) =>
                          updateRoute(route.id, { notionalUsd: Number(event.target.value) })
                        }
                      >
                        <option value={5000}>$5k</option>
                        <option value={25000}>$25k</option>
                        <option value={100000}>$100k</option>
                      </select>
                    </label>
                  </div>

                  <div className="watchlist-actions">
                    <span className={`watchlist-status ${status.toLowerCase().replaceAll(' ', '-')}`}>
                      {statusLabel}
                    </span>
                    <small>Updated: {formatTimestamp(livePayload)}</small>
                    <button
                      type="button"
                      onClick={() => updateRoute(route.id, { paused: !route.paused })}
                    >
                      {route.paused ? 'Resume' : 'Pause'}
                    </button>
                    <button type="button" onClick={() => removeRoute(route.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="alert-preview-disclaimer">
          Live routes use Binance depth and Uniswap V3 estimates; stale or unavailable quotes are never threshold matches.
          Notifications are sent through the configured backend Telegram bot only.
        </p>
      </div>
    </section>
  );
}

function isPayloadStale(payload?: LiveArbitragePayload) {
  if (!payload) return true;
  const binanceAge = Date.now() - new Date(payload.timestamps.binanceDepth).getTime();
  const dexAge = Date.now() - new Date(payload.timestamps.dexPool).getTime();
  return !Number.isFinite(binanceAge) || !Number.isFinite(dexAge) ||
    binanceAge > 120000 || dexAge > 300000;
}
