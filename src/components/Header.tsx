import { NAV_LINKS } from '../data/content';
import { scrollToSection } from '../lib/motion';
import { useScrolledPast } from '../lib/useScrolledPast';
import { CTAButton } from './CTAButton';
import { IconClose, IconMenu } from './icons';
import { Logo } from './Logo';

export type HeaderProps = {
  menuOpen: boolean;
  onToggleMenu: () => void;
};

const HEADER_SCROLL_THRESHOLD = 24;

/**
 * Fixed header: transparent over the hero, settling into a cream bar once
 * scrolled. Desktop holds the primary nav and Call/WhatsApp CTAs; below 1024px
 * a menu button opens the full-screen MobileMenu.
 */
export function Header({ menuOpen, onToggleMenu }: HeaderProps) {
  const scrolled = useScrolledPast(HEADER_SCROLL_THRESHOLD);

  return (
    <header className="site-header" data-scrolled={scrolled ? 'true' : 'false'}>
      <div className="shell header-inner">
        <Logo tone={scrolled ? 'dark' : 'light'} />

        <nav aria-label="Primary" className="primary-nav">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(link.href);
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <CTAButton
            kind="call"
            placement="header"
            label="Call 96501 58371"
            variant={scrolled ? 'ghost' : 'outline'}
            size="sm"
          />
          <CTAButton
            kind="whatsapp"
            placement="header"
            context="general"
            label="WhatsApp"
            variant="primary"
            size="sm"
          />
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-hidden={menuOpen || undefined}
          tabIndex={menuOpen ? -1 : undefined}
          onClick={onToggleMenu}
        >
          {menuOpen ? <IconClose aria-hidden="true" /> : <IconMenu aria-hidden="true" />}
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>
    </header>
  );
}
