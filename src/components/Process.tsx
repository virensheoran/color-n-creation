import { useLayoutEffect, useRef } from 'react';
import { PROCESS } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { PROCESS_ICONS } from './icons';
import { SplitWords } from './SplitWords';

const STEP_ICONS = [PROCESS_ICONS.chat, PROCESS_ICONS.quote, PROCESS_ICONS.print, PROCESS_ICONS.truck] as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * One continuous corrugated line across a 1200 × 120 box. Each half-wave is a
 * cubic Bézier that peaks at ±amplitude, so the curve starts and ends centred.
 */
function buildCorrugatedWave(width = 1200, height = 120, waves = 10): string {
  const cy = height / 2;
  const amp = height * 0.22;
  const half = width / (waves * 2);
  let d = `M0 ${cy}`;
  for (let i = 0; i < waves * 2; i += 1) {
    const x0 = i * half;
    const x1 = x0 + half;
    const dir = i % 2 === 0 ? -1 : 1;
    const yc = cy + dir * amp * 1.3333;
    d += ` C${r2(x0 + half * 0.36)} ${r2(yc)} ${r2(x0 + half * 0.64)} ${r2(yc)} ${r2(x1)} ${cy}`;
  }
  return d;
}

const WAVE_PATH = buildCorrugatedWave();

export function Process() {
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const journey = el.querySelector('.process-journey');
        const wave = el.querySelector('[data-process-wave]');
        const nodes = el.querySelectorAll('[data-process-node]');
        const steps = el.querySelectorAll('[data-process-step]');

        if (wave && journey) {
          gsap.set(wave, { strokeDashoffset: 1 });
          gsap.to(wave, {
            strokeDashoffset: 0,
            duration: 1.7,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: journey, start: 'top 72%', once: true },
          });
        }

        if (nodes.length && journey) {
          gsap.from(nodes, {
            opacity: 0,
            scale: 0.4,
            duration: 0.55,
            ease: 'back.out(2)',
            stagger: 0.28,
            scrollTrigger: { trigger: journey, start: 'top 72%', once: true },
          });
        }

        if (steps.length) {
          gsap.from(steps, {
            opacity: 0,
            y: 26,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.1,
            scrollTrigger: { trigger: el.querySelector('.process-steps'), start: 'top 82%', once: true },
          });
        }
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={rootRef}
      className="process-section grain"
      aria-labelledby="process-title"
      data-section="process"
    >
      <div className="shell">
        <div className="process-head">
          <p className="process-rail">
            <span className="section-num">{PROCESS.index}</span>
            <span className="kicker process-kicker">{PROCESS.kicker}</span>
            <span className="process-rail-line" aria-hidden="true" />
          </p>

          <div className="process-head-row">
            <SplitWords
              as="h2"
              id="process-title"
              className="display section-title process-title"
              parts={PROCESS.titleParts}
              mode="scroll"
            />
            <p className="process-lead">{PROCESS.lead}</p>
          </div>
        </div>

        <div className="process-journey">
          <div className="process-track" data-process-track aria-hidden="true">
            <svg
              className="process-wave"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              focusable="false"
            >
              <line className="process-guide-line" x1="0" y1="60" x2="1200" y2="60" vectorEffect="non-scaling-stroke" />
              <path
                className="process-wave-line"
                data-process-wave
                d={WAVE_PATH}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="process-nodes">
              {PROCESS.steps.map((step, index) => {
                const Icon = STEP_ICONS[index];
                return (
                  <span
                    key={step.step}
                    className={`process-node${index % 2 === 0 ? ' process-node--up' : ' process-node--down'}`}
                    data-process-node
                    style={{ left: `${((index + 0.5) / PROCESS.steps.length) * 100}%` }}
                  >
                    <Icon />
                  </span>
                );
              })}
            </div>
          </div>

          <ol className="process-steps" role="list">
            {PROCESS.steps.map((step) => (
              <li key={step.step} className="process-step" data-process-step>
                <div className="process-step-top">
                  <span className="process-step-label">Step {step.step}</span>
                  <span className="process-step-verb">{step.verb}</span>
                </div>
                <h3 className="display process-step-title">{step.title}</h3>
                <p className="process-step-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="process-actions">
          <CTAButton
            kind="whatsapp"
            placement="process"
            context="general"
            label={PROCESS.cta}
            variant="primary"
            size="lg"
            className="process-cta"
          />
        </div>
      </div>
    </section>
  );
}
