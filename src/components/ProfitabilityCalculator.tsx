import { useId, useMemo } from 'react';
import { useInView } from '../hooks/useInView';
import type { CalculatorInput } from '../types/arbitrage';
import {
  calculateProfitability,
  formatBps,
  formatPercent,
  formatUsd,
} from '../utils/spreadMath';
import './ProfitabilityCalculator.css';

const CAPITAL_PRESETS = [2500, 10000, 25000, 50000, 100000] as const;

interface ProfitabilityCalculatorProps {
  value: CalculatorInput;
  routeLabel: string;
  onChange: (next: CalculatorInput) => void;
  onReset: () => void;
}

export function ProfitabilityCalculator({
  value,
  routeLabel,
  onChange,
  onReset,
}: ProfitabilityCalculatorProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const baseId = useId();

  const result = useMemo(() => calculateProfitability(value), [value]);
  const isPositiveNet = result.netProfitUsd > 0;

  const updateField = (field: keyof CalculatorInput, raw: string) => {
    const parsed = Number.parseFloat(raw);
    onChange({
      ...value,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    });
  };

  const scaleDenom = Math.max(
    Math.abs(result.grossProfitUsd),
    result.totalCostsUsd,
    1,
  );
  const netWidth = isPositiveNet
    ? (result.netProfitUsd / scaleDenom) * 100
    : 0;
  const feesWidth = (result.venueFeesUsd / scaleDenom) * 100;
  const slipWidth = (result.slippageUsd / scaleDenom) * 100;
  const gasWidth = (result.gasUsd / scaleDenom) * 100;

  return (
    <section
      id="calculator"
      ref={ref}
      className="calculator-section"
      aria-labelledby="calculator-heading"
    >
      <div className="container">
        <div
          className={`calculator-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <div style={{ maxWidth: '640px' }}>
            <span className="editorial-kicker">02 · Profitability Simulator</span>
            <h2 id="calculator-heading" className="editorial-heading">
              Test capital size against every basis point of friction.
            </h2>
            <p className="editorial-lead">
              Adjust investment size, quote spread, taker/pool fees, gas, and
              slippage to verify exact net profit and break-even capital before
              routing an order.
            </p>
          </div>

          <span className="demo-stamp">
            <span className="demo-stamp-dot" aria-hidden="true" />
            DEMO DATA
          </span>
        </div>

        <div className={`calculator-shell reveal ${isVisible ? 'is-visible' : ''}`}>
          {/* Left: Editable Parameters */}
          <div className="calc-inputs-pane">
            <div className="calc-pane-top">
              <span className="calc-preset-tag">
                Active Model: <strong>{routeLabel}</strong>
              </span>
              <button
                type="button"
                className="calc-reset-btn"
                onClick={onReset}
              >
                Reset Sample Route
              </button>
            </div>

            <div className="calc-capital-block">
              <div className="calc-label-row">
                <label className="calc-label" htmlFor={`${baseId}-investment`}>
                  Investment Capital (USD)
                </label>
                <span className="calc-hint">
                  Range $500 – $250,000
                </span>
              </div>

              <input
                id={`${baseId}-investment`}
                type="number"
                min={0}
                step={500}
                className="calc-input"
                value={value.investmentUsd}
                onChange={(e) => updateField('investmentUsd', e.target.value)}
              />

              <input
                type="range"
                min={500}
                max={250000}
                step={500}
                className="calc-range"
                aria-label="Adjust investment capital slider"
                value={Math.min(250000, Math.max(500, value.investmentUsd))}
                onChange={(e) => updateField('investmentUsd', e.target.value)}
              />

              <div className="calc-presets-row" role="group" aria-label="Quick investment presets">
                {CAPITAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="calc-preset-chip"
                    aria-pressed={value.investmentUsd === preset}
                    onClick={() =>
                      onChange({ ...value, investmentUsd: preset })
                    }
                  >
                    ${preset >= 1000 ? `${preset / 1000}k` : preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="calc-fields-grid">
              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-buy`}>
                    Buy Price (Ask $)
                  </label>
                </div>
                <input
                  id={`${baseId}-buy`}
                  type="number"
                  min={0.0001}
                  step="any"
                  className="calc-input"
                  value={value.buyPrice}
                  onChange={(e) => updateField('buyPrice', e.target.value)}
                />
              </div>

              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-sell`}>
                    Sell Price (Bid $)
                  </label>
                </div>
                <input
                  id={`${baseId}-sell`}
                  type="number"
                  min={0}
                  step="any"
                  className="calc-input"
                  value={value.sellPrice}
                  onChange={(e) => updateField('sellPrice', e.target.value)}
                />
              </div>

              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-buyfee`}>
                    Buy Venue Fee (bps)
                  </label>
                  <span className="calc-hint">10 bps = 0.10%</span>
                </div>
                <input
                  id={`${baseId}-buyfee`}
                  type="number"
                  min={0}
                  step={0.5}
                  className="calc-input"
                  value={value.buyFeeBps}
                  onChange={(e) => updateField('buyFeeBps', e.target.value)}
                />
              </div>

              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-sellfee`}>
                    Sell Venue Fee (bps)
                  </label>
                  <span className="calc-hint">DEX / CEX tier</span>
                </div>
                <input
                  id={`${baseId}-sellfee`}
                  type="number"
                  min={0}
                  step={0.5}
                  className="calc-input"
                  value={value.sellFeeBps}
                  onChange={(e) => updateField('sellFeeBps', e.target.value)}
                />
              </div>

              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-gas`}>
                    Gas &amp; Settlement ($)
                  </label>
                  <span className="calc-hint">Fixed tx cost</span>
                </div>
                <input
                  id={`${baseId}-gas`}
                  type="number"
                  min={0}
                  step={0.25}
                  className="calc-input"
                  value={value.gasUsd}
                  onChange={(e) => updateField('gasUsd', e.target.value)}
                />
              </div>

              <div>
                <div className="calc-label-row">
                  <label className="calc-label" htmlFor={`${baseId}-slip`}>
                    Est. Slippage (bps)
                  </label>
                  <span className="calc-hint">Depth impact</span>
                </div>
                <input
                  id={`${baseId}-slip`}
                  type="number"
                  min={0}
                  step={0.5}
                  className="calc-input"
                  value={value.slippageBps}
                  onChange={(e) => updateField('slippageBps', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Right: Live Net Profitability Ledger */}
          <div className="calc-output-pane" aria-live="polite">
            <div>
              <div className="calc-net-hero">
                <div className="calc-net-top">
                  <span className="calc-net-label">Estimated Net Profit</span>
                  <span className="demo-stamp">
                    <span className="demo-stamp-dot" aria-hidden="true" />
                    DEMO DATA
                  </span>
                </div>

                <p
                  className={`calc-net-figure tabular-nums ${
                    isPositiveNet
                      ? 'calc-net-figure--sage'
                      : 'calc-net-figure--coral'
                  }`}
                >
                  {formatUsd(result.netProfitUsd, true)}
                </p>

                <p className="calc-net-sub tabular-nums">
                  Net Margin: <strong>{formatPercent(result.netSpreadPct)}</strong> (
                  {formatBps(result.netSpreadBps, true)}) on{' '}
                  {formatUsd(value.investmentUsd)} capital
                </p>
              </div>

              {/* Margin Composition Bar */}
              <div style={{ marginTop: '1.15rem' }}>
                <div className="waterfall-header">
                  <span>Gross-to-Net Composition</span>
                  <span className="tabular-nums">
                    Gross {formatPercent(result.grossSpreadPct)}
                  </span>
                </div>
                <div
                  className="waterfall-track"
                  role="img"
                  aria-label={`Estimated net profit ${formatUsd(result.netProfitUsd, true)} after total costs of ${formatUsd(result.totalCostsUsd)}`}
                >
                  {netWidth > 0 && (
                    <div className="wf-segment wf-net" style={{ width: `${netWidth}%` }} />
                  )}
                  <div className="wf-segment wf-fees" style={{ width: `${feesWidth}%` }} />
                  <div className="wf-segment wf-gas" style={{ width: `${gasWidth}%` }} />
                  <div
                    className="wf-segment wf-slippage"
                    style={{ width: `${slipWidth}%` }}
                  />
                </div>
              </div>

              <ul className="calc-breakdown-list">
                <li className="calc-breakdown-row">
                  <span>
                    Gross Profit ({formatBps(result.grossSpreadBps, true)})
                  </span>
                  <strong className="tabular-nums">
                    {formatUsd(result.grossProfitUsd, true)}
                  </strong>
                </li>
                <li className="calc-breakdown-row calc-breakdown-divider">
                  <span>Buy Venue Fee ({value.buyFeeBps} bps)</span>
                  <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                    -{formatUsd(result.buyFeeUsd)}
                  </span>
                </li>
                <li className="calc-breakdown-row">
                  <span>Sell Venue Fee ({value.sellFeeBps} bps)</span>
                  <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                    -{formatUsd(result.sellFeeUsd)}
                  </span>
                </li>
                <li className="calc-breakdown-row">
                  <span>Estimated Slippage ({value.slippageBps} bps)</span>
                  <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                    -{formatUsd(result.slippageUsd)}
                  </span>
                </li>
                <li className="calc-breakdown-row">
                  <span>Gas &amp; Settlement</span>
                  <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                    -{formatUsd(result.gasUsd)}
                  </span>
                </li>
                <li className="calc-breakdown-row calc-breakdown-divider">
                  <strong>Total Friction ({formatBps(result.totalCostsBps)})</strong>
                  <strong className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                    -{formatUsd(result.totalCostsUsd)}
                  </strong>
                </li>
              </ul>
            </div>

            <div className="calc-breakeven-box">
              <span className="calc-breakeven-label">
                Break-Even Capital (to cover fixed gas)
              </span>
              <span className="calc-breakeven-val tabular-nums">
                {result.breakEvenCapitalUsd !== null
                  ? formatUsd(result.breakEvenCapitalUsd)
                  : 'Negative edge (spread < fees)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
