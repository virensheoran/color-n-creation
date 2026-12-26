import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

let lenis: Lenis | null = null;

const HEADER_OFFSET = 72;

/** True when the visitor has asked the OS to reduce motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Boots the single smooth-scroll engine (Lenis) on GSAP's ticker.
 * Returns a cleanup function. No-ops when reduced motion is requested.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {};

  try {
    history.scrollRestoration = 'manual';
  } catch {
    /* history restriction — non fatal */
  }

  const instance = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  });
  lenis = instance;

  const onScroll = () => ScrollTrigger.update();
  instance.on('scroll', onScroll);

  const raf = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;
    gsap.ticker.remove(raf);
    instance.off('scroll', onScroll);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

/** Freezes/resumes the smooth scroller (used while the mobile menu is open). */
export function setScrollLock(locked: boolean): void {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

/** Smoothly scrolls to an in-page anchor such as `#products` or `#top`. */
export function scrollToSection(hash: string): void {
  if (typeof document === 'undefined') return;
  const id = hash.replace(/^#/, '');
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;

  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(el, { offset: id === 'top' ? 0 : -HEADER_OFFSET, duration: 1.25 });
    return;
  }
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/** Re-measures ScrollTrigger positions after fonts/images settle. */
export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return;
  const run = () => {
    try {
      ScrollTrigger.refresh();
    } catch {
      /* layout not ready yet */
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(run));
}
