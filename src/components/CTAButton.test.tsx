import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { getCallUrl, getWhatsAppUrl } from '../data/company';
import { CTAButton } from './CTAButton';

let gtag: Mock<(...args: unknown[]) => void>;

beforeEach(() => {
  gtag = vi.fn<(...args: unknown[]) => void>();
  window.gtag = gtag;
});

afterEach(() => {
  delete window.gtag;
});

describe('CTAButton — WhatsApp', () => {
  it('links to the contextual WhatsApp URL in a new tab with safe rel', () => {
    render(<CTAButton kind="whatsapp" placement="printed" context="printed" label="Get a price" />);
    const link = screen.getByRole('link', { name: /get a price/i });
    expect(link).toHaveAttribute('href', getWhatsAppUrl('printed'));
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('data-cta', 'whatsapp');
    expect(link).toHaveAttribute('data-placement', 'printed');
  });

  it('defaults the context to general', () => {
    render(<CTAButton kind="whatsapp" placement="footer" label="WhatsApp us" />);
    const link = screen.getByRole('link', { name: /whatsapp us/i });
    expect(link).toHaveAttribute('href', getWhatsAppUrl('general'));
  });

  it('tracks whatsapp_click once with placement and context on click', async () => {
    const user = userEvent.setup();
    render(<CTAButton kind="whatsapp" placement="hero" context="printed" label="Get a price" />);
    await user.click(screen.getByRole('link', { name: /get a price/i }));
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', { placement: 'hero', context: 'printed' });
  });

  it('tracks the default general context', async () => {
    const user = userEvent.setup();
    render(<CTAButton kind="whatsapp" placement="footer" label="WhatsApp us" />);
    await user.click(screen.getByRole('link', { name: /whatsapp us/i }));
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', { placement: 'footer', context: 'general' });
  });
});

describe('CTAButton — Call', () => {
  it('links to the primary tel: number without target and with 44px+ tap area', () => {
    render(<CTAButton kind="call" placement="hero" label="Call +91 96501 58371" />);
    const link = screen.getByRole('link', { name: 'Call +91 96501 58371' });
    expect(link).toHaveAttribute('href', getCallUrl('primary'));
    expect(link).toHaveAttribute('href', 'tel:+919650158371');
    expect(link).not.toHaveAttribute('target');
    expect(link).toHaveAttribute('data-cta', 'call');
    expect(link).toHaveAttribute('data-placement', 'hero');
    expect(link.className).toMatch(/min-h-\[(44|48|56)px\]/);
  });

  it('tracks call_click with only the placement', async () => {
    const user = userEvent.setup();
    render(<CTAButton kind="call" placement="contact" label="Call us" context="flute" />);
    await user.click(screen.getByRole('link', { name: 'Call us' }));
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'call_click', { placement: 'contact' });
  });
});

describe('CTAButton — variants and icons', () => {
  it('renders the label and variant attributes', () => {
    render(<CTAButton kind="whatsapp" placement="header" label="WhatsApp" variant="outline" size="sm" />);
    const link = screen.getByRole('link', { name: /whatsapp/i });
    expect(link).toHaveAttribute('data-variant', 'outline');
    expect(link.className).toContain('border-paper/30');
    expect(link).toHaveTextContent('WhatsApp');
    expect(link.querySelectorAll('svg').length).toBeGreaterThanOrEqual(1);
  });

  it('still works when analytics throws', async () => {
    const user = userEvent.setup();
    window.gtag = vi.fn<(...args: unknown[]) => void>(() => {
      throw new Error('blocked');
    });
    render(<CTAButton kind="call" placement="mobile_bar" label="Call now" variant="paper" />);
    await user.click(screen.getByRole('link', { name: 'Call now' }));
    expect(window.gtag).toHaveBeenCalledTimes(1);
  });

  it('shows no icons when showIcon is false on call', () => {
    render(<CTAButton kind="call" placement="contact" label="Call" showIcon={false} />);
    const link = screen.getByRole('link', { name: 'Call' });
    expect(link.querySelectorAll('svg')).toHaveLength(0);
  });
});
