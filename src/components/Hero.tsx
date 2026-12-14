import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import { ActivityIcon, ArrowRightIcon, LayersIcon, ShieldCheckIcon } from './Icons';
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
      <div className="container">
        <div className="hero-inner">
          <div
            className={`reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '0ms' } as CSSProperties}
          >
            <span className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              Cross-Venue CEX &amp; DEX Spread Intelligence
            </span>
          </div>

          <h1
            id="hero-heading"
            className={`hero-title reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '70ms' } as CSSProperties}
          >
            See the spread.{' '}
            <span className="hero-title-highlight">Know the real profit.</span>
          </h1>

          <p
            className={`hero-subtitle reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '140ms' } as CSSProperties}
          >
            Raw price differences between centralized order books (CEXs) and
            decentralized liquidity pools (DEXs) rarely tell the full story.
            SoraSignals models maker/taker fees, pool tiers, on-chain gas, and
            size-adjusted slippage together—so you can separate genuine net
            arbitrage from fee traps before deploying capital.
          </p>

          <div
            className={`hero-actions reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '210ms' } as CSSProperties}
          >
            <a className="btn-primary" href="#dashboard-preview">
              <span>Inspect Spread Preview</span>
              <ArrowRightIcon />
            </a>
            <a className="btn-secondary" href="#methodology">
              <span>Explore Fee Model</span>
            </a>
          </div>

          <div
            className={`hero-pillars reveal ${isVisible ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '280ms' } as CSSProperties}
          >
            <div className="hero-pillar">
              <span className="hero-pillar-icon">
                <LayersIcon />
              </span>
              <div>
                <h2 className="hero-pillar-title">CEX &amp; DEX Venue Matrix</h2>
                <p className="hero-pillar-desc">
                  Side-by-side ask/bid quotes across spot order books and AMM pools.
                </p>
              </div>
            </div>

            <div className="hero-pillar">
              <span className="hero-pillar-icon">
                <ActivityIcon />
              </span>
              <div>
                <h2 className="hero-pillar-title">Size-Aware Slippage</h2>
                <p className="hero-pillar-desc">
                  Watch how $5k, $25k, and $100k order sizes reshape net execution yield.
                </p>
              </div>
            </div>

            <div className="hero-pillar">
              <span className="hero-pillar-icon">
                <ShieldCheckIcon />
              </span>
              <div>
                <h2 className="hero-pillar-title">Fee-Trap Detection</h2>
                <p className="hero-pillar-desc">
                  Flags positive gross spreads that turn negative once fees and gas clear.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
