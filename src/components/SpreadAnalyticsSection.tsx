import { useMemo, useState } from 'react';
import {
  HISTORICAL_SPREAD_SERIES,
  type SpreadTimeRange,
} from '../data/day3Data';
import { useInView } from '../hooks/useInView';
import { formatBps } from '../utils/spreadMath';
import './SpreadAnalyticsSection.css';

const TIME_RANGES: readonly SpreadTimeRange[] = ['1D', '7D', '30D'];

export function SpreadAnalyticsSection() {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [selectedPairId, setSelectedPairId] = useState(HISTORICAL_SPREAD_SERIES[0].pairId);
  const [timeRange, setTimeRange] = useState<SpreadTimeRange>('7D');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeSeries = useMemo(
    () =>
      HISTORICAL_SPREAD_SERIES.find((s) => s.pairId === selectedPairId) ??
      HISTORICAL_SPREAD_SERIES[0],
    [selectedPairId],
  );

  const points = activeSeries.ranges[timeRange];
  const resolvedIndex =
    activeIndex !== null && activeIndex < points.length
      ? activeIndex
      : points.length - 1;
  const activePoint = points[resolvedIndex];

  // SVG Coordinate System
  const width = 640;
  const height = 240;
  const padL = 44;
  const padR = 18;
  const padT = 20;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const { minY, maxY } = useMemo(() => {
    const vals = points.flatMap((p) => [p.grossBps, p.netBps, 0]);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    return {
      minY: Math.floor(minVal / 10) * 10 - 5,
      maxY: Math.ceil(maxVal / 10) * 10 + 10,
    };
  }, [points]);

  const toX = (idx: number) =>
    padL + (points.length > 1 ? (idx / (points.length - 1)) * plotW : plotW / 2);

  const toY = (val: number) =>
    padT + ((maxY - val) / Math.max(maxY - minY, 1)) * plotH;

  const grossPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.grossBps).toFixed(1)}`)
    .join(' ');

  const netPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.netBps).toFixed(1)}`)
    .join(' ');

  const zeroY = toY(0);
  const netAreaPath = `${netPath} L ${toX(points.length - 1).toFixed(1)} ${zeroY.toFixed(1)} L ${toX(0).toFixed(1)} ${zeroY.toFixed(1)} Z`;

  const avgNet =
    points.reduce((acc, p) => acc + p.netBps, 0) / Math.max(points.length, 1);
  const peakNet = Math.max(...points.map((p) => p.netBps));
  const negativeCount = points.filter((p) => p.netBps <= 0).length;

  return (
    <section
      id="analytics"
      ref={ref}
      className="analytics-section"
      aria-labelledby="analytics-heading"
    >
      <div className="container">
        <div
          className={`analytics-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <div style={{ maxWidth: '640px' }}>
            <span className="editorial-kicker">05 · Spread Analytics</span>
            <h2 id="analytics-heading" className="editorial-heading">
              Historical gross vs. net spread behavior.
            </h2>
            <p className="editorial-lead">
              Compare how raw cross-venue spreads track against net-of-fee margins
              across 1D, 7D, and 30D illustrative sample windows—including intervals
              where fee drag pushes net returns below zero.
            </p>
          </div>

          <span className="ledger-sub">
            Illustrative sample series
          </span>
        </div>

        <div className={`analytics-card reveal ${isVisible ? 'is-visible' : ''}`}>
          <div className="analytics-topbar">
            <div className="preview-controls">
              <div className="control-group" role="group" aria-label="Historical pair selection">
                <span className="control-group-label">Pair</span>
                {HISTORICAL_SPREAD_SERIES.map((series) => (
                  <button
                    key={series.pairId}
                    type="button"
                    className="segment-btn"
                    aria-pressed={series.pairId === activeSeries.pairId}
                    onClick={() => {
                      setSelectedPairId(series.pairId);
                      setActiveIndex(null);
                    }}
                  >
                    {series.pairLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group" role="group" aria-label="Historical sample range">
              <span className="control-group-label">Range</span>
              {TIME_RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  className="segment-btn tabular-nums"
                  aria-pressed={range === timeRange}
                  onClick={() => {
                    setTimeRange(range);
                    setActiveIndex(null);
                  }}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <div className="analytics-body">
            <div className="analytics-chart-pane">
              <div className="analytics-chart-meta">
                <span className="analytics-route-label">
                  {activeSeries.routeLabel} · {timeRange} Illustrative Sample
                </span>
                <div className="analytics-legend">
                  <span className="legend-item">
                    <span
                      className="legend-swatch"
                      style={{ background: 'var(--accent-cobalt)' }}
                      aria-hidden="true"
                    />
                    Gross Spread (bps)
                  </span>
                  <span className="legend-item">
                    <span
                      className="legend-swatch"
                      style={{ background: 'var(--accent-sage)' }}
                      aria-hidden="true"
                    />
                    Est. Net Spread (bps)
                  </span>
                </div>
              </div>

              <div className="analytics-svg-wrap">
                <svg
                  viewBox={`0 0 ${width} ${height}`}
                  width="100%"
                  style={{ minWidth: '460px', height: 'auto' }}
                  role="img"
                  aria-label={`Illustrative ${timeRange} historical spread chart for ${activeSeries.pairLabel}`}
                >
                  {/* Zero break-even hairline */}
                  <line
                    x1={padL}
                    y1={zeroY}
                    x2={width - padR}
                    y2={zeroY}
                    stroke="var(--border-strong)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={zeroY + 3}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                    fill="var(--text-muted)"
                  >
                    0
                  </text>

                  {/* Top reference grid */}
                  <line
                    x1={padL}
                    y1={padT}
                    x2={width - padR}
                    y2={padT}
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={padT + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                    fill="var(--text-muted)"
                  >
                    {maxY}
                  </text>

                  {/* Mid reference grid */}
                  <line
                    x1={padL}
                    y1={toY(Math.round(maxY / 2))}
                    x2={width - padR}
                    y2={toY(Math.round(maxY / 2))}
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={toY(Math.round(maxY / 2)) + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                    fill="var(--text-muted)"
                  >
                    {Math.round(maxY / 2)}
                  </text>

                  {/* Subtle Net Area Fill */}
                  <path
                    d={netAreaPath}
                    fill="var(--accent-sage)"
                    opacity="0.12"
                  />

                  {/* Gross Spread Line (dashed cobalt) */}
                  <path
                    d={grossPath}
                    fill="none"
                    stroke="var(--accent-cobalt)"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />

                  {/* Net Spread Line (solid sage) */}
                  <path
                    d={netPath}
                    fill="none"
                    stroke="var(--accent-sage)"
                    strokeWidth="2.6"
                  />

                  {/* Active crosshair */}
                  <line
                    x1={toX(resolvedIndex)}
                    y1={padT}
                    x2={toX(resolvedIndex)}
                    y2={height - padB}
                    stroke="var(--border-strong)"
                    strokeDasharray="2 2"
                  />

                  {/* Interactive Data Points */}
                  {points.map((point, idx) => {
                    const cx = toX(idx);
                    const cyNet = toY(point.netBps);
                    const cyGross = toY(point.grossBps);
                    const isSelected = idx === resolvedIndex;
                    const isNegative = point.netBps <= 0;

                    return (
                      <g
                        key={point.label}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setActiveIndex(idx)}
                      >
                        <rect
                          x={cx - 18}
                          y={padT}
                          width="36"
                          height={plotH}
                          fill="transparent"
                        />
                        <circle
                          cx={cx}
                          cy={cyGross}
                          r={isSelected ? 4.5 : 3}
                          fill="var(--accent-cobalt)"
                        />
                        <circle
                          cx={cx}
                          cy={cyNet}
                          r={isSelected ? 5.5 : 3.5}
                          fill={isNegative ? 'var(--accent-coral)' : 'var(--accent-sage)'}
                          stroke="var(--bg-surface)"
                          strokeWidth="1.5"
                        />
                        <text
                          x={cx}
                          y={height - 8}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                          fontWeight={isSelected ? '700' : '500'}
                          fill={isSelected ? 'var(--text-primary)' : 'var(--text-muted)'}
                        >
                          {point.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div
                className="chart-point-btn-row"
                role="group"
                aria-label="Inspect chart interval"
              >
                {points.map((point, idx) => (
                  <button
                    key={point.label}
                    type="button"
                    className="chart-point-chip"
                    aria-pressed={idx === resolvedIndex}
                    onClick={() => setActiveIndex(idx)}
                  >
                    {point.label}
                  </button>
                ))}
              </div>
            </div>

            <aside className="analytics-readout-pane" aria-label="Selected interval metrics">
              <div className="readout-inspector">
                <span className="readout-time">
                  {timeRange} Sample · Interval {activePoint.label}
                </span>
                <p
                  className="readout-net-big tabular-nums"
                  style={{
                    color:
                      activePoint.netBps > 0
                        ? 'var(--accent-sage)'
                        : 'var(--accent-coral)',
                  }}
                >
                  {formatBps(activePoint.netBps, true)}
                </p>
                <span className="ledger-sub">
                  {activePoint.netBps > 0
                    ? 'Illustrative positive-net interval'
                    : 'Fee-trap interval (friction exceeded gross spread)'}
                </span>

                <ul className="readout-rows">
                  <li className="readout-row">
                    <span>Gross Spread</span>
                    <strong className="tabular-nums">
                      {formatBps(activePoint.grossBps, true)}
                    </strong>
                  </li>
                  <li className="readout-row">
                    <span>Estimated Friction Drag</span>
                    <strong
                      className="tabular-nums"
                      style={{ color: 'var(--accent-coral)' }}
                    >
                      -{formatBps(activePoint.frictionBps)}
                    </strong>
                  </li>
                  <li className="readout-row">
                    <span>Estimated Net Spread</span>
                    <strong
                      className="tabular-nums"
                      style={{
                        color:
                          activePoint.netBps > 0
                            ? 'var(--accent-sage)'
                            : 'var(--accent-coral)',
                      }}
                    >
                      {formatBps(activePoint.netBps, true)}
                    </strong>
                  </li>
                </ul>
              </div>

              <div className="summary-stats-grid">
                <div className="summary-stat-box">
                  <span className="summary-stat-label">Avg Net ({timeRange})</span>
                  <span className="summary-stat-val tabular-nums">
                    {formatBps(avgNet, true)}
                  </span>
                </div>
                <div className="summary-stat-box">
                  <span className="summary-stat-label">Peak Net Edge</span>
                  <span
                    className="summary-stat-val tabular-nums"
                    style={{ color: 'var(--accent-sage)' }}
                  >
                    {formatBps(peakNet, true)}
                  </span>
                </div>
                <div className="summary-stat-box">
                  <span className="summary-stat-label">Fee-Trap Intervals</span>
                  <span
                    className="summary-stat-val tabular-nums"
                    style={{
                      color:
                        negativeCount > 0
                          ? 'var(--accent-coral)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {negativeCount} / {points.length}
                  </span>
                </div>
                <div className="summary-stat-box">
                  <span className="summary-stat-label">Dataset Status</span>
                  <span className="summary-stat-val">Sample Data</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
