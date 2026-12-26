import { useEffect, useState } from 'react';

/**
 * Tracks whether the page has scrolled past a threshold (number or getter).
 * Uses a passive scroll/resize listener throttled with requestAnimationFrame.
 */
export function useScrolledPast(threshold: number | (() => number)): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    let raf = 0;
    const readThreshold = () => (typeof threshold === 'function' ? threshold() : threshold);

    const measure = () => {
      raf = 0;
      setPast(window.scrollY > readThreshold());
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [threshold]);

  return past;
}
