import { useInView } from '../hooks/useInView';
import './ExchangesNetworksSection.css';

export function ExchangesNetworksSection() {
  const { ref, isVisible } = useInView<HTMLElement>();

  return (
    <section
      id="exchanges"
      ref={ref}
      className="coverage-section"
      aria-labelledby="exchanges-heading"
    >
      <div className="container">
        <div
          className={`coverage-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <div style={{ maxWidth: '660px' }}>
            <span className="editorial-kicker">06 · Market Structure</span>
            <h2 id="exchanges-heading" className="editorial-heading">
              Two market structures. One comparable spread.
            </h2>
            <p className="editorial-lead">
              CEX order books and DEX liquidity pools quote trades differently.
              A useful comparison accounts for the buy/sell side and the costs
              around each route.
            </p>
          </div>
        </div>

        <div className="coverage-model-grid">
          <article className={`coverage-model coverage-model--cex reveal ${isVisible ? 'is-visible' : ''}`}>
            <div className="coverage-model-heading">
              <span className="coverage-model-index">01</span>
              <div>
                <span className="coverage-model-type">CEX · Order book</span>
                <h3>Centralized exchange</h3>
              </div>
            </div>
            <p>
              Buy and sell orders meet in a limit order book. Compare the ask
              used to buy with the bid available to sell.
            </p>
            <div
              className="coverage-diagram"
              role="img"
              aria-label="Order book buy and sell sides"
            >
              <div className="coverage-side coverage-side--ask">
                <span>ASKS</span>
                <span>Offers to sell</span>
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
              </div>
              <div className="coverage-side coverage-side--bid">
                <span>BIDS</span>
                <span>Offers to buy</span>
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
              </div>
            </div>
            <span className="coverage-model-note">Relevant costs: venue fees · book depth · slippage</span>
          </article>

          <article className={`coverage-model coverage-model--dex reveal ${isVisible ? 'is-visible' : ''}`}>
            <div className="coverage-model-heading">
              <span className="coverage-model-index">02</span>
              <div>
                <span className="coverage-model-type">DEX · Liquidity pool</span>
                <h3>Decentralized exchange</h3>
              </div>
            </div>
            <p>
              A swap quote reflects available pool liquidity. The amount
              received can change with pool fees, trade size, and price impact.
            </p>
            <div
              className="coverage-pool-diagram"
              role="img"
              aria-label="Illustrative liquidity pool swap"
            >
              <span>ASSET A</span>
              <span className="coverage-pool">
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
              </span>
              <span>ASSET B</span>
            </div>
            <span className="coverage-model-note">Relevant costs: pool fees · price impact · network gas</span>
          </article>
        </div>

        <div className={`coverage-network-note reveal ${isVisible ? 'is-visible' : ''}`}>
          <span className="coverage-network-label">NETWORK &amp; SETTLEMENT</span>
          <p>
            On-chain routes may add network fees and settlement considerations.
            Specific supported exchanges, networks, or live connections are not
            verified here; this is a market-structure explainer, not a coverage
            or partnership list.
          </p>
        </div>
      </div>
    </section>
  );
}
