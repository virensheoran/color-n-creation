import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FLUTE_GUIDE, FLUTES, type FluteId } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { FluteDiagram } from './FluteDiagram';
import { SplitWords } from './SplitWords';

const DEFAULT_FLUTE: FluteId = 'B';

export function FluteGuide() {
  const [active, setActive] = useState<FluteId>(DEFAULT_FLUTE);
  const rootRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Partial<Record<FluteId, HTMLButtonElement | null>>>({});
  const current = FLUTES.find((flute) => flute.id === active) ?? FLUTES[1];

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const copy = el.querySelector('.flute-copy');
        const copyItems = el.querySelectorAll('[data-flute-copy-item]');
        if (copy && copyItems.length) {
          gsap.from(copyItems, {
            opacity: 0,
            y: 22,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: copy, start: 'top 72%', once: true },
          });
        }

        const specimen = el.querySelector('[data-flute-specimen]');
        if (specimen) {
          gsap.from(specimen, {
            opacity: 0,
            y: 52,
            rotation: 1.4,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 68%', once: true },
          });
        }
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    const count = FLUTES.length;

    if (event.key === 'ArrowRight') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;

    if (next === null) return;
    event.preventDefault();
    const nextId = FLUTES[next].id;
    setActive(nextId);
    tabRefs.current[nextId]?.focus();
  };

  return (
    <section
      id="flutes"
      ref={rootRef}
      className="flute-section grain"
      aria-labelledby="flutes-title"
      data-section="flutes"
    >
      <div className="shell">
        <div className="flute-grid">
          <div className="flute-copy">
            <p className="flute-rail">
              <span className="section-num">{FLUTE_GUIDE.index}</span>
              <span className="kicker flute-kicker">{FLUTE_GUIDE.kicker}</span>
              <span className="flute-rail-line" aria-hidden="true" />
            </p>

            <SplitWords
              as="h2"
              id="flutes-title"
              className="display section-title flute-title"
              parts={FLUTE_GUIDE.headlineParts}
              mode="scroll"
            />

            <p className="flute-lead" data-flute-copy-item>
              {FLUTE_GUIDE.lead}
            </p>

            <p className="flute-disclaimer" data-flute-copy-item>
              <span className="flute-disclaimer-mark" aria-hidden="true" />
              {FLUTE_GUIDE.disclaimer}
            </p>

            <div className="flute-actions" data-flute-copy-item>
              <CTAButton
                kind="whatsapp"
                placement="flute"
                context="flute"
                label={FLUTE_GUIDE.cta}
                variant="primary"
                size="lg"
                className="flute-cta"
              />
            </div>

            <p className="flute-hint" data-flute-copy-item aria-hidden="true">
              <span className="flute-hint-line" />
              Choose A, B or E to see how the board changes
            </p>
          </div>

          <div className="flute-specimen" data-flute-specimen data-active={active}>
            <div className="flute-specimen-top" aria-hidden="true">
              <span>Specimen card</span>
              <span className="flute-specimen-top-meta">
                <i />
                <i />
                <i />
                <span>Cross-section</span>
              </span>
            </div>

            <div className="flute-tabs" role="tablist" aria-label="Flute types">
              {FLUTES.map((flute, index) => {
                const selected = flute.id === active;
                return (
                  <button
                    key={flute.id}
                    ref={(node) => {
                      tabRefs.current[flute.id] = node;
                    }}
                    id={`flute-tab-${flute.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`flute-panel-${flute.id}`}
                    tabIndex={selected ? 0 : -1}
                    className="flute-tab"
                    data-flute-tab={flute.id}
                    onClick={() => setActive(flute.id)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="flute-tab-letter" aria-hidden="true">
                      {flute.id}
                    </span>
                    <span className="flute-tab-text">
                      <span className="flute-tab-name">{flute.name}</span>
                      <span className="flute-tab-meta">
                        {flute.thickness} · {flute.tag}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="flute-panel"
              role="tabpanel"
              id={`flute-panel-${active}`}
              aria-labelledby={`flute-tab-${active}`}
              tabIndex={0}
            >
              <div className="flute-figure">
                <div className="flute-figure-bar" aria-hidden="true">
                  <span>Board cross-section</span>
                  <span>Not to scale</span>
                </div>
                <div className="flute-figure-stage">
                  <FluteDiagram active={active} />
                </div>
                <div className="flute-legend" aria-hidden="true">
                  <span>
                    <i className="flute-swatch flute-swatch--liner" /> Liner
                  </span>
                  <span>
                    <i className="flute-swatch flute-swatch--flute" /> Flute
                  </span>
                  <span>
                    <i className="flute-swatch flute-swatch--liner" /> Liner
                  </span>
                </div>
              </div>

              <div className="flute-readout" key={active}>
                <div className="flute-readout-head">
                  <span className="flute-tag">{current.tag}</span>
                  <span className="flute-thickness">
                    <span className="flute-thickness-label">Board thickness</span>
                    <span className="flute-thickness-value">{current.thickness}</span>
                  </span>
                </div>
                <p className="flute-body">{current.body}</p>
                <p className="flute-best">
                  <span className="flute-best-label">Best for</span>
                  <span className="flute-best-text">{current.bestFor}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
