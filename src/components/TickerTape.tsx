import { useEffect, useRef, useState } from 'react';
import { TICKER_ITEMS } from '../data/content';

function TickerList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="ticker-list" aria-hidden={duplicate ? 'true' : undefined}>
      {TICKER_ITEMS.map((item) => (
        <li key={item} className="ticker-item">
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Full-bleed capability ribbon. The second copy is hidden from assistive tech so
 * screen readers hear the list once; the loop pauses off-screen and in hidden tabs.
 */
export function TickerTape() {
  const regionRef = useRef<HTMLElement | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;

    let offscreen = false;
    const sync = () => setPaused(offscreen || document.hidden);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          offscreen = entry ? !entry.isIntersecting : false;
          sync();
        },
        { rootMargin: '80px 0px' },
      );
      observer.observe(el);
    }

    const onVisibility = () => sync();
    document.addEventListener('visibilitychange', onVisibility);
    sync();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <section
      ref={regionRef}
      className="ticker"
      aria-label="What we make"
      data-paused={paused ? 'true' : 'false'}
    >
      <div className="ticker-viewport">
        <div className="ticker-rail">
          <TickerList />
          <TickerList duplicate />
        </div>
      </div>
    </section>
  );
}
