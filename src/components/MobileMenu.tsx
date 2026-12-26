import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { COMPANY, getWhatsAppUrl } from '../data/company';
import { FOOTER, NAV_LINKS, TRUST_POINTS } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { scrollToSection, setScrollLock } from '../lib/motion';
import { CTAButton } from './CTAButton';
import { IconArrowUpRight, IconClose, IconWhatsApp } from './icons';
import { Logo } from './Logo';

export type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen mobile navigation dialog. Handles focus placement, focus trap,
 * Escape-to-close, body scroll lock and focus return to the trigger.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    setScrollLock(true);

    const getFocusable = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);

    const firstLink = dialog?.querySelector<HTMLElement>('.mobile-nav-link') ?? getFocusable()[0];
    firstLink?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = !!dialog && !!active && dialog.contains(active);

      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      setScrollLock(false);
      if (previous && typeof previous.focus === 'function') {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  const go = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClose();
    const scroll = () => scrollToSection(href);
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(scroll);
    else window.setTimeout(scroll, 0);
  };

  return (
    <div
      id="mobile-menu"
      ref={dialogRef}
      className="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div className="shell menu-inner">
        <div className="mobile-menu-top">
          <Logo tone="light" onNavigate={onClose} />
          <button type="button" className="menu-close" aria-label="Close menu" onClick={onClose}>
            <IconClose aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="mobile-nav">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-nav-link"
              style={{ '--i': i } as CSSProperties}
              onClick={go(link.href)}
            >
              <span className="mobile-nav-idx" aria-hidden="true">
                0{i + 1}
              </span>
              <span className="mobile-nav-label">{link.label}</span>
              <IconArrowUpRight className="mobile-nav-arrow" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <div className="mobile-menu-foot">
          <ul className="menu-chips" aria-label="At a glance">
            {TRUST_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <div className="menu-ctas">
            <CTAButton
              kind="whatsapp"
              placement="header"
              context="general"
              label="WhatsApp us"
              variant="primary"
              size="lg"
            />
            <CTAButton
              kind="call"
              placement="header"
              label={`Call ${COMPANY.primaryPhone.display}`}
              variant="outline"
              size="lg"
            />
          </div>

          <p className="menu-fine">
            <IconWhatsApp aria-hidden="true" />{' '}
            <a
              href={getWhatsAppUrl('general')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { placement: 'header', context: 'general' })}
            >
              {COMPANY.primaryPhone.display}
            </a>{' '}
            · Bahadurgarh, Haryana · Delhi NCR
          </p>
          <p className="menu-fine menu-fine--muted">{FOOTER.renderNote}</p>
        </div>
      </div>
    </div>
  );
}
