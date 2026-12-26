import { useLayoutEffect, useRef } from 'react';
import { CAPABILITIES } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { IconCheck } from './icons';
import { Parallax } from './Parallax';
import { SplitWords } from './SplitWords';

const ROWS = [
  {
    key: 'plain',
    data: CAPABILITIES.plain,
    plate: 'A',
    mediaTag: 'Plain · Corrugated',
  },
  {
    key: 'sheets',
    data: CAPABILITIES.sheets,
    plate: 'B',
    mediaTag: 'Sheets · A / B / E flute',
  },
] as const;

/** Keeps the heading text intact for assistive tech while accenting a phrase. */
function AccentTitle({ title, accent }: { title: string; accent?: string }) {
  if (!accent) return <>{title}</>;
  const start = title.indexOf(accent);
  if (start === -1) return <>{title}</>;
  return (
    <>
      {title.slice(0, start)}
      <span className="accent-kraft">{accent}</span>
      {title.slice(start + accent.length)}
    </>
  );
}

export function Capabilities() {
  const root = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        el.querySelectorAll<HTMLElement>('[data-cap-row]').forEach((row) => {
          const media = row.querySelector<HTMLElement>('[data-cap-media]');
          const items = row.querySelectorAll<HTMLElement>('[data-cap-item]');

          if (media) {
            gsap.from(media, {
              opacity: 0,
              y: 46,
              scale: 0.97,
              duration: 0.95,
              ease: 'power3.out',
              scrollTrigger: { trigger: row, start: 'top 78%', once: true },
            });
          }
          if (items.length) {
            gsap.from(items, {
              opacity: 0,
              y: 24,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: { trigger: row, start: 'top 76%', once: true },
            });
          }
        });
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="capabilities"
      ref={root}
      className="capabilities-section grain"
      aria-labelledby="capabilities-title"
      data-section="capabilities"
    >
      <div className="shell">
        <div className="cap-head">
          <p className="cap-rail">
            <span className="section-num section-num--light" aria-hidden="true">
              {CAPABILITIES.index}
            </span>
            <span className="kicker cap-kicker">{CAPABILITIES.kicker}</span>
            <span className="cap-rail-line" aria-hidden="true" />
          </p>

          <div className="cap-head-row">
            <SplitWords
              as="h2"
              id="capabilities-title"
              className="display section-title cap-title"
              parts={CAPABILITIES.titleParts}
              mode="scroll"
            />
            <p className="cap-lead">{CAPABILITIES.lead}</p>
          </div>
        </div>

        <div className="cap-rows">
          {ROWS.map(({ key, data, plate, mediaTag }, index) => (
            <article
              key={key}
              className={`cap-row${index % 2 === 1 ? ' cap-row--flip' : ''}`}
              data-cap-row
            >
              <div className="cap-media" data-cap-media>
                <div className="cap-media-frame">
                  <div className="cap-media-bar" aria-hidden="true">
                    <span className="cap-media-tag">{mediaTag}</span>
                    <span className="cap-media-plate">{plate}</span>
                  </div>
                  <div className="cap-media-stage">
                    <Parallax strength={6} className="cap-parallax">
                      <img
                        src={data.image.src}
                        alt={data.image.alt}
                        width={data.image.width}
                        height={data.image.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </Parallax>
                    <span className="cap-media-shade" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="cap-copy" data-cap-copy>
                <p className="eyebrow cap-eyebrow" data-cap-item>
                  {data.eyebrow}
                </p>
                <h3 className="display cap-row-title" data-cap-item>
                  <AccentTitle title={data.title} accent={data.accent} />
                </h3>
                <p className="cap-row-body" data-cap-item>
                  {data.body}
                </p>

                <ul className="cap-points" aria-label={`${data.eyebrow} highlights`} data-cap-item>
                  {data.points.map((point) => (
                    <li key={point}>
                      <span className="cap-point-icon" aria-hidden="true">
                        <IconCheck />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="cap-actions" data-cap-item>
                  <CTAButton
                    kind="whatsapp"
                    placement={key}
                    context={data.context}
                    label={data.cta}
                    variant="paper"
                    size="lg"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
