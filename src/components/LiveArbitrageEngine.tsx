import { useState } from 'react';
import type { LiveArbitragePayload } from '../types/arbitrageLive';
import './LiveArbitrageEngine.css';

const NOTIONALS = [5000, 25000, 100000] as const;

function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

function formatBps(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)} bps`;
}

interface LiveArbitrageEngineProps {
  payloads: Partial<Record<5000 | 25000 | 100000, LiveArbitragePayload>>;
  error: string | null;
  loading: boolean;
}

export function LiveArbitrageEngine({
  payloads,
  error,
  loading,
}: LiveArbitrageEngineProps) {
  const [notional, setNotional] = useState<(typeof NOTIONALS)[number]>(25000);
  const data = payloads[notional] || null;

  const saveDirection = (direction: 'CEX_TO_DEX' | 'DEX_TO_CEX') => {
    window.dispatchEvent(new CustomEvent('sorasignals-save-live-route', {
      detail: {
        direction,
        pair: 'ETH/USDC',
        notionalUsd: notional,
        buyVenue: direction === 'CEX_TO_DEX' ? 'Binance' : 'Uniswap V3',
        sellVenue: direction === 'CEX_TO_DEX' ? 'Uniswap V3' : 'Binance',
      },
    }));
  };

  return (
    <section className="live-arbitrage-section" aria-labelledby="live-arbitrage-heading">
      <div className="container">
        <div className="live-arbitrage-terminal">
          <header className="live-arbitrage-header">
            <div>
              <span className="editorial-kicker">Verified CEX–DEX quotes</span>
              <h2 id="live-arbitrage-heading">ETH / USDC arbitrage monitor</h2>
            </div>
            <div className="live-arbitrage-notional" aria-label="Trade notional">
              {NOTIONALS.map((value) => (
                <button key={value} type="button" aria-pressed={notional === value} onClick={() => setNotional(value)}>
                  {value >= 1000 ? `$${value / 1000}k` : `$${value}`}
                </button>
              ))}
            </div>
          </header>

          {loading && <div className="live-arbitrage-status" role="status">Loading executable quotes…</div>}
          {error && <div className="live-arbitrage-status live-arbitrage-status--error" role="alert">{error}</div>}

          {data && (
            <>
              <div className="live-arbitrage-quotes">
                <div><span>Binance buy ask</span><strong>${data.cex.buyAsk.averagePrice.toFixed(2)}</strong></div>
                <div><span>Binance sell bid</span><strong>${data.cex.sellBid.averagePrice.toFixed(2)}</strong></div>
                <div><span>Uniswap V3 quote</span><strong>${data.dex.usdcPerEth.toFixed(2)} / ETH</strong></div>
              </div>
              <div className="live-arbitrage-directions">
                {data.directions.map((direction) => (
                  <article key={direction.direction}>
                    <div className="live-arbitrage-route">
                      {direction.direction === 'CEX_TO_DEX'
                        ? 'Binance → Uniswap V3'
                        : 'Uniswap V3 → Binance'}
                    </div>
                    <dl>
                      <div><dt>Gross</dt><dd>{formatBps(direction.grossSpreadBps)}</dd></div>
                      <div><dt>Estimated costs</dt><dd>{formatUsd(direction.costsUsd)}</dd></div>
                      <div><dt>Net spread</dt><dd>{formatBps(direction.netSpreadBps)}</dd></div>
                      <div><dt>Estimated net</dt><dd>{formatUsd(direction.netUsd)}</dd></div>
                    </dl>
                    <button type="button" onClick={() => saveDirection(direction.direction)}>
                      Save live route
                    </button>
                  </article>
                ))}
              </div>
              <div className="live-arbitrage-source">
                <span>CEX: {data.source.cex}</span>
                <span>DEX: {data.source.dex}</span>
                <span>Binance depth: {new Date(data.timestamps.binanceDepth).toLocaleString()}</span>
                <span>DEX pool: {new Date(data.timestamps.dexPool).toLocaleString()}</span>
                <span>Costs: Binance {data.costs.binanceFeeBps} bps · DEX {data.costs.dexFeeBps} bps · gas ≈ {formatUsd(data.costs.estimatedGasUsd)} · slippage {data.costs.assumedSlippageBps} bps</span>
              </div>
              <p className="live-arbitrage-disclaimer">{data.disclaimer}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
