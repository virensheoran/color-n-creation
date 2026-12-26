import { useLayoutEffect, useRef } from 'react';
import { INDUSTRIES } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { INDUSTRY_ICONS, IconArrowRight } from './icons';
import { SplitWords } from './SplitWords';

export function Industries() {
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = el.querySelectorAll('[data-ind-row]');
        if (rows.length) {
          gsap.from(rows, {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: { trigger: el.querySelector('.ind-list'), start: 'top 80%', once: true },
          });
        }
        const lead = el.querySelector('.ind-lead');
        if (lead) {
          gsap.from(lead, {
            opacity: 0,
            y: 18,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: lead, start: 'top 88%', once: true },
          });
        }
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="industries"
      ref={rootRef}
      className="industries-section grain"
      aria-labelledby="industries-title"
      data-section="industries"
    >
      <div className="ind-ghost" aria-hidden="true">
        04
      </div>

      <div className="shell">
        <div className="ind-head">
          <p className="ind-rail">
            <span className="section-num section-num--light">{INDUSTRIES.index}</span>
            <span className="kicker ind-kicker">{INDUSTRIES.kicker}</span>
            <span className="ind-rail-line" aria-hidden="true" />
          </p>

          <div className="ind-head-row">
            <SplitWords
              as="h2"
              id="industries-title"
              className="display section-title ind-title"
              parts={INDUSTRIES.titleParts}
              mode="scroll"
            />
            <p className="ind-lead">{INDUSTRIES.lead}</p>
          </div>
        </div>

        <ul className="ind-list" aria-label="Industries we serve">
          {INDUSTRIES.items.map((item, index) => {
            const Icon = INDUSTRY_ICONS[item.icon];
            return (
              <li key={item.name} className="industry-row" data-ind-row>
                <span className="industry-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="industry-icon" aria-hidden="true">
                  <Icon />
                </span>
                <div className="industry-main">
                  <h3 className="display industry-name">{item.name}</h3>
                  <p className="industry-body">{item.body}</p>
                </div>
                <span className="industry-arrow" aria-hidden="true">
                  <IconArrowRight />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
