import { useScrolledPast } from '../lib/useScrolledPast';
import { CTAButton } from './CTAButton';

export type MobileActionBarProps = {
  hidden?: boolean;
};

/** Appears once the visitor has scrolled most of the hero away. */
export const MOBILE_BAR_THRESHOLD = () =>
  typeof window === 'undefined' ? Number.POSITIVE_INFINITY : window.innerHeight * 0.72;

/**
 * Sticky Call + WhatsApp bar for phones and small tablets. Hidden until the
 * hero has left the screen, and suppressed while the mobile menu is open.
 */
export function MobileActionBar({ hidden = false }: MobileActionBarProps) {
  const pastHero = useScrolledPast(MOBILE_BAR_THRESHOLD);
  const visible = pastHero && !hidden;

  return (
    <div
      className="mobile-action-bar"
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      data-testid="mobile-action-bar"
    >
      <CTAButton
        kind="call"
        placement="mobile_bar"
        label="Call"
        variant="ghost"
        size="md"
        className="flex-1"
      />
      <CTAButton
        kind="whatsapp"
        placement="mobile_bar"
        context="general"
        label="WhatsApp"
        variant="primary"
        size="md"
        className="flex-1"
      />
    </div>
  );
}
