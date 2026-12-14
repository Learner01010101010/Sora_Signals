import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-wordmark">
            Sora<span className="brand-wordmark-accent">Signals</span>
          </span>
          <p className="footer-note">
            Static UI prototype · Fictional demo quotes only · No live market feeds or
            trade execution.
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <a className="footer-link" href="#overview">
            Overview
          </a>
          <a className="footer-link" href="#dashboard-preview">
            Spread Preview
          </a>
          <a className="footer-link" href="#methodology">
            Fee Engine
          </a>
        </nav>
      </div>
    </footer>
  );
}
