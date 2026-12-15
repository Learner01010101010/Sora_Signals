import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-wordmark">
            Sora<span className="brand-wordmark-accent">Signals</span>
          </span>
          <span className="demo-stamp">
            <span className="demo-stamp-dot" aria-hidden="true" />
            DEMO DATA
          </span>
          <p className="footer-note">
            Fictional quotes &amp; simulated fee model only · No live exchange
            connections or order execution.
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <a className="footer-link" href="#overview">
            Overview
          </a>
          <a className="footer-link" href="#dashboard-preview">
            Spread Preview
          </a>
          <a className="footer-link" href="#scanner">
            Scanner
          </a>
          <a className="footer-link" href="#calculator">
            Calculator
          </a>
          <a className="footer-link" href="#workflow">
            Workflow
          </a>
          <a className="footer-link" href="#features">
            Capabilities
          </a>
        </nav>
      </div>
    </footer>
  );
}
