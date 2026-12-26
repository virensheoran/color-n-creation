import { useLayoutEffect, useRef } from 'react';
import { COMPANY, getMailtoUrl, getMapsUrl } from '../data/company';
import { CONTACT } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { withBase } from '../lib/asset';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { IconArrowUpRight, IconBox, IconMail, IconMapPin, IconPhone } from './icons';
import { SplitWords } from './SplitWords';

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1];

export function Contact() {
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const copyItems = el.querySelectorAll('[data-contact-copy]');
        if (copyItems.length) {
          gsap.from(copyItems, {
            opacity: 0,
            y: 22,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: el.querySelector('.contact-copy'), start: 'top 74%', once: true },
          });
        }

        const card = el.querySelector('[data-contact-card]');
        if (card) {
          gsap.from(card, {
            opacity: 0,
            y: 46,
            rotation: 2.4,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 68%', once: true },
          });
        }
      });
      return () => mm.revert();
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={rootRef}
      className="contact-section grain"
      aria-labelledby="contact-title"
      data-section="contact"
    >
      <div className="shell">
        <div className="contact-grid">
          <div className="contact-copy">
            <p className="contact-rail">
              <span className="section-num">{CONTACT.index}</span>
              <span className="kicker contact-kicker">{CONTACT.kicker}</span>
              <span className="contact-rail-line" aria-hidden="true" />
            </p>

            <SplitWords
              as="h2"
              id="contact-title"
              className="display section-title contact-title"
              parts={CONTACT.headlineParts}
              mode="scroll"
            />

            <p className="contact-body" data-contact-copy>
              {CONTACT.body}
            </p>

            <div className="contact-actions" data-contact-copy>
              <CTAButton
                kind="whatsapp"
                placement="contact"
                context="general"
                label={CONTACT.whatsappCta}
                variant="primary"
                size="lg"
              />
              <CTAButton kind="call" placement="contact" label={CONTACT.callCta} variant="ghost" size="lg" />
            </div>

            <p className="contact-service" data-contact-copy>
              <span className="contact-service-dot" aria-hidden="true" />
              <span>{CONTACT.serviceLine}</span>
            </p>
          </div>

          <div className="contact-card-wrap">
            <div className="contact-card" data-contact-card>
              <span className="contact-card-tape" aria-hidden="true" />
              <span className="contact-card-frame" aria-hidden="true" />

              <div className="contact-card-head">
                <div className="contact-card-brand">
                  <span className="contact-card-logo">
                    <img src={withBase('/logo/logo-mark.png')} alt="" width={40} height={40} loading="lazy" decoding="async" />
                  </span>
                  <div className="contact-card-brandtext">
                    <span className="eyebrow contact-card-kicker">Shipping label</span>
                    <p className="contact-card-heading">{CONTACT.labelHeading}</p>
                  </div>
                </div>
                <span className="contact-card-stamp">{CONTACT.labelStamp}</span>
              </div>

              <address className="contact-card-body">
                <div className="contact-row">
                  <span className="contact-row-icon" aria-hidden="true">
                    <IconPhone />
                  </span>
                  <div className="contact-row-main">
                    <span className="contact-row-label">Call or WhatsApp</span>
                    <div className="contact-phones">
                      <a
                        className="contact-phone"
                        href={COMPANY.primaryPhone.tel}
                        onClick={() => trackEvent('call_click', { placement: 'contact' })}
                      >
                        {COMPANY.primaryPhone.display}
                      </a>
                      <a
                        className="contact-phone-alt"
                        href={COMPANY.secondaryPhone.tel}
                        data-variant="alternate"
                        onClick={() => trackEvent('call_click', { placement: 'contact', context: 'alternate' })}
                      >
                        <span>{COMPANY.secondaryPhone.display}</span>
                        <span className="contact-phone-hint">{CONTACT.secondaryHint}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="contact-row">
                  <span className="contact-row-icon" aria-hidden="true">
                    <IconMail />
                  </span>
                  <div className="contact-row-main">
                    <span className="contact-row-label">Email</span>
                    <div className="contact-emails">
                      {COMPANY.emails.map((email) => (
                        <a
                          key={email.address}
                          className="contact-email"
                          href={getMailtoUrl(email.address)}
                          onClick={() =>
                            trackEvent('email_click', { placement: 'contact', context: email.label })
                          }
                        >
                          {email.address}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="contact-row">
                  <span className="contact-row-icon" aria-hidden="true">
                    <IconMapPin />
                  </span>
                  <div className="contact-row-main">
                    <span className="contact-row-label">{CONTACT.addressLabel}</span>
                    {COMPANY.addressLines.map((line) => (
                      <span key={line} className="contact-address-line">
                        {line}
                      </span>
                    ))}
                    <a
                      className="contact-maps"
                      href={getMapsUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {CONTACT.mapsCta}
                      <IconArrowUpRight aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="contact-row contact-row--last">
                  <span className="contact-row-icon" aria-hidden="true">
                    <IconBox />
                  </span>
                  <div className="contact-row-main">
                    <span className="contact-row-label">Service area</span>
                    <span className="contact-area">Delhi NCR</span>
                  </div>
                </div>
              </address>

              <div className="contact-card-foot" aria-hidden="true">
                <div className="contact-bars">
                  {BARCODE_WIDTHS.map((width, index) => (
                    <i key={index} style={{ width: `${width}px` }} />
                  ))}
                </div>
                <div className="contact-card-footrow">
                  <span>{CONTACT.labelFooter}</span>
                  <span>Delhi NCR · A / B / E</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
