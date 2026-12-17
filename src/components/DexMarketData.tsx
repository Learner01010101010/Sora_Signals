import { useEffect, useState } from 'react';
import type { DexMarketDataPayload } from '../types/marketData';
import { getApiUrl } from '../utils/api';
import './DexMarketData.css';

function formatTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Unavailable'
    : date.toLocaleString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
}

function formatCompact(value: string) {
  const number = Number(value);
  return Number.isFinite(number)
    ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(number)
    : value;
}

export function DexMarketData() {
  const [data, setData] = useState<DexMarketDataPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          getApiUrl('/api/dex/market-data?pair=ETH%2FUSDC'),
          { signal: controller.signal },
        );
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          const message =
            typeof payload === 'object' &&
            payload !== null &&
            typeof (payload as { error?: unknown }).error === 'string'
              ? (payload as { error: string }).error
              : 'Uniswap market data could not be loaded.';
          throw new Error(message);
        }
        setData(payload as DexMarketDataPayload);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Uniswap market data could not be loaded.',
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    const timer = window.setTimeout(() => void load(), 0);
    const interval = window.setInterval(() => void load(), 30000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      controller.abort();
    };
  }, []);

  return (
    <section className="dex-market-section" aria-labelledby="dex-market-heading">
      <div className="container">
        <div className="dex-market-terminal">
          <header className="dex-market-header">
            <div>
              <span className="editorial-kicker">Ethereum · Uniswap V3</span>
              <h2 id="dex-market-heading">ETH / USDC pool</h2>
            </div>
            {data && (
              <span className={`dex-market-state ${data.stale ? 'is-stale' : ''}`}>
                {data.stale ? 'STALE' : 'LIVE'}
              </span>
            )}
          </header>

          {loading && <div className="dex-market-status" role="status">Loading Uniswap pool data…</div>}
          {error && <div className="dex-market-status dex-market-status--error" role="alert">{error}</div>}
          {data?.warning && <div className="dex-market-status dex-market-status--warning">{data.warning}</div>}

          {data && (
            <div className="dex-market-content">
              <div className="dex-market-price">
                <span>Uniswap V3 derived price</span>
                <strong>{data.priceUsdcPerEth} USDC / ETH</strong>
              </div>
              <dl className="dex-market-stats">
                <div><dt>Active liquidity</dt><dd>{formatCompact(data.activeLiquidity)}</dd></div>
                <div><dt>Tick</dt><dd>{data.tick}</dd></div>
                <div><dt>Pool USDC reserves</dt><dd>{formatCompact(data.reserves.usdc)}</dd></div>
                <div><dt>Pool WETH reserves</dt><dd>{formatCompact(data.reserves.weth)}</dd></div>
                <div><dt>Block</dt><dd>{data.blockNumber}</dd></div>
                <div><dt>Fee tier</dt><dd>{data.feeTier / 10000}%</dd></div>
              </dl>
              <div className="dex-market-source">
                <span>Source: {data.source}</span>
                <span>Pool: {data.poolAddress}</span>
                <span>Last updated: {formatTimestamp(data.retrievedAt)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
