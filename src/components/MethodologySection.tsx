import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';
import './MethodologySection.css';

interface MethodStep {
  step: string;
  title: string;
  description: string;
  formula: string;
}

const METHOD_STEPS: readonly MethodStep[] = [
  {
    step: '01 / QUOTE CAPTURE',
    title: 'Executable Bid & Ask Alignment',
    description:
      'Instead of comparing midpoint prices, every candidate route pairs the actual buy-side ask against the sell-side bid across CEX order books and DEX liquidity pools.',
    formula: 'Gross Spread = (Sell Bid - Buy Ask) / Buy Ask',
  },
  {
    step: '02 / FRICTION MODEL',
    title: 'Fees, Gas & Depth Slippage',
    description:
      'Taker fee tiers, AMM swap fees, network settlement gas, and order-size slippage are deducted simultaneously so small and large notionals reflect true execution cost.',
    formula: 'Friction = Venue Fees + Gas + Size Slippage',
  },
  {
    step: '03 / NET RANKING',
    title: 'Net-of-Cost Opportunity Scoring',
    description:
      'Routes are ranked by estimated net profit in both basis points and dollars, surfacing fee traps before capital moves across venues.',
    formula: 'Est. Net Profit = Gross Profit - Total Friction',
  },
];

export function MethodologySection() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="methodology"
      ref={ref}
      className="methodology-section"
      aria-labelledby="methodology-heading"
    >
      <div className="container">
        <div
          className={`methodology-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <span className="section-kicker">Fee &amp; Spread Engine</span>
          <h2 id="methodology-heading" className="section-title">
            Built to measure net execution, not headline noise.
          </h2>
          <p className="section-lead">
            SoraSignals evaluates cross-venue crypto arbitrage with a transparent
            three-stage friction model tailored for CEX-to-DEX and DEX-to-CEX workflows.
          </p>
        </div>

        <div className="methodology-grid">
          {METHOD_STEPS.map((item, idx) => (
            <article
              key={item.step}
              className={`method-card reveal ${isVisible ? 'is-visible' : ''}`}
              style={{ '--reveal-delay': `${idx * 80}ms` } as CSSProperties}
            >
              <span className="method-step">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="method-formula">{item.formula}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
