import type { AnchorHTMLAttributes } from 'react';
import { getCallUrl, getWhatsAppUrl, type WhatsAppContext } from '../data/company';
import { trackEvent, type Placement } from '../lib/analytics';
import { IconArrowUpRight, IconPhone, IconWhatsApp } from './icons';

export type CtaKind = 'whatsapp' | 'call';
export type CtaVariant = 'primary' | 'outline' | 'paper' | 'ghost';
export type CtaSize = 'sm' | 'md' | 'lg';

export interface CTAButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick' | 'children'> {
  kind: CtaKind;
  placement: Placement;
  context?: WhatsAppContext;
  label: string;
  variant?: CtaVariant;
  size?: CtaSize;
  showIcon?: boolean;
  className?: string;
}

const BASE =
  'group/cta relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-sans font-semibold leading-none tracking-[-0.01em] transition-[transform,background-color,color,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-text focus-visible:ring-offset-2 focus-visible:ring-offset-ink';

const SIZES: Record<CtaSize, string> = {
  sm: 'min-h-[44px] px-4 text-[0.8125rem] gap-2',
  md: 'min-h-[48px] px-5 text-sm',
  lg: 'min-h-[56px] px-6 text-[0.95rem]',
};

const VARIANTS: Record<CtaVariant, string> = {
  primary:
    'bg-red-cta text-white shadow-[0_18px_40px_-18px_rgba(238,32,40,0.85)] hover:bg-[#e51e25] hover:shadow-[0_24px_48px_-18px_rgba(238,32,40,0.95)]',
  outline:
    'border border-paper/30 bg-paper/[0.04] text-paper backdrop-blur-sm hover:border-paper hover:bg-paper hover:text-ink',
  paper:
    'bg-paper text-ink shadow-[0_16px_36px_-20px_rgba(11,16,34,0.65)] hover:bg-white',
  ghost: 'border border-ink/15 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper',
};

export function ctaClassName(variant: CtaVariant = 'primary', size: CtaSize = 'md', className = ''): string {
  return [BASE, SIZES[size], VARIANTS[variant], className].filter(Boolean).join(' ');
}

export function CTAButton({
  kind,
  placement,
  context = 'general',
  label,
  variant = 'primary',
  size = 'md',
  showIcon = true,
  className = '',
  ...rest
}: CTAButtonProps) {
  const isWhatsApp = kind === 'whatsapp';
  const classes = ctaClassName(variant, size, className);

  const handleClick = () => {
    if (isWhatsApp) {
      trackEvent('whatsapp_click', { placement, context });
    } else {
      trackEvent('call_click', { placement });
    }
  };

  const kindProps = isWhatsApp
    ? {
        href: getWhatsAppUrl(context),
        target: '_blank',
        rel: 'noopener noreferrer',
        'data-cta': 'whatsapp',
      }
    : {
        href: getCallUrl('primary'),
        'data-cta': 'call',
      };

  return (
    <a
      {...kindProps}
      {...rest}
      data-placement={placement}
      data-variant={variant}
      className={classes}
      onClick={handleClick}
    >
      {showIcon && (
        <span className="cta-icon inline-flex shrink-0 text-[1.2em]" aria-hidden="true">
          {isWhatsApp ? <IconWhatsApp /> : <IconPhone />}
        </span>
      )}
      <span className="cta-label">{label}</span>
      {isWhatsApp && <span className="sr-only"> (opens in a new tab)</span>}
      {showIcon && variant === 'primary' && (
        <span
          className="cta-arrow inline-flex shrink-0 text-[1.05em] transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
          aria-hidden="true"
        >
          <IconArrowUpRight />
        </span>
      )}
    </a>
  );
}
