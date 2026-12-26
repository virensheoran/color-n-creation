import { createElement, useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';

export type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

/**
 * Scroll-triggered fade-rise. Content is visible by default in CSS; GSAP only
 * hides and reveals it when motion is allowed.
 */
export function Reveal({ as = 'div', children, className = '', delay = 0, y = 28, once = true }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay,
            scrollTrigger: { trigger: el, start: 'top 88%', once },
          },
        );
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, [delay, y, once]);

  return createElement(as, { ref, className }, children);
}
