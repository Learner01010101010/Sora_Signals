import { useEffect, useId, useRef, useState } from 'react';
import type { ThemeMode } from '../hooks/useTheme';
import { ArrowRightIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon } from './Icons';
import './Navbar.css';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Preview', href: '#dashboard-preview' },
  { label: 'Scanner', href: '#scanner' },
  { label: 'Calculator', href: '#calculator' },
  { label: 'Analytics', href: '#analytics' },
  { label: 'Coverage', href: '#exchanges' },
  { label: 'SoraPilot', href: '#sorapilot' },
  { label: 'FAQ', href: '#faq' },
];

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement | null>(null);
  const drawerId = useId();

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || !dialog.open) return;
    dialog.close();
    setDrawerOpen(false);
  };

  const themeActionLabel =
    theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand-link" href="#overview" aria-label="SoraSignals home">
          <span className="brand-wordmark">
            Sora<span className="brand-wordmark-accent">Signals</span>
          </span>
          <span className="brand-edition">Spread Desk</span>
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} className="nav-link" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={themeActionLabel}
            title={themeActionLabel}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            <span className="theme-toggle-label">
              {theme === 'light' ? 'Dark' : 'Ivory'}
            </span>
          </button>

          <a className="header-cta" href="#scanner">
            <span>Open Scanner</span>
            <ArrowRightIcon />
          </a>

          <button
            type="button"
            className="mobile-menu-trigger"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={openDrawer}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      <dialog
        ref={drawerRef}
        id={drawerId}
        className="mobile-drawer"
        aria-label="Mobile navigation"
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            closeDrawer();
          }
        }}
      >
        <div className="mobile-drawer-inner">
          <div>
            <div className="mobile-drawer-header">
              <span className="brand-wordmark">
                Sora<span className="brand-wordmark-accent">Signals</span>
              </span>
              <button
                type="button"
                className="mobile-drawer-close"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
                autoFocus
              >
                <CloseIcon />
              </button>
            </div>

            <nav aria-label="Mobile menu links" style={{ marginTop: '1rem' }}>
              <ul className="mobile-drawer-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      className="mobile-drawer-link"
                      href={item.href}
                      onClick={closeDrawer}
                    >
                      <span>{item.label}</span>
                      <ArrowRightIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mobile-drawer-footer">
            <button
              type="button"
              className="theme-toggle"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                paddingInline: '0.9rem',
              }}
              onClick={onToggleTheme}
              aria-label={themeActionLabel}
            >
              <span>{theme === 'light' ? 'Theme: Warm Ivory' : 'Theme: Editorial Dark'}</span>
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <a
              className="mobile-drawer-cta"
              href="#scanner"
              onClick={closeDrawer}
            >
              <span>Open Opportunity Scanner</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
