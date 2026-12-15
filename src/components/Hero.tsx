import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import { ArrowRightIcon } from './Icons';
import './Hero.css';

export function Hero() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="overview"
      ref={ref}
      className="hero-section"
      aria-labelledby="hero-heading"
    >
      <div className="container hero-grid">
        {/* Left editorial column */}
        <div>
          <div
            className={`hero-eyebrow-row reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '0ms' } as CSSProperties}
          >
            <span className="hero-eyebrow">
              CEX &amp; DEX Cross-Venue Arbitrage Intelligence
            </span>
            <span className="demo-stamp">
              <span className="demo-stamp-dot" aria-hidden="true" />
              DEMO DATA
            </span>
          </div>

          <h1
            id="hero-heading"
            className={`hero-title reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '60ms' } as CSSProperties}
          >
            See the spread.
            <span className="hero-title-emphasis">Know the real profit.</span>
          </h1>

          <p
            className={`hero-subtitle reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '120ms' } as CSSProperties}
          >
            Price discrepancies between centralized order books (CEXs) and
            decentralized liquidity pools (DEXs) shrink fast under real market
            friction. SoraSignals isolates exchange fees, LP pool tiers, network
            gas, and order-book slippage—revealing true net profitability before
            you move capital.
          </p>

          <div
            className={`hero-actions reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '180ms' } as CSSProperties}
          >
            <a className="btn-primary" href="#scanner">
              <span>Launch Opportunity Scanner</span>
              <ArrowRightIcon />
            </a>
            <a className="btn-secondary" href="#dashboard-preview">
              <span>Inspect Spread Preview</span>
            </a>
          </div>

          <div
            className={`hero-ledger-strip reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '240ms' } as CSSProperties}
          >
            <div>
              <span className="hero-stat-label">01 · Discovery</span>
              <span className="hero-stat-value">CEX + DEX Order Books</span>
              <p className="hero-stat-note">
                Continuous spread pairing across spot order books and concentrated
                liquidity pools.
              </p>
            </div>
            <div>
              <span className="hero-stat-label">02 · Verification</span>
              <span className="hero-stat-value">Depth &amp; Friction Audit</span>
              <p className="hero-stat-note">
                Measures bid/ask depth, taker fees, gas rails, and size-dependent
                slippage.
              </p>
            </div>
            <div>
              <span className="hero-stat-label">03 · Simulation</span>
              <span className="hero-stat-value">Net-of-Cost Sizing</span>
              <p className="hero-stat-note">
                Pinpoints break-even capital thresholds and filters out negative
                fee traps.
              </p>
            </div>
          </div>
        </div>

        {/* Right asymmetric column: SVG Gross-to-Net Waterfall Specimen */}
        <aside
          className={`hero-specimen reveal ${isVisible ? 'is-visible' : ''}`}
          style={{ '--reveal-delay': '160ms' } as CSSProperties}
          aria-label="Sample net spread waterfall illustration"
        >
          <div className="specimen-header">
            <h2 className="specimen-title">Spread Decay Ledger · Sample</h2>
            <span className="demo-stamp">
              <span className="demo-stamp-dot" aria-hidden="true" />
              DEMO DATA
            </span>
          </div>

          <div className="specimen-body">
            <div className="specimen-route-meta">
              <span className="specimen-pair">ETH / USDC</span>
              <span className="specimen-venues">
                HeliosEX (CEX) → PulseSwap v3 (DEX)
              </span>
            </div>

            <div className="specimen-chart-wrap">
              <div className="specimen-chart-caption">
                <span>$25,000 Notional Waterfall</span>
                <span>Basis Points (bps)</span>
              </div>

              <svg
                viewBox="0 0 360 118"
                width="100%"
                height="118"
                role="img"
                aria-label="Waterfall chart showing 86.7 bps gross spread reduced by 13.0 bps venue fees, 1.6 bps gas, and 11.5 bps slippage to 60.6 bps net spread"
              >
                {/* Baseline guide rules */}
                <line
                  x1="0"
                  y1="100"
                  x2="360"
                  y2="100"
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="20"
                  x2="360"
                  y2="20"
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />

                {/* Bar 1: Gross Spread (+86.7 bps) */}
                <rect
                  x="16"
                  y="20"
                  width="54"
                  height="80"
                  rx="2"
                  fill="var(--accent-cobalt)"
                />
                <text
                  x="43"
                  y="14"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--text-primary)"
                >
                  +86.7
                </text>
                <text
                  x="43"
                  y="114"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fill="var(--text-muted)"
                >
                  GROSS
                </text>

                {/* Connector */}
                <line
                  x1="70"
                  y1="20"
                  x2="96"
                  y2="20"
                  stroke="var(--border-strong)"
                  strokeDasharray="2 2"
                />

                {/* Bar 2: Venue Fees (-13.0 bps) */}
                <rect
                  x="96"
                  y="20"
                  width="54"
                  height="12"
                  rx="2"
                  fill="var(--accent-coral)"
                />
                <text
                  x="123"
                  y="14"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-coral)"
                >
                  -13.0
                </text>
                <text
                  x="123"
                  y="114"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fill="var(--text-muted)"
                >
                  FEES
                </text>

                <line
                  x1="150"
                  y1="32"
                  x2="176"
                  y2="32"
                  stroke="var(--border-strong)"
                  strokeDasharray="2 2"
                />

                {/* Bar 3: Gas + Slippage (-13.1 bps) */}
                <rect
                  x="176"
                  y="32"
                  width="54"
                  height="12"
                  rx="2"
                  fill="var(--accent-coral-bright)"
                  opacity="0.85"
                />
                <text
                  x="203"
                  y="26"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-coral)"
                >
                  -13.1
                </text>
                <text
                  x="203"
                  y="114"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fill="var(--text-muted)"
                >
                  GAS/SLIP
                </text>

                <line
                  x1="230"
                  y1="44"
                  x2="266"
                  y2="44"
                  stroke="var(--border-strong)"
                  strokeDasharray="2 2"
                />

                {/* Bar 4: Estimated Net Spread (+60.6 bps) */}
                <rect
                  x="266"
                  y="44"
                  width="68"
                  height="56"
                  rx="2"
                  fill="var(--accent-sage)"
                />
                <text
                  x="300"
                  y="37"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-sage)"
                >
                  +60.6 bps
                </text>
                <text
                  x="300"
                  y="114"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--text-primary)"
                >
                  EST. NET
                </text>
              </svg>
            </div>

            <div className="specimen-rows">
              <div className="specimen-row">
                <span className="specimen-row-label">
                  Gross Price Gap ($3,276.40 → $3,304.80)
                </span>
                <span className="specimen-row-val tabular-nums">+$216.70</span>
              </div>
              <div className="specimen-row">
                <span className="specimen-row-label">
                  Combined Venue Fees (13.0 bps)
                </span>
                <span className="specimen-row-val specimen-row-val--coral tabular-nums">
                  -$32.50
                </span>
              </div>
              <div className="specimen-row">
                <span className="specimen-row-label">
                  Arbitrum Gas &amp; Depth Slippage
                </span>
                <span className="specimen-row-val specimen-row-val--coral tabular-nums">
                  -$32.65
                </span>
              </div>
              <div className="specimen-row">
                <span className="specimen-row-label">
                  <strong>Estimated Net Profit</strong>
                </span>
                <span className="specimen-row-val specimen-row-val--sage tabular-nums">
                  +$151.55 (+0.61%)
                </span>
              </div>
            </div>
          </div>

          <div className="specimen-footer">
            Fictional static quotes for demonstration only. No live market feeds or
            order execution.
          </div>
        </aside>
      </div>
    </section>
  );
}
