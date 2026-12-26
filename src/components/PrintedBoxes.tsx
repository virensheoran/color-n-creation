import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { PRINTED } from '../data/content';
import { withBase } from '../lib/asset';
import { gsap, prefersReducedMotion, scrollToSection } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { FEATURE_ICONS, IconArrowDown } from './icons';
import { Parallax } from './Parallax';
import { SplitWords } from './SplitWords';

/** Deterministic flute/barcode bar heights for the job ticket footer. */
const BAR_HEIGHTS = [14, 24, 10, 18, 28, 12, 20, 16, 26, 11, 22, 15, 27, 13, 19, 23, 12, 25, 17, 21, 14, 20];

function RegMark({ className }: { className: string }) {
  return (
    <svg className={`printed-regmark ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M12 0v24M0 12h24" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export function PrintedBoxes() {
  const root = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-printed-main] .printed-main-frame',
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.15,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: el, start: 'top 74%', once: true },
          },
        );

        gsap.fromTo(
          '[data-closeup]',
          { opacity: 0, y: 38, rotation: 2, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            rotation: -3,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            delay: 0.28,
            scrollTrigger: { trigger: el, start: 'top 74%', once: true },
          },
        );

        gsap.fromTo(
          '[data-ticket]',
          { opacity: 0, y: 64, rotation: -7 },
          {
            opacity: 1,
            y: 0,
            rotation: -2,
            duration: 0.95,
            ease: 'power3.out',
            delay: 0.44,
            scrollTrigger: { trigger: el, start: 'top 74%', once: true },
          },
        );

        gsap.from('[data-printed-copy] [data-feature]', {
          opacity: 0,
          y: 26,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-printed-features]', start: 'top 86%', once: true },
        });
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  const handleGuide = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(PRINTED.secondaryCta.href);
  };

  return (
    <section
      id="products"
      ref={root}
      className="printed-section grain"
      aria-labelledby="printed-title"
      data-section="printed"
    >
      <span className="printed-ghost-index" aria-hidden="true">
        01
      </span>

      <div className="shell printed-grid">
        <div className="printed-copy" data-printed-copy>
          <p className="printed-rail" data-feature>
            <span className="section-num" aria-hidden="true">
              {PRINTED.index}
            </span>
            <span className="kicker printed-kicker">{PRINTED.kicker}</span>
            <span className="printed-rail-line" aria-hidden="true" />
          </p>

          <SplitWords
            as="h2"
            id="printed-title"
            className="display section-title printed-title"
            parts={PRINTED.headlineParts}
            mode="scroll"
          />

          <p className="printed-lead" data-feature>
            {PRINTED.lead}
          </p>

          <ul className="printed-features" aria-label="What we print and finish" data-printed-features>
            {PRINTED.features.map((feature) => {
              const Icon = FEATURE_ICONS[feature.icon];
              return (
                <li className="printed-feature" key={feature.title} data-feature>
                  <span className="printed-feature-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <div className="printed-feature-text">
                    <h3 className="printed-feature-title">{feature.title}</h3>
                    <p className="printed-feature-body">{feature.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="printed-actions" data-feature>
            <CTAButton
              kind="whatsapp"
              placement="printed"
              context="printed"
              label={PRINTED.cta}
              variant="primary"
              size="lg"
            />
            <a className="printed-guide" href={PRINTED.secondaryCta.href} onClick={handleGuide}>
              <span className="printed-guide-text">{PRINTED.secondaryCta.label}</span>
              <span className="printed-guide-icon" aria-hidden="true">
                <IconArrowDown />
              </span>
            </a>
          </div>
        </div>

        <div className="printed-visual">
          <span className="printed-side-label" aria-hidden="true">
            Printed &amp; laminated · Bahadurgarh
          </span>

          <figure className="printed-main" data-printed-main>
            <div className="printed-main-frame">
              <Parallax strength={5} className="printed-main-parallax">
                <img
                  src={PRINTED.media.main.src}
                  alt={PRINTED.media.main.alt}
                  width={PRINTED.media.main.width}
                  height={PRINTED.media.main.height}
                  loading="lazy"
                  decoding="async"
                />
              </Parallax>
              <RegMark className="printed-regmark--tl" />
              <RegMark className="printed-regmark--tr" />
              <RegMark className="printed-regmark--br" />
              <figcaption className="printed-main-caption">
                <span className="printed-main-caption-num">Fig. 01</span>
                <span className="printed-main-caption-text">Printed &amp; laminated box</span>
              </figcaption>
            </div>
          </figure>

          <figure className="printed-closeup" data-closeup>
            <div className="printed-closeup-frame">
              <Parallax strength={4} className="printed-closeup-parallax">
                <img
                  src={PRINTED.media.closeup.src}
                  alt={PRINTED.media.closeup.alt}
                  width={PRINTED.media.closeup.width}
                  height={PRINTED.media.closeup.height}
                  loading="lazy"
                  decoding="async"
                />
              </Parallax>
            </div>
            <figcaption className="printed-closeup-caption">
              <span className="printed-closeup-dot" aria-hidden="true" />
              {PRINTED.media.closeupCaption}
            </figcaption>
          </figure>

          <div className="printed-note" aria-hidden="true">
            <span className="printed-note-mark" />
            <span className="printed-note-title">Printed &amp; laminated corrugated boxes</span>
            <span className="printed-note-spec">A · B · E flute</span>
            <span className="printed-note-spec">Made to order · Delhi NCR</span>
          </div>

          <aside className="job-ticket" aria-label="Sample job ticket" data-ticket>
            <span className="job-ticket-strip" aria-hidden="true" />
            <div className="job-ticket-head">
              <div className="job-ticket-brand">
                <span className="job-ticket-mark" aria-hidden="true">
                  <img src={withBase('/logo/logo-mark.png')} alt="" width={512} height={512} loading="lazy" />
                </span>
                <span className="job-ticket-brandtext">
                  <strong>{PRINTED.ticketHeading}</strong>
                  <span>{PRINTED.ticketSubheading}</span>
                </span>
              </div>
              <span className="job-ticket-sample" aria-hidden="true">
                Sample
              </span>
            </div>

            <dl className="job-ticket-rows">
              {PRINTED.ticket.map((row) => (
                <div className="job-ticket-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="job-ticket-foot">
              <span className="job-ticket-bars" aria-hidden="true">
                {BAR_HEIGHTS.map((height, index) => (
                  <i key={index} style={{ height: `${height}px` }} />
                ))}
              </span>
              <span className="job-ticket-stamp">{PRINTED.ticketStamp}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
