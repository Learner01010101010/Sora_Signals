import type { CSSProperties, ReactNode } from 'react';
import { useInView } from '../hooks/useInView';
import {
  ActivityIcon,
  BellIcon,
  BookmarkIcon,
  LayersIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from './Icons';
import './FeatureShowcase.css';

interface PlatformCapability {
  index: string;
  title: string;
  description: string;
  specLabel: string;
  icon: ReactNode;
}

const CAPABILITIES: readonly PlatformCapability[] = [
  {
    index: 'SPEC 01',
    title: 'CEX & DEX Scanning',
    description:
      'Monitors price dislocations across centralized spot order books and decentralized AMM/CLMM pools in one unified spread feed.',
    specLabel: 'Spot Order Books · L1 & L2 Pools',
    icon: <LayersIcon />,
  },
  {
    index: 'SPEC 02',
    title: 'Liquidity & Order-Book Depth',
    description:
      'Inspect cumulative bid/ask ladders and pool TVL concentration before trusting a quoted spread, preventing thin-book false signals.',
    specLabel: 'Multi-Level Book Depth Inspection',
    icon: <ActivityIcon />,
  },
  {
    index: 'SPEC 03',
    title: 'Fee-Aware Net Calculations',
    description:
      'Models maker/taker schedules, DEX swap fee tiers, network settlement gas, and size-adjusted slippage to output true net basis points.',
    specLabel: 'Pre-Trade Friction Accounting',
    icon: <ShieldCheckIcon />,
  },
  {
    index: 'SPEC 04',
    title: 'Execution Planning & Sizing',
    description:
      'Simulates notional capital tiers and surfaces break-even capital thresholds so each route leg is sized cleanly against available depth.',
    specLabel: 'Capital Sizing & Route Verification',
    icon: <SlidersIcon />,
  },
  {
    index: 'SPEC 05',
    title: 'Net-Threshold Spread Alerts',
    description:
      'Designed around net-profit triggers rather than raw gross spreads—alerting desks only when an opportunity clears minimum fee hurdles.',
    specLabel: 'Net-of-Cost Signal Rules',
    icon: <BellIcon />,
  },
  {
    index: 'SPEC 06',
    title: 'Custom Pair & Venue Watchlists',
    description:
      'Organize recurring token pairs, preferred CEX/DEX venue combinations, and settlement rails into focused monitoring boards.',
    specLabel: 'Desk Watchlist Views',
    icon: <BookmarkIcon />,
  },
];

export function FeatureShowcase() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="features"
      ref={ref}
      className="features-section"
      aria-labelledby="features-heading"
    >
      <div className="container features-layout">
        <div
          className={`features-intro reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <span className="editorial-kicker">04 · Platform Architecture</span>
          <h2 id="features-heading" className="editorial-heading">
            Everything required to vet an arbitrage edge.
          </h2>
          <p className="editorial-lead">
            From cross-venue quote scanning and liquidity depth inspection to
            fee-aware profitability simulation, execution planning, alerts, and
            watchlists—engineered as a clean, non-custodial intelligence layer.
          </p>
        </div>

        <div className="features-spec-grid">
          {CAPABILITIES.map((cap, idx) => (
            <article
              key={cap.index}
              className={`feature-cell reveal ${isVisible ? 'is-visible' : ''}`}
              style={{ '--reveal-delay': `${idx * 60}ms` } as CSSProperties}
            >
              <div className="feature-cell-top">
                <span className="feature-index">{cap.index}</span>
                <span className="feature-icon-box">{cap.icon}</span>
              </div>
              <h3 className="feature-title">{cap.title}</h3>
              <p className="feature-desc">{cap.description}</p>
              <span className="feature-tag">{cap.specLabel}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
