import { useLayoutEffect, useRef } from 'react';
import { HERO, TRUST_POINTS } from '../data/content';
import { withBase } from '../lib/asset';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { BoxScene } from './BoxScene';
import { IconArrowDown, IconCheck } from './icons';
import { SplitWords } from './SplitWords';

/** One full sine cycle per step, used as a faint corrugated rule along the hero floor. */
function fluteWavePath(cycles = 12, width = 1440, height = 120): string {
  const step = width / cycles;
  let d = `M 0 ${height / 2}`;
  for (let i = 0; i < cycles; i += 1) {
    const x = i * step;
    d += ` Q ${x + step / 4} 6 ${x + step / 2} ${height / 2} T ${x + step} ${height / 2}`;
  }
  return d;
}

const HERO_WAVE = fluteWavePath();

export function Hero() {
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const frame = rootRef.current?.querySelector<HTMLElement>('.hero-media-frame');
    if (!frame) return;

    const media = gsap.matchMedia();
    media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set(frame, { transformPerspective: 1100 });
      const rotateX = gsap.quickTo(frame, 'rotationX', { duration: 0.65, ease: 'power3.out' });
      const rotateY = gsap.quickTo(frame, 'rotationY', { duration: 0.65, ease: 'power3.out' });
      const move = (event: PointerEvent) => {
        const bounds = frame.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
        const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));
        rotateX(-y * 3);
        rotateY(x * 4);
      };
      const reset = () => {
        rotateX(0);
        rotateY(0);
      };
      frame.addEventListener('pointermove', move);
      frame.addEventListener('pointerleave', reset);
      frame.addEventListener('pointercancel', reset);
      return () => {
        frame.removeEventListener('pointermove', move);
        frame.removeEventListener('pointerleave', reset);
        frame.removeEventListener('pointercancel', reset);
        rotateX.tween.kill();
        rotateY.tween.kill();
        gsap.set(frame, { clearProps: 'transform' });
      };
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // One short opening: the headline arrives via SplitWords, everything else follows it.
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo(
          '[data-hero-media-wrap]',
          { opacity: 0, y: 36, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 1.1, clearProps: 'transform' },
          0.1,
        )
          .fromTo(
            '[data-hero-reveal]',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.75, stagger: 0.09, clearProps: 'transform' },
            0.35,
          )
          .fromTo(
            '[data-hero-tag]',
            { opacity: 0, y: -16, rotate: 16 },
            { opacity: 1, y: 0, rotate: 5, duration: 0.7, clearProps: 'transform' },
            0.6,
          )
          .fromTo(
            '[data-hero-seal]',
            { opacity: 0, scale: 0.55 },
            { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)', clearProps: 'transform' },
            0.7,
          );
      });
      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="top" className="hero grain" aria-labelledby="hero-title" ref={rootRef}>
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-glow hero-glow--warm" />
        <span className="hero-glow hero-glow--blue" />
        <span className="hero-grid" />
        <span className="hero-ring" />
        <svg className="hero-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
          <path d={HERO_WAVE} />
        </svg>
      </div>

      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="kicker hero-kicker" data-hero-reveal>
            {HERO.kicker}
          </p>

          <SplitWords
            as="h1"
            id="hero-title"
            className="display hero-title"
            parts={HERO.headlineParts}
            mode="intro"
            delay={0.1}
            stagger={0.045}
          />

          <p className="hero-lead" data-hero-reveal>
            {HERO.lead}
          </p>

          <div className="hero-ctas" data-hero-reveal>
            <CTAButton
              kind="whatsapp"
              placement="hero"
              context="printed"
              label={HERO.cta.whatsapp}
              variant="primary"
              size="lg"
            />
            <CTAButton
              kind="call"
              placement="hero"
              label={HERO.cta.call}
              variant="outline"
              size="lg"
            />
          </div>

          <ul className="hero-trust" aria-label="Company facts" data-hero-reveal>
            {TRUST_POINTS.map((point) => (
              <li key={point}>
                <IconCheck aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-media" data-hero-media-wrap>
          <div className="hero-media-frame">
            <span className="hero-regmark hero-regmark--tl" aria-hidden="true" />
            <span className="hero-regmark hero-regmark--br" aria-hidden="true" />

            <div className="hero-media-stage" data-hero-media>
              <BoxScene
                posterSrc={HERO.poster.src}
                posterAlt={HERO.poster.alt}
                posterWidth={HERO.poster.width}
                posterHeight={HERO.poster.height}
              />
              <span className="hero-media-caption" aria-hidden="true">
                Fig. 01 — Printed corrugated box
              </span>
            </div>

            <div className="hero-hangtag" data-hero-tag aria-hidden="true">
              <span className="hero-hangtag-hole" />
              <span className="hero-hangtag-text">{HERO.hangTag}</span>
            </div>

            <div className="hero-seal" data-hero-seal>
              <svg
                className="hero-seal-svg"
                viewBox="0 0 160 160"
                role="img"
                aria-label={HERO.sealLabel}
              >
                <defs>
                  <path
                    id="hero-seal-path"
                    d="M 80,80 m -57,0 a 57,57 0 1,1 114,0 a 57,57 0 1,1 -114,0"
                  />
                </defs>
                <circle cx="80" cy="80" r="78" className="hero-seal-disc" />
                <text className="hero-seal-text">
                  <textPath href="#hero-seal-path" startOffset="0">
                    {HERO.sealText}
                  </textPath>
                </text>
                <circle cx="80" cy="80" r="36" className="hero-seal-core" />
              </svg>
              <img
                className="hero-seal-logo"
                src={withBase('/logo/logo-mark.png')}
                alt=""
                width="52"
                height="52"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="shell hero-foot" aria-hidden="true">
        <div className="hero-cue">
          <span className="hero-cue-track" />
          <span>{HERO.scrollCue}</span>
          <IconArrowDown className="hero-cue-arrow" />
        </div>
        <span className="hero-foot-meta">Bahadurgarh · Haryana · Since 2019</span>
        <span className="hero-foot-meta hero-foot-meta--right">A · B · E Flute · Delhi NCR</span>
      </div>
    </section>
  );
}
