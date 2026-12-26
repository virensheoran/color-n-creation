import { useEffect, useState } from 'react';
import { About } from './components/About';
import { Capabilities } from './components/Capabilities';
import { Contact } from './components/Contact';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { FluteGuide } from './components/FluteGuide';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Industries } from './components/Industries';
import { MobileActionBar } from './components/MobileActionBar';
import { MobileMenu } from './components/MobileMenu';
import { PrintedBoxes } from './components/PrintedBoxes';
import { Process } from './components/Process';
import { TickerTape } from './components/TickerTape';
import { initAnalytics } from './lib/analytics';
import { initSmoothScroll, refreshScrollTriggers } from './lib/motion';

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
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
      <MobileActionBar hidden={menuOpen} />
      <FloatingWhatsApp hidden={menuOpen} />
    </>
  );
}
