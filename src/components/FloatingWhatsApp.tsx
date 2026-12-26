import { useScrolledPast } from '../lib/useScrolledPast';
import { CTAButton } from './CTAButton';
import { MOBILE_BAR_THRESHOLD } from './MobileActionBar';

export type FloatingWhatsAppProps = {
  hidden?: boolean;
};

/**
 * Desktop-only floating WhatsApp pill that slides in after the hero.
 * Removed from the tab order and accessibility tree while hidden.
 */
export function FloatingWhatsApp({ hidden = false }: FloatingWhatsAppProps) {
  const pastHero = useScrolledPast(MOBILE_BAR_THRESHOLD);
  const visible = pastHero && !hidden;

  return (
    <div
      className="floating-wa"
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      data-testid="floating-whatsapp"
    >
      <CTAButton
        kind="whatsapp"
        placement="floating"
        context="general"
        label="Chat on WhatsApp"
        variant="primary"
        size="lg"
      />
    </div>
  );
}
