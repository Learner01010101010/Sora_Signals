import { DashboardPreview } from './components/DashboardPreview';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { MethodologySection } from './components/MethodologySection';
import { Navbar } from './components/Navbar';
import { useTheme } from './hooks/useTheme';

export function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="page-shell">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <DashboardPreview />
        <MethodologySection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
