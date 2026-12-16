import { useState } from 'react';
import { AlertsWatchlistsSection } from './components/AlertsWatchlistsSection';
import { CommunityBlogSection } from './components/CommunityBlogSection';
import { DashboardPreview } from './components/DashboardPreview';
import { ExchangesNetworksSection } from './components/ExchangesNetworksSection';
import { FaqSection } from './components/FaqSection';
import { FeatureShowcase } from './components/FeatureShowcase';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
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

export function App() {
  const { theme, toggleTheme } = useTheme();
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
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetCalculator = () => {
    setCalculatorInput(DEFAULT_CALCULATOR_INPUT);
    setCalculatorRouteLabel('ETH / USDC · HeliosEX → PulseSwap v3 (DEMO)');
  };

  return (
    <div className="page-shell">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <DashboardPreview />
        <OpportunityScanner onLoadIntoCalculator={handleLoadIntoCalculator} />
        <ProfitabilityCalculator
          value={calculatorInput}
          routeLabel={calculatorRouteLabel}
          onChange={setCalculatorInput}
          onReset={handleResetCalculator}
        />
        <WorkflowSection />
        <FeatureShowcase />
        <SpreadAnalyticsSection />
        <ExchangesNetworksSection />
        <AlertsWatchlistsSection />
        <SoraPilotSection />
        <CommunityBlogSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
