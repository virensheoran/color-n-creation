import { Fragment, useLayoutEffect, useRef } from 'react';
import type { HeadlinePart } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';

export type SplitWordsProps = {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  parts: readonly HeadlinePart[];
  className?: string;
  wordClassName?: string;
  mode?: 'intro' | 'scroll';
  delay?: number;
  stagger?: number;
  start?: string;
  id?: string;
};

type Word = { text: string; className: string };

export function splitPartsIntoWords(parts: readonly HeadlinePart[]): Word[] {
  const words: Word[] = [];
  for (const part of parts) {
    for (const text of part.text.trim().split(/\s+/)) {
      if (text) words.push({ text, className: part.className ?? '' });
    }
  }
  return words;
}

export function accessibleText(parts: readonly HeadlinePart[]): string {
  return parts
    .map((p) => p.text)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Accessible split-text headline: the outer element carries the full text as its
 * aria-label, while each word sits in an overflow mask and is revealed by GSAP.
 * Without JS, or with reduced motion, every word is simply visible.
 */
export function SplitWords({
  as = 'h2',
  parts,
  className = '',
  wordClassName = '',
  mode = 'scroll',
  delay = 0,
  stagger = 0.055,
  start,
  id,
}: SplitWordsProps) {
  const words = splitPartsIntoWords(parts);
  const label = accessibleText(parts);
  const Tag = as as 'h1';
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
    if (!targets.length) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(targets, {
          yPercent: 115,
          duration: 0.9,
          ease: 'power4.out',
          stagger,
          delay,
          scrollTrigger:
            mode === 'scroll' ? { trigger: el, start: start ?? 'top 85%', once: true } : undefined,
        });
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, [mode, delay, stagger, start, label]);

  return (
    <Tag id={id} className={className} aria-label={label} ref={ref as never}>
      {words.map((word, i) => (
        <Fragment key={`${word.text}-${i}`}>
          {i > 0 ? ' ' : null}
          <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]" aria-hidden="true">
            <span
              data-word
              className={['inline-block will-change-transform', word.className, wordClassName].filter(Boolean).join(' ')}
            >
              {word.text}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
