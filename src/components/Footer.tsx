import type { MouseEvent } from 'react';
import {
  COMPANY,
  getMailtoUrl,
  getMapsUrl,
  getWhatsAppUrl,
} from '../data/company';
import { FOOTER, NAV_LINKS } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { scrollToSection } from '../lib/motion';
import { IconArrowUp, IconArrowUpRight, IconMail, IconMapPin, IconPhone, IconWhatsApp } from './icons';
import { Logo } from './Logo';

export function Footer() {
  const handleExplore = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(href);
  };

  return (
    <footer className="site-footer" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Color N Creation Packaging — contact details and site links
      </h2>

      <div className="shell footer-grid">
        <div className="footer-brand">
          <Logo tone="light" />
          <p className="footer-blurb">{FOOTER.blurb}</p>
          <p className="footer-badge">
            <span className="footer-badge-dot" aria-hidden="true" />
            GST Registered · Since 2019
          </p>
        </div>

        <nav className="footer-col" aria-labelledby="footer-explore">
          <h3 id="footer-explore" className="footer-heading">
            {FOOTER.exploreHeading}
          </h3>
          <ul className="footer-list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a className="footer-link" href={link.href} onClick={handleExplore(link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-col">
          <h3 className="footer-heading">{FOOTER.contactHeading}</h3>
          <ul className="footer-list">
            <li>
              <a
                className="footer-link"
                href={COMPANY.primaryPhone.tel}
                onClick={() => trackEvent('call_click', { placement: 'footer' })}
              >
                <IconPhone aria-hidden="true" />
                {COMPANY.primaryPhone.display}
              </a>
            </li>
            <li>
              <a
                className="footer-link"
                href={getWhatsAppUrl('general')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { placement: 'footer', context: 'general' })}
              >
                <IconWhatsApp aria-hidden="true" />
                WhatsApp
                <IconArrowUpRight className="footer-ext" aria-hidden="true" />
              </a>
            </li>
            {COMPANY.emails.map((email) => (
              <li key={email.address}>
                <a
                  className="footer-link"
                  href={getMailtoUrl(email.address)}
                  onClick={() =>
                    trackEvent('email_click', { placement: 'footer', context: email.label })
                  }
                >
                  <IconMail aria-hidden="true" />
                  {email.address}
                </a>
              </li>
            ))}
            <li>
              <a
                className="footer-link footer-link--muted"
                href={COMPANY.secondaryPhone.tel}
                data-variant="alternate"
                onClick={() => trackEvent('call_click', { placement: 'footer', context: 'alternate' })}
              >
                <IconPhone aria-hidden="true" />
                {COMPANY.secondaryPhone.display}
                <span className="footer-alt">alternate</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">{FOOTER.visitHeading}</h3>
          <address className="footer-address">
            {COMPANY.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a
            className="footer-link footer-maps"
            href={getMapsUrl()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconMapPin aria-hidden="true" />
            Open in Google Maps
            <IconArrowUpRight className="footer-ext" aria-hidden="true" />
          </a>
          <p className="footer-area">
            <span className="footer-area-dot" aria-hidden="true" />
            {COMPANY.serviceArea} delivery
          </p>
        </div>
      </div>

      <div className="footer-giant" aria-hidden="true">
        Color N Creation
      </div>

      <div className="shell footer-bottom">
        <div className="footer-legal">
          <p>{FOOTER.copyright}</p>
          <p className="footer-legal-meta">
            <span>GST Registered · Pvt. Ltd.</span>
            <span>{FOOTER.renderNote}</span>
            <span>{FOOTER.analyticsNote}</span>
          </p>
        </div>
        <button type="button" className="back-to-top" onClick={() => scrollToSection('#top')}>
          <IconArrowUp aria-hidden="true" />
          {FOOTER.backToTop}
        </button>
      </div>
    </footer>
  );
}
