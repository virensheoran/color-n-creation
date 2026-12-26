import { useLayoutEffect, useRef } from 'react';
import { COMPANY } from '../data/company';
import { ABOUT } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { SplitWords } from './SplitWords';

export function About() {
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const quotes = el.querySelectorAll('[data-about-quote]');
        if (quotes.length) {
          gsap.from(quotes, {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: el.querySelector('.about-vm'), start: 'top 80%', once: true },
          });
        }

        el.querySelectorAll<HTMLElement>('[data-about-block]').forEach((block) => {
          gsap.from(block, {
            opacity: 0,
            y: 26,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: block, start: 'top 84%', once: true },
          });
        });

        const facts = el.querySelectorAll('[data-about-fact]');
        if (facts.length) {
          gsap.from(facts, {
            opacity: 0,
            y: 20,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: el.querySelector('.about-facts'), start: 'top 86%', once: true },
          });
        }

        const sealWrap = el.querySelector('[data-seal-wrap]');
        const seal = el.querySelector('.about-seal');
        if (sealWrap && seal) {
          gsap.from(seal, {
            opacity: 0,
            scale: 0.8,
            rotation: -18,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: sealWrap, start: 'top 88%', once: true },
          });
        }

        const rotor = el.querySelector('[data-seal-rotor]');
        if (rotor) {
          gsap.to(rotor, {
            rotation: 360,
            svgOrigin: '100 100',
            duration: 48,
            ease: 'none',
            repeat: -1,
          });
        }
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={rootRef}
      className="about-section grain"
      aria-labelledby="about-title"
      data-section="about"
    >
      <div className="shell">
        <div className="about-head">
          <p className="about-rail">
            <span className="section-num section-num--light">{ABOUT.index}</span>
            <span className="kicker about-kicker">{ABOUT.kicker}</span>
            <span className="about-rail-line" aria-hidden="true" />
          </p>

          <div className="about-head-grid">
            <SplitWords
              as="h2"
              id="about-title"
              className="display section-title about-title"
              parts={ABOUT.headlineParts}
              mode="scroll"
            />
            <p className="about-lead">{ABOUT.lead}</p>
          </div>
        </div>

        <div className="about-body">
          <div className="about-main">
            <div className="about-vm">
              <article className="about-quote about-quote--vision" data-about-quote>
                <span className="eyebrow about-quote-label">Vision</span>
                <blockquote className="about-quote-text">{ABOUT.vision}</blockquote>
              </article>
              <article className="about-quote about-quote--mission" data-about-quote>
                <span className="eyebrow about-quote-label">Mission</span>
                <blockquote className="about-quote-text">{ABOUT.mission}</blockquote>
              </article>
            </div>

            <div className="about-values" data-about-block>
              <p className="eyebrow about-subhead" id="about-values-heading">
                {ABOUT.valuesHeading}
              </p>
              <ul className="about-values-list" aria-labelledby="about-values-heading">
                {ABOUT.values.map((value) => (
                  <li key={value} className="about-value">
                    {value}
                  </li>
                ))}
              </ul>
            </div>

            <div className="about-partners" data-about-block>
              <p className="eyebrow about-subhead" id="about-partners-heading">
                {ABOUT.partnersHeading}
              </p>
              <ul className="about-partners-list" aria-labelledby="about-partners-heading">
                {COMPANY.partners.map((name) => (
                  <li key={name} className="about-partner">
                    <span className="display about-partner-name">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="about-proof" aria-label="Company facts">
            <div className="about-facts-block">
              <p className="eyebrow about-subhead about-subhead--proof">At a glance</p>
              <dl className="about-facts">
                {ABOUT.facts.map((fact) => (
                  <div key={fact.label} className="about-fact" data-about-fact>
                    <dt>{fact.label}</dt>
                    <dd className="display">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="about-seal-wrap" data-seal-wrap>
              <div className="about-seal" role="img" aria-label={ABOUT.sealLabel}>
                <svg viewBox="0 0 200 200" className="about-seal-svg" aria-hidden="true" focusable="false">
                  <defs>
                    <path
                      id="about-seal-path"
                      d="M 100,100 m 0,-76 a 76,76 0 1,1 0,152 a 76,76 0 1,1 0,-152"
                    />
                  </defs>
                  <circle cx="100" cy="100" r="96" className="about-seal-disc" />
                  <circle cx="100" cy="100" r="93" className="about-seal-ring" />
                  <circle cx="100" cy="100" r="49" className="about-seal-ring about-seal-ring--inner" />
                  <g className="about-seal-rotor" data-seal-rotor>
                    <text className="about-seal-text">
                      <textPath href="#about-seal-path">{ABOUT.sealText}</textPath>
                    </text>
                  </g>
                  <text x="100" y="94" textAnchor="middle" className="about-seal-gst">
                    GST
                  </text>
                  <text x="100" y="112" textAnchor="middle" className="about-seal-reg">
                    REGISTERED
                  </text>
                  <text x="100" y="128" textAnchor="middle" className="about-seal-pvt">
                    PVT. LTD.
                  </text>
                </svg>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
