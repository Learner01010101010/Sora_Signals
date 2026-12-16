import { useState } from 'react';
import { DEMO_OPPORTUNITIES } from '../data/demoArbitrageData';
import { useInView } from '../hooks/useInView';
import { evaluateOpportunity, formatBps, formatUsd } from '../utils/spreadMath';
import './AlertsWatchlistsSection.css';

const SAMPLE_NOTIONAL_USD = 25000;

export function AlertsWatchlistsSection() {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [isSaved, setIsSaved] = useState(false);
  const [thresholdBps, setThresholdBps] = useState(35);
  const opportunity = DEMO_OPPORTUNITIES[0];
  const metrics = evaluateOpportunity(opportunity, SAMPLE_NOTIONAL_USD);
  const qualifies = metrics.netSpreadBps >= thresholdBps;

  return (
    <section
      id="alerts"
      ref={ref}
      className="alerts-section"
      aria-labelledby="alerts-heading"
    >
      <div className="container">
        <div className={`alerts-header reveal ${isVisible ? 'is-visible' : ''}`}>
          <div style={{ maxWidth: '680px' }}>
            <span className="editorial-kicker">07 · Alerts &amp; Watchlists</span>
            <h2 id="alerts-heading" className="editorial-heading">
              Save a route. Set a threshold. Preview the alert.
            </h2>
            <p className="editorial-lead">
              A single conceptual workflow shows how a saved opportunity could
              lead to a Telegram alert when its estimated net spread clears your
              chosen threshold.
            </p>
          </div>
          <span className="workflow-concept-label">Conceptual preview · sample values</span>
        </div>

        <div className={`alert-workflow reveal ${isVisible ? 'is-visible' : ''}`}>
          <article className="workflow-step">
            <div className="workflow-step-heading">
              <span className="workflow-step-number">01</span>
              <div>
                <span className="workflow-step-kicker">Watchlist</span>
                <h3>Save an opportunity</h3>
              </div>
            </div>

            <div className="saved-route-card">
              <div className="saved-route-top">
                <strong>{opportunity.pair}</strong>
                <span>Illustrative sample</span>
              </div>
              <p>
                {opportunity.buyVenue} <span aria-hidden="true">→</span>{' '}
                {opportunity.sellVenue}
              </p>
              <div className="saved-route-metrics">
                <span>
                  Est. net <strong>{formatBps(metrics.netSpreadBps, true)}</strong>
                </span>
                <span>
                  At {formatUsd(SAMPLE_NOTIONAL_USD)}{' '}
                  <strong>{formatUsd(metrics.netProfitUsd, true)}</strong>
                </span>
              </div>
              <button
                type="button"
                className="save-opportunity-btn"
                aria-pressed={isSaved}
                onClick={() => setIsSaved((saved) => !saved)}
              >
                {isSaved ? 'Saved to preview watchlist' : 'Save opportunity'}
              </button>
            </div>

            <label className="threshold-control" htmlFor="alert-threshold">
              <span>Alert above estimated net spread</span>
              <output htmlFor="alert-threshold" className="threshold-value">
                +{thresholdBps} bps
              </output>
              <input
                id="alert-threshold"
                type="range"
                min="0"
                max="100"
                step="5"
                value={thresholdBps}
                onChange={(event) => setThresholdBps(Number(event.target.value))}
              />
            </label>
          </article>

          <div className="workflow-connector" aria-hidden="true">
            <span>THRESHOLD CHECK</span>
            <span className="workflow-connector-line" />
          </div>

          <article className="workflow-step workflow-step--alert" aria-live="polite">
            <div className="workflow-step-heading">
              <span className="workflow-step-number">02</span>
              <div>
                <span className="workflow-step-kicker">Telegram</span>
                <h3>Alert preview</h3>
              </div>
            </div>

            {isSaved && qualifies ? (
              <div className="telegram-preview-card">
                <span className="telegram-preview-status">WOULD QUALIFY · SAMPLE ONLY</span>
                <strong>{opportunity.pair}</strong>
                <span>
                  {opportunity.buyVenue} → {opportunity.sellVenue}
                </span>
                <span className="telegram-preview-net">
                  Est. net {formatBps(metrics.netSpreadBps, true)} ·{' '}
                  {formatUsd(metrics.netProfitUsd, true)} on{' '}
                  {formatUsd(SAMPLE_NOTIONAL_USD)}
                </span>
              </div>
            ) : (
              <div className="telegram-empty-state">
                <span>{isSaved ? 'BELOW SAMPLE THRESHOLD' : 'NO SAMPLE ROUTE SAVED'}</span>
                <p>
                  {isSaved
                    ? 'Raise or lower the threshold to preview how this sample route would be evaluated.'
                    : 'Save the sample opportunity to see how a Telegram alert could look.'}
                </p>
              </div>
            )}
          </article>
        </div>

        <p className="alert-preview-disclaimer">
          Conceptual UI only. Watchlist changes stay in this browser session; no
          Telegram connection, alert transmission, live market data, or trading
          is active.
        </p>
      </div>
    </section>
  );
}
