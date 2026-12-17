import type { CalculatorResult, DemoOpportunity } from '../types/arbitrage';
import {
  formatBps,
  formatCompactUsd,
  formatPercent,
  formatQuotePrice,
  formatUsd,
} from '../utils/spreadMath';
import { ArrowRightIcon } from './Icons';

interface OpportunityDetailsPanelProps {
  opportunity: DemoOpportunity | null;
  metrics: CalculatorResult | null;
  notionalUsd: number;
  onLoadIntoCalculator: (opportunity: DemoOpportunity) => void;
  onSaveOpportunity: (opportunity: DemoOpportunity) => void;
  isSaved: boolean;
}

export function OpportunityDetailsPanel({
  opportunity,
  metrics,
  notionalUsd,
  onLoadIntoCalculator,
  onSaveOpportunity,
  isSaved,
}: OpportunityDetailsPanelProps) {
  if (!opportunity || !metrics) {
    return (
      <aside className="details-panel" aria-label="Selected opportunity details">
        <div className="details-header">
          <div>
            <h3 className="details-title">No route selected</h3>
            <p className="details-subtitle">
              Illustrative sample snapshot · Adjust or reset scanner filters to
              inspect an arbitrage pair and route.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  const isPositiveNet = metrics.netProfitUsd > 0;
  const maxBuyDepth =
    opportunity.buyDepthLevels[opportunity.buyDepthLevels.length - 1]?.cumulativeUsd || 1;
  const maxSellDepth =
    opportunity.sellDepthLevels[opportunity.sellDepthLevels.length - 1]?.cumulativeUsd || 1;
  const utilizationPct = Math.min(
    100,
    (notionalUsd / opportunity.liquidityDepthUsd) * 100,
  );

  return (
    <aside className="details-panel" aria-label="Selected opportunity details">
      <div className="details-header">
        <div>
          <h3 className="details-title">
            {opportunity.pair} · {opportunity.buyVenue} → {opportunity.sellVenue}
          </h3>
          <p className="details-subtitle">
            {opportunity.settlementRail} · {opportunity.snapshotLabel}
          </p>
        </div>
        <span className="tier-badge">{opportunity.executionTier} Depth</span>
      </div>

      {/* Route Summary */}
      <div className="details-route-box">
        <div>
          <span className="details-leg-label">
            Buy ({opportunity.buyType})
          </span>
          <span className="details-leg-venue">{opportunity.buyVenue}</span>
          <span className="details-leg-price tabular-nums">
            {formatQuotePrice(opportunity.buyPrice, opportunity.priceDecimals)}
          </span>
        </div>

        <span aria-hidden="true" style={{ color: 'var(--accent-cobalt)' }}>
          <ArrowRightIcon />
        </span>

        <div style={{ textAlign: 'right' }}>
          <span className="details-leg-label">
            Sell ({opportunity.sellType})
          </span>
          <span className="details-leg-venue">{opportunity.sellVenue}</span>
          <span className="details-leg-price tabular-nums">
            {formatQuotePrice(opportunity.sellPrice, opportunity.priceDecimals)}
          </span>
        </div>
      </div>

      {/* Liquidity & Order-Book Depth */}
      <div className="depth-section">
        <div className="depth-summary-row">
          <div className="depth-stat">
            <span className="depth-stat-label">Book / Pool Depth</span>
            <span className="depth-stat-val tabular-nums">
              {formatCompactUsd(opportunity.liquidityDepthUsd)}
            </span>
          </div>
          <div className="depth-stat">
            <span className="depth-stat-label">24h Pair Vol</span>
            <span className="depth-stat-val tabular-nums">
              {formatCompactUsd(opportunity.volume24hUsd)}
            </span>
          </div>
          <div className="depth-stat">
            <span className="depth-stat-label">Order / Depth</span>
            <span className="depth-stat-val tabular-nums">
              {utilizationPct.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="depth-ladders">
          <div className="ladder-card">
            <h4 className="ladder-title">
              {opportunity.buyVenue} Ask Ladder
            </h4>
            <div className="ladder-rows">
              {opportunity.buyDepthLevels.map((lvl) => (
                <div key={lvl.price} className="ladder-row">
                  <div
                    className="ladder-bar ladder-bar--buy"
                    style={{
                      width: `${Math.round((lvl.cumulativeUsd / maxBuyDepth) * 100)}%`,
                    }}
                  />
                  <span className="ladder-price tabular-nums">
                    {formatQuotePrice(lvl.price, opportunity.priceDecimals)}
                  </span>
                  <span className="ladder-size tabular-nums">
                    {formatCompactUsd(lvl.cumulativeUsd)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="ladder-card">
            <h4 className="ladder-title">
              {opportunity.sellVenue} Bid Ladder
            </h4>
            <div className="ladder-rows">
              {opportunity.sellDepthLevels.map((lvl) => (
                <div key={lvl.price} className="ladder-row">
                  <div
                    className="ladder-bar ladder-bar--sell"
                    style={{
                      width: `${Math.round((lvl.cumulativeUsd / maxSellDepth) * 100)}%`,
                    }}
                  />
                  <span className="ladder-price tabular-nums">
                    {formatQuotePrice(lvl.price, opportunity.priceDecimals)}
                  </span>
                  <span className="ladder-size tabular-nums">
                    {formatCompactUsd(lvl.cumulativeUsd)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fee Breakdown */}
      <div className="details-fees">
        <span className="ladder-title">
          Fee &amp; Friction Breakdown ({formatUsd(notionalUsd)} Notional)
        </span>
        <ul className="fee-ledger-list">
          <li className="fee-ledger-item">
            <span>Gross Spread ({formatPercent(metrics.grossSpreadPct)})</span>
            <span className="tabular-nums">{formatUsd(metrics.grossProfitUsd, true)}</span>
          </li>
          <li className="fee-ledger-item">
            <span>
              {opportunity.buyVenue} Fee ({opportunity.buyFeeBps} bps)
            </span>
            <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
              -{formatUsd(metrics.buyFeeUsd)}
            </span>
          </li>
          <li className="fee-ledger-item">
            <span>
              {opportunity.sellVenue} Fee ({opportunity.sellFeeBps} bps)
            </span>
            <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
              -{formatUsd(metrics.sellFeeUsd)}
            </span>
          </li>
          <li className="fee-ledger-item">
            <span>Network &amp; Settlement Gas</span>
            <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
              -{formatUsd(metrics.gasUsd)}
            </span>
          </li>
          <li className="fee-ledger-item">
            <span>Estimated Slippage ({formatBps(opportunity.slippageBps)})</span>
            <span className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
              -{formatUsd(metrics.slippageUsd)}
            </span>
          </li>
          <li className="fee-ledger-item fee-ledger-item--total">
            <span>Estimated Net Profit ({formatPercent(metrics.netSpreadPct)})</span>
            <span
              className="tabular-nums"
              style={{
                color: isPositiveNet ? 'var(--accent-sage)' : 'var(--accent-coral)',
              }}
            >
              {formatUsd(metrics.netProfitUsd, true)}
            </span>
          </li>
        </ul>
      </div>

      <div className="details-actions">
        <button
          type="button"
          className="load-calc-btn"
          onClick={() => onSaveOpportunity(opportunity)}
          disabled={isSaved}
        >
          <span>{isSaved ? 'Saved to watchlist' : 'Save route to watchlist'}</span>
        </button>
        <button
          type="button"
          className="load-calc-btn"
          onClick={() => onLoadIntoCalculator(opportunity)}
        >
          <span>Simulate in Profitability Calculator</span>
          <ArrowRightIcon />
        </button>
      </div>
    </aside>
  );
}
