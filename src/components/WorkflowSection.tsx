import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import './WorkflowSection.css';

interface WorkflowStage {
  numeral: string;
  tag: string;
  title: string;
  description: string;
  checkpoints: readonly string[];
  formula: string;
}

const WORKFLOW_STAGES: readonly WorkflowStage[] = [
  {
    numeral: '01',
    tag: 'DISCOVER · CROSS-VENUE SCAN',
    title: 'Discover',
    description:
      'Continuously pair executable buy-side asks and sell-side bids across centralized order books and decentralized liquidity pools instead of noisy midpoint quotes.',
    checkpoints: [
      'Screen CEX ↔ DEX, CEX ↔ CEX, and DEX ↔ DEX pairs',
      'Filter by asset pair, settlement rail, and venue type',
      'Surface raw basis-point dislocation in real time',
    ],
    formula: 'Gross Spread = (Sell Bid − Buy Ask) / Buy Ask',
  },
  {
    numeral: '02',
    tag: 'VERIFY · DEPTH & FEE AUDIT',
    title: 'Verify',
    description:
      'Audit order-book liquidity ladders, AMM pool fee tiers, on-chain gas costs, and order-size slippage so false-positive fee traps are eliminated immediately.',
    checkpoints: [
      'Inspect multi-level bid/ask liquidity depth',
      'Deduct maker/taker fees, LP fees, and gas rails',
      'Flag positive gross spreads that net negative',
    ],
    formula: 'Total Friction = Venue Fees + Gas + Size Slippage',
  },
  {
    numeral: '03',
    tag: 'EXECUTE · SIZING & READINESS',
    title: 'Execute',
    description:
      'Model optimal notional sizing against break-even capital thresholds and prepare route legs, slippage bounds, and alerts before committing desk capital.',
    checkpoints: [
      'Size orders to match available top-of-book liquidity',
      'Compute minimum break-even capital above fixed gas',
      'Route decisions stay user-controlled & non-custodial',
    ],
    formula: 'Est. Net Profit = Gross Profit − Total Friction',
  },
];

export function WorkflowSection() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="workflow"
      ref={ref}
      className="workflow-section"
      aria-labelledby="workflow-heading"
    >
      <div className="container">
        <div
          className={`workflow-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <span className="editorial-kicker">03 · Operational Methodology</span>
          <h2 id="workflow-heading" className="editorial-heading">
            Discover. Verify. Execute.
          </h2>
          <p className="editorial-lead">
            A disciplined three-stage arbitrage workflow built to keep headline
            spreads honest from initial signal discovery to capital sizing.
          </p>
        </div>

        <div className="workflow-rail">
          {WORKFLOW_STAGES.map((stage, idx) => (
            <article
              key={stage.title}
              className={`workflow-stage reveal ${isVisible ? 'is-visible' : ''}`}
              style={{ '--reveal-delay': `${idx * 80}ms` } as CSSProperties}
            >
              <span className="workflow-numeral" aria-hidden="true">
                {stage.numeral}
              </span>
              <span className="workflow-tag">{stage.tag}</span>
              <h3 className="workflow-title">{stage.title}</h3>
              <p className="workflow-desc">{stage.description}</p>

              <ul className="workflow-bullets">
                {stage.checkpoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className="workflow-formula">{stage.formula}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
