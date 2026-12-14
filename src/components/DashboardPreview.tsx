import { useMemo, useState } from 'react';
import {
  DEMO_ARBITRAGE_PAIRS,
  TRADE_SIZE_PRESETS,
} from '../data/demoArbitrageData';
import { useInView } from '../hooks/useInView';
import type { TradeSizeUsd } from '../types/arbitrage';
import {
  formatBps,
  formatPercent,
  formatQuotePrice,
  formatUsd,
  getRankedDemoRoutes,
} from '../utils/spreadMath';
import { ArrowRightIcon } from './Icons';
import './DashboardPreview.css';

export function DashboardPreview() {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [selectedPairId, setSelectedPairId] = useState(DEMO_ARBITRAGE_PAIRS[0].id);
  const [tradeSize, setTradeSize] = useState<TradeSizeUsd>(25000);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  const activePair = useMemo(
    () =>
      DEMO_ARBITRAGE_PAIRS.find((pair) => pair.id === selectedPairId) ??
      DEMO_ARBITRAGE_PAIRS[0],
    [selectedPairId],
  );

  const rankedRoutes = useMemo(
    () => getRankedDemoRoutes(activePair, tradeSize),
    [activePair, tradeSize],
  );

  const visibleRoutes = useMemo(() => rankedRoutes.slice(0, 4), [rankedRoutes]);

  const activeRoute = useMemo(() => {
    if (selectedRouteId) {
      const match = visibleRoutes.find((route) => route.id === selectedRouteId);
      if (match) return match;
    }
    return visibleRoutes[0];
  }, [selectedRouteId, visibleRoutes]);

  const isPositiveNet = activeRoute.netProfitUsd > 0;

  // Normalize waterfall bar widths relative to max(grossSpreadBps, totalFrictionBps)
  const scaleDenominator = Math.max(
    activeRoute.grossSpreadBps,
    activeRoute.totalFrictionBps,
    1,
  );
  const feesPct = (activeRoute.venueFeesBps / scaleDenominator) * 100;
  const gasPct = (activeRoute.gasBps / scaleDenominator) * 100;
  const slippagePct = (activeRoute.slippageBps / scaleDenominator) * 100;
  const netPct = isPositiveNet
    ? (activeRoute.netSpreadBps / scaleDenominator) * 100
    : 0;

  return (
    <section
      id="dashboard-preview"
      ref={ref}
      className="preview-section"
      aria-labelledby="preview-heading"
    >
      <div className="container">
        <div
          className={`preview-shell reveal ${isVisible ? 'is-visible' : ''}`}
        >
          {/* Top control strip with unmistakable DEMO DATA indicator */}
          <div className="preview-topbar">
            <div className="demo-badge-group">
              <span className="demo-badge">
                <span className="demo-badge-dot" aria-hidden="true" />
                DEMO DATA
              </span>
              <p className="demo-disclaimer" id="preview-heading">
                Fictional static exchange quotes &amp; simulated fee model — no live
                feeds or trading.
              </p>
            </div>

            <div className="preview-controls">
              <div className="control-group" role="group" aria-label="Asset pair">
                <span className="control-group-label">Pair</span>
                {DEMO_ARBITRAGE_PAIRS.map((pair) => (
                  <button
                    key={pair.id}
                    type="button"
                    className="segment-btn"
                    aria-pressed={pair.id === activePair.id}
                    onClick={() => {
                      setSelectedPairId(pair.id);
                      setSelectedRouteId(null);
                    }}
                  >
                    {pair.symbol}
                  </button>
                ))}
              </div>

              <div className="control-group" role="group" aria-label="Order notional size">
                <span className="control-group-label">Size</span>
                {TRADE_SIZE_PRESETS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className="segment-btn tabular-nums"
                    aria-pressed={size === tradeSize}
                    onClick={() => setTradeSize(size)}
                  >
                    ${size >= 1000 ? `${size / 1000}k` : size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="preview-body">
            {/* Left column: Net Spread Inspector + Venue Quote Board */}
            <div className="preview-primary-col">
              <div className="preview-card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">
                      Net Arbitrage Breakdown · {activePair.symbol}
                    </h2>
                    <span className="card-subtitle">
                      Simulated notional size:{' '}
                      <strong className="tabular-nums">{formatUsd(tradeSize)}</strong>
                    </span>
                  </div>
                  <span
                    className={`route-status-pill ${
                      isPositiveNet
                        ? 'route-status-pill--positive'
                        : 'route-status-pill--trap'
                    }`}
                  >
                    {isPositiveNet ? 'EXECUTABLE NET EDGE' : 'FEE TRAP (NEGATIVE NET)'}
                  </span>
                </div>

                {/* Primary metrics: Gross Spread, Fees, Gas+Slippage, Est. Net Spread */}
                <div className="kpi-grid">
                  <div className="kpi-tile">
                    <span className="kpi-label">Gross Spread</span>
                    <span className="kpi-value tabular-nums">
                      {formatPercent(activeRoute.grossSpreadPct)}
                    </span>
                    <span className="kpi-meta tabular-nums">
                      {formatBps(activeRoute.grossSpreadBps, true)} ·{' '}
                      {formatUsd(activeRoute.grossProfitUsd, true)}
                    </span>
                  </div>

                  <div className="kpi-tile">
                    <span className="kpi-label">Venue &amp; Pool Fees</span>
                    <span className="kpi-value tabular-nums">
                      -{formatUsd(activeRoute.venueFeesUsd)}
                    </span>
                    <span className="kpi-meta tabular-nums">
                      -{formatBps(activeRoute.venueFeesBps)} combined
                    </span>
                  </div>

                  <div className="kpi-tile">
                    <span className="kpi-label">Gas &amp; Slippage</span>
                    <span className="kpi-value tabular-nums">
                      -{formatUsd(activeRoute.gasUsd + activeRoute.slippageUsd)}
                    </span>
                    <span className="kpi-meta tabular-nums">
                      Gas {formatUsd(activeRoute.gasUsd)} · Slip{' '}
                      {formatBps(activeRoute.slippageBps)}
                    </span>
                  </div>

                  <div
                    className={`kpi-tile ${
                      isPositiveNet ? 'kpi-tile--net' : 'kpi-tile--negative'
                    }`}
                  >
                    <span className="kpi-label">Est. Net Spread</span>
                    <span
                      className={`kpi-value tabular-nums ${
                        isPositiveNet ? 'kpi-value--positive' : 'kpi-value--negative'
                      }`}
                    >
                      {formatPercent(activeRoute.netSpreadPct)}
                    </span>
                    <span className="kpi-meta tabular-nums">
                      {formatBps(activeRoute.netSpreadBps, true)} ·{' '}
                      <strong>{formatUsd(activeRoute.netProfitUsd, true)}</strong>
                    </span>
                  </div>
                </div>

                {/* Buy / Sell route leg prices */}
                <div className="route-legs-bar">
                  <div className="leg-pill">
                    <div>
                      <span className="leg-direction">Buy Leg (Ask)</span>
                      <div className="leg-venue">
                        <span>{activeRoute.buyVenue.name}</span>
                        <span
                          className={`venue-type-badge ${
                            activeRoute.buyVenue.type === 'CEX'
                              ? 'venue-type-badge--cex'
                              : 'venue-type-badge--dex'
                          }`}
                        >
                          {activeRoute.buyVenue.type}
                        </span>
                      </div>
                    </div>
                    <span className="leg-price tabular-nums">
                      {formatQuotePrice(activeRoute.buyPrice, activePair.priceDecimals)}
                    </span>
                  </div>

                  <span className="route-arrow-bridge" aria-hidden="true">
                    <ArrowRightIcon />
                  </span>

                  <div className="leg-pill">
                    <div>
                      <span className="leg-direction">Sell Leg (Bid)</span>
                      <div className="leg-venue">
                        <span>{activeRoute.sellVenue.name}</span>
                        <span
                          className={`venue-type-badge ${
                            activeRoute.sellVenue.type === 'CEX'
                              ? 'venue-type-badge--cex'
                              : 'venue-type-badge--dex'
                          }`}
                        >
                          {activeRoute.sellVenue.type}
                        </span>
                      </div>
                    </div>
                    <span className="leg-price tabular-nums">
                      {formatQuotePrice(activeRoute.sellPrice, activePair.priceDecimals)}
                    </span>
                  </div>
                </div>

                {/* Gross-to-Net visual waterfall bar */}
                <div className="waterfall-box">
                  <div className="waterfall-header">
                    <span>Spread Friction Composition</span>
                    <span className="tabular-nums">
                      Total Friction:{' '}
                      <strong>-{formatUsd(activeRoute.totalFrictionUsd)}</strong> (
                      {formatBps(activeRoute.totalFrictionBps)})
                    </span>
                  </div>

                  <div
                    className="waterfall-track"
                    role="img"
                    aria-label={`Gross spread ${formatPercent(activeRoute.grossSpreadPct)} broken down into fees, gas, slippage, and estimated net spread ${formatPercent(activeRoute.netSpreadPct)}`}
                  >
                    {netPct > 0 && (
                      <div className="wf-segment wf-net" style={{ width: `${netPct}%` }} />
                    )}
                    <div className="wf-segment wf-fees" style={{ width: `${feesPct}%` }} />
                    <div className="wf-segment wf-gas" style={{ width: `${gasPct}%` }} />
                    <div
                      className="wf-segment wf-slippage"
                      style={{ width: `${slippagePct}%` }}
                    />
                  </div>

                  <div className="waterfall-legend">
                    <span className="legend-item">
                      <span
                        className="legend-swatch wf-net"
                        aria-hidden="true"
                      />
                      Net Profit ({formatUsd(Math.max(activeRoute.netProfitUsd, 0))})
                    </span>
                    <span className="legend-item">
                      <span
                        className="legend-swatch wf-fees"
                        aria-hidden="true"
                      />
                      Venue Fees ({formatUsd(activeRoute.venueFeesUsd)})
                    </span>
                    <span className="legend-item">
                      <span
                        className="legend-swatch wf-gas"
                        aria-hidden="true"
                      />
                      Gas ({formatUsd(activeRoute.gasUsd)})
                    </span>
                    <span className="legend-item">
                      <span
                        className="legend-swatch wf-slippage"
                        aria-hidden="true"
                      />
                      Slippage ({formatUsd(activeRoute.slippageUsd)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Fictional Venue Quote Table */}
              <div className="preview-card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Fictional CEX &amp; DEX Quotes</h2>
                    <span className="card-subtitle">
                      Simulated venue prices and depth-based slippage for {activePair.symbol}
                    </span>
                  </div>
                </div>

                <div className="venue-table-wrap">
                  <table className="venue-table">
                    <thead>
                      <tr>
                        <th>Venue</th>
                        <th>Ask (Buy)</th>
                        <th>Bid (Sell)</th>
                        <th>Fee</th>
                        <th>Gas</th>
                        <th>Slippage</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activePair.venues.map((venue) => {
                        const isBuy = venue.id === activeRoute.buyVenue.id;
                        const isSell = venue.id === activeRoute.sellVenue.id;
                        return (
                          <tr
                            key={venue.id}
                            className={isBuy || isSell ? 'venue-row--active' : undefined}
                          >
                            <td>
                              <div className="venue-name-cell">
                                <span>{venue.name}</span>
                                <span
                                  className={`venue-type-badge ${
                                    venue.type === 'CEX'
                                      ? 'venue-type-badge--cex'
                                      : 'venue-type-badge--dex'
                                  }`}
                                >
                                  {venue.type}
                                </span>
                              </div>
                              <span className="venue-sublabel">
                                {venue.networkOrRegion} · {venue.liquidityDepthLabel}
                              </span>
                            </td>
                            <td className="tabular-nums">
                              {formatQuotePrice(venue.askPrice, activePair.priceDecimals)}
                            </td>
                            <td className="tabular-nums">
                              {formatQuotePrice(venue.bidPrice, activePair.priceDecimals)}
                            </td>
                            <td className="tabular-nums">{venue.feeBps} bps</td>
                            <td className="tabular-nums">{formatUsd(venue.gasUsd)}</td>
                            <td className="tabular-nums">
                              {venue.slippageBySizeBps[tradeSize].toFixed(1)} bps
                            </td>
                            <td>
                              {isBuy ? (
                                <span className="role-chip role-chip--buy">BUY LEG</span>
                              ) : isSell ? (
                                <span className="role-chip role-chip--sell">SELL LEG</span>
                              ) : (
                                <span className="role-chip role-chip--idle">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right column: Ranked Candidate Routes */}
            <aside className="preview-card" aria-label="Candidate arbitrage routes">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Ranked Cross-Venue Routes</h2>
                  <span className="card-subtitle">
                    Select any route to inspect fee &amp; slippage impact
                  </span>
                </div>
              </div>

              <div className="route-list">
                {visibleRoutes.map((route) => {
                  const isSelected = route.id === activeRoute.id;
                  const profitable = route.netProfitUsd > 0;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      className="route-card"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedRouteId(route.id)}
                    >
                      <div className="route-card-top">
                        <span className="route-path">
                          <span>{route.buyVenue.name}</span>
                          <span aria-hidden="true">→</span>
                          <span>{route.sellVenue.name}</span>
                        </span>
                        <span
                          className={`route-status-pill ${
                            profitable
                              ? 'route-status-pill--positive'
                              : 'route-status-pill--trap'
                          }`}
                        >
                          {profitable ? 'NET POSITIVE' : 'FEE TRAP'}
                        </span>
                      </div>

                      <div className="route-metrics-row">
                        <div>
                          <span className="route-metric-label">Gross Spread</span>
                          <span className="route-metric-val tabular-nums">
                            {formatPercent(route.grossSpreadPct)}
                          </span>
                        </div>
                        <div>
                          <span className="route-metric-label">All-in Fees</span>
                          <span className="route-metric-val tabular-nums">
                            -{formatUsd(route.totalFrictionUsd)}
                          </span>
                        </div>
                        <div>
                          <span className="route-metric-label">Est. Net</span>
                          <span
                            className={`route-metric-val tabular-nums ${
                              profitable ? 'kpi-value--positive' : 'kpi-value--negative'
                            }`}
                          >
                            {formatUsd(route.netProfitUsd, true)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="route-note">
                <strong>Why net ranking matters:</strong> Try switching size between{' '}
                <span className="tabular-nums">$5k</span> and{' '}
                <span className="tabular-nums">$100k</span> or clicking a{' '}
                <strong>FEE TRAP</strong> route—positive gross spreads frequently turn
                negative once AMM pool fees and order-size slippage are included.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
