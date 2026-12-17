import { useEffect, useState } from 'react';
import { AlertsWatchlistsSection } from './components/AlertsWatchlistsSection';
import { CommunityBlogSection } from './components/CommunityBlogSection';
import { DashboardPreview } from './components/DashboardPreview';
import { DexMarketData } from './components/DexMarketData';
import { FaqSection } from './components/FaqSection';
import { FeatureShowcase } from './components/FeatureShowcase';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LiveArbitrageEngine } from './components/LiveArbitrageEngine';
import { LiveMarketData } from './components/LiveMarketData';
import { Navbar } from './components/Navbar';
import { OpportunityScanner } from './components/OpportunityScanner';
import { ProfitabilityCalculator } from './components/ProfitabilityCalculator';
import { SoraPilotSection } from './components/SoraPilotSection';
import { SpreadAnalyticsSection } from './components/SpreadAnalyticsSection';
import { WorkflowSection } from './components/WorkflowSection';
import { DEFAULT_CALCULATOR_INPUT } from './data/demoArbitrageData';
import { useTheme } from './hooks/useTheme';
import type {
  CalculatorInput,
  DemoOpportunity,
  TradeSizeUsd,
} from './types/arbitrage';
import type { SavedRoute } from './types/watchlist';
import type { LiveArbitragePayload } from './types/arbitrageLive';
import { getApiUrl } from './utils/api';

const WATCHLIST_STORAGE_KEY = 'sorasignals.savedRoutes';

function loadSavedRoutes(): SavedRoute[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(loadSavedRoutes);
  const [liveArbitrage, setLiveArbitrage] = useState<
    Partial<Record<5000 | 25000 | 100000, LiveArbitragePayload>>
  >({});
  const [liveArbitrageError, setLiveArbitrageError] = useState<string | null>(null);
  const [liveArbitrageLoading, setLiveArbitrageLoading] = useState(true);
  const [calculatorInput, setCalculatorInput] = useState<CalculatorInput>(
    DEFAULT_CALCULATOR_INPUT,
  );
  const [calculatorRouteLabel, setCalculatorRouteLabel] = useState(
    'ETH / USDC · HeliosEX → PulseSwap v3 (DEMO)',
  );

  const handleLoadIntoCalculator = (
    opp: DemoOpportunity,
    notionalUsd: TradeSizeUsd,
  ) => {
    setCalculatorInput({
      investmentUsd: notionalUsd,
      buyPrice: opp.buyPrice,
      sellPrice: opp.sellPrice,
      buyFeeBps: opp.buyFeeBps,
      sellFeeBps: opp.sellFeeBps,
      gasUsd: opp.gasUsd,
      slippageBps: opp.slippageBps,
    });
    setCalculatorRouteLabel(
      `${opp.pair} · ${opp.buyVenue} → ${opp.sellVenue} (DEMO)`,
    );
    document.getElementById('calculator')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  const handleResetCalculator = () => {
    setCalculatorInput(DEFAULT_CALCULATOR_INPUT);
    setCalculatorRouteLabel('ETH / USDC · HeliosEX → PulseSwap v3 (DEMO)');
  };

  useEffect(() => {
    localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(savedRoutes));
  }, [savedRoutes]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const load = async () => {
      setLiveArbitrageLoading(true);
      setLiveArbitrageError(null);
      const entries = await Promise.all(
        ([5000, 25000, 100000] as const).map(async (notional) => {
          try {
            const response = await fetch(
              getApiUrl(`/api/arbitrage/cex-dex?pair=ETH%2FUSDC&notionalUsd=${notional}`),
              { signal: controller.signal },
            );
            const payload: unknown = await response.json().catch(() => null);
            if (!response.ok) throw new Error(
              typeof payload === 'object' && payload !== null &&
              typeof (payload as { error?: unknown }).error === 'string'
                ? (payload as { error: string }).error
                : 'Live arbitrage data unavailable.',
            );
            return [notional, payload as LiveArbitragePayload] as const;
          } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return null;
            return [notional, null] as const;
          }
        }),
      );
      if (!active) return;
      const next: Partial<Record<5000 | 25000 | 100000, LiveArbitragePayload>> = {};
      let failed = 0;
      entries.forEach((entry) => {
        if (!entry) return;
        if (entry[1]) next[entry[0]] = entry[1];
        else failed += 1;
      });
      setLiveArbitrage(next);
      if (failed === 3) setLiveArbitrageError('Live arbitrage data unavailable.');
      setLiveArbitrageLoading(false);
    };
    const timer = window.setTimeout(() => void load(), 0);
    const interval = window.setInterval(() => void load(), 30000);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.clearInterval(interval);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const saveLive = (event: Event) => {
      const detail = (event as CustomEvent<{
        direction: 'CEX_TO_DEX' | 'DEX_TO_CEX';
        pair: string;
        notionalUsd: number;
        buyVenue: string;
        sellVenue: string;
      }>).detail;
      if (!detail) return;
      setSavedRoutes((current) => {
        const opportunityId = `live-${detail.direction}-${detail.pair.replace('/', '-')}`;
        if (current.some((route) => route.opportunityId === opportunityId)) return current;
        return [...current, {
          id: `${opportunityId}-${Date.now()}`,
          opportunityId,
          pair: detail.pair,
          buyVenue: detail.buyVenue,
          sellVenue: detail.sellVenue,
          notionalUsd: detail.notionalUsd,
          thresholdBps: 35,
          paused: false,
          savedAt: new Date().toISOString(),
          liveDirection: detail.direction,
          source: 'live',
        }];
      });
    };
    window.addEventListener('sorasignals-save-live-route', saveLive);
    return () => window.removeEventListener('sorasignals-save-live-route', saveLive);
  }, []);

  const handleSaveOpportunity = (
    opp: DemoOpportunity,
    notionalUsd: TradeSizeUsd,
  ) => {
    setSavedRoutes((current) => {
      if (current.some((route) => route.opportunityId === opp.id)) return current;
      return [
        ...current,
        {
          id: `${opp.id}-${Date.now()}`,
          opportunityId: opp.id,
          pair: opp.pair,
          buyVenue: opp.buyVenue,
          sellVenue: opp.sellVenue,
          notionalUsd,
          thresholdBps: 35,
          paused: false,
          savedAt: new Date().toISOString(),
          source: 'illustrative',
        },
      ];
    });
  };

  return (
    <div className="page-shell">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <DashboardPreview />
        <LiveMarketData />
        <DexMarketData />
        <LiveArbitrageEngine
          payloads={liveArbitrage}
          error={liveArbitrageError}
          loading={liveArbitrageLoading}
        />
        <OpportunityScanner
          onLoadIntoCalculator={handleLoadIntoCalculator}
          onSaveOpportunity={handleSaveOpportunity}
          savedOpportunityIds={savedRoutes.map((route) => route.opportunityId)}
        />
        <ProfitabilityCalculator
          value={calculatorInput}
          routeLabel={calculatorRouteLabel}
          onChange={setCalculatorInput}
          onReset={handleResetCalculator}
        />
        <WorkflowSection />
        <FeatureShowcase />
        <SpreadAnalyticsSection />
        <AlertsWatchlistsSection
          routes={savedRoutes}
          onRoutesChange={setSavedRoutes}
          livePayloads={liveArbitrage}
          liveUnavailable={Boolean(liveArbitrageError)}
        />
        <SoraPilotSection />
        <CommunityBlogSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
