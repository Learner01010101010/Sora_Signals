import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span className="brand-wordmark">
                Sora<span className="brand-wordmark-accent">Signals</span>
              </span>
            </div>
            <p className="footer-summary">
              Non-custodial cross-venue crypto arbitrage intelligence across
              CEXs and DEXs. See gross spreads, full fee friction, liquidity
              depth, and estimated net profit.
            </p>
          </div>

          <nav aria-label="Product sections">
            <h3 className="footer-col-title">Platform</h3>
            <ul className="footer-col-list">
              <li>
                <a className="footer-link" href="#overview">
                  Overview
                </a>
              </li>
              <li>
                <a className="footer-link" href="#dashboard-preview">
                  Spread Preview
                </a>
              </li>
              <li>
                <a className="footer-link" href="#scanner">
                  Opportunity Scanner
                </a>
              </li>
              <li>
                <a className="footer-link" href="#calculator">
                  Profitability Calculator
                </a>
              </li>
              <li>
                <a className="footer-link" href="#analytics">
                  Spread Analytics
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Architecture and tools">
            <h3 className="footer-col-title">Architecture</h3>
            <ul className="footer-col-list">
              <li>
                <a className="footer-link" href="#workflow">
                  Discover · Verify · Execute
                </a>
              </li>
              <li>
                <a className="footer-link" href="#features">
                  Capabilities
                </a>
              </li>
              <li>
                <a className="footer-link" href="#exchanges">
                  Exchanges &amp; Networks
                </a>
              </li>
              <li>
                <a className="footer-link" href="#alerts">
                  Alerts &amp; Watchlists
                </a>
              </li>
              <li>
                <a className="footer-link" href="#sorapilot">
                  SoraPilot Demo
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Resources">
            <h3 className="footer-col-title">Resources</h3>
            <ul className="footer-col-list">
              <li>
                <a className="footer-link" href="#community">
                  Community
                </a>
              </li>
              <li>
                <a className="footer-link" href="#blog">
                  Quant Blog Topics
                </a>
              </li>
              <li>
                <a className="footer-link" href="#faq">
                  FAQ
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>
            Illustrative sample data: displayed market quotes, spreads, and
            assistant responses are not live.
          </span>
        </div>
      </div>
    </footer>
  );
}
