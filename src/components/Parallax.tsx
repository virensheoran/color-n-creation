import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';

export type ParallaxProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
};

/**
 * Gentle scroll-scrubbed vertical drift. The child is expected to be scaled up
 * (>= 1.12) inside an overflow-hidden wrapper so edges never show.
 */
export function Parallax({ children, className = '', strength = 6 }: ParallaxProps) {
  const wrapper = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const wrap = wrapper.current;
    const el = inner.current;
    if (!wrap || !el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          el,
          { yPercent: -strength },
          {
            yPercent: strength,
            ease: 'none',
            scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
      return () => mm.revert();
    }, wrap);

    return () => ctx.revert();
  }, [strength]);

  return (
    <div ref={wrapper} className={`overflow-hidden ${className}`}>
      <div ref={inner} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
