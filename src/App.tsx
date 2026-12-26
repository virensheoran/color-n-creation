import { useEffect, useState } from 'react';
import { Capabilities } from './components/Capabilities';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { FluteGuide } from './components/FluteGuide';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Industries } from './components/Industries';
import { MobileActionBar } from './components/MobileActionBar';
import { MobileMenu } from './components/MobileMenu';
import { PrintedBoxes } from './components/PrintedBoxes';
import { TickerTape } from './components/TickerTape';
import { initAnalytics } from './lib/analytics';
import { initSmoothScroll, refreshScrollTriggers } from './lib/motion';

const PLACEHOLDER_SECTIONS = [
  { id: 'process', label: 'How it works' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const cleanupScroll = initSmoothScroll();
    initAnalytics();
    refreshScrollTriggers();

    const onLoad = () => refreshScrollTriggers();
    window.addEventListener('load', onLoad);
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => refreshScrollTriggers())
        .catch(() => {
          /* font loading API unavailable */
        });
    }

    const desktop = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener?.('change', onBreakpoint);

    return () => {
      window.removeEventListener('load', onLoad);
      desktop.removeEventListener?.('change', onBreakpoint);
      cleanupScroll();
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <TickerTape />
        <PrintedBoxes />
        <Capabilities />
        <FluteGuide />
        <Industries />
        {PLACEHOLDER_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="placeholder-section"
            aria-label={section.label}
          >
            <h2>{section.label}</h2>
          </section>
        ))}
      </main>
      <Footer />
      <MobileActionBar hidden={menuOpen} />
      <FloatingWhatsApp hidden={menuOpen} />
    </>
  );
}
