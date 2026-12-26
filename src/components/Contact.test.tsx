import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { COMPANY, getMailtoUrl, getMapsUrl, getWhatsAppUrl } from '../data/company';
import { CONTACT } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { Contact } from './Contact';

vi.mock('../lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Contact', () => {
  it('anchors the contact section with its joined headline, body and service line', () => {
    render(<Contact />);
    const section = document.getElementById('contact');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'contact-title');

    const heading = screen.getByRole('heading', { level: 2, name: "Your brand on the box? Let's talk." });
    expect(heading).toHaveAttribute('id', 'contact-title');
    expect(screen.getByText(CONTACT.body)).toBeInTheDocument();
    expect(screen.getByText(CONTACT.kicker)).toBeInTheDocument();
    expect(screen.getByText('Serving businesses across Delhi NCR.')).toBeInTheDocument();
  });

  it('offers WhatsApp and primary Call CTAs with tracking', async () => {
    const user = userEvent.setup();
    render(<Contact />);

    const whatsapp = screen.getByRole('link', { name: new RegExp(`^${CONTACT.whatsappCta}`) });
    expect(whatsapp).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(whatsapp).toHaveAttribute('data-placement', 'contact');
    await user.click(whatsapp);
    expect(trackEvent).toHaveBeenCalledWith('whatsapp_click', {
      placement: 'contact',
      context: 'general',
    });

    vi.mocked(trackEvent).mockClear();
    const call = screen.getByRole('link', { name: /^Call \+91 96501 58371/ });
    expect(call).toHaveAttribute('href', 'tel:+919650158371');
    expect(call).toHaveAttribute('data-placement', 'contact');
    await user.click(call);
    expect(trackEvent).toHaveBeenCalledWith('call_click', { placement: 'contact' });
  });

  it('lists the primary phone, alternate phone, both emails and maps link inside an address card', async () => {
    const user = userEvent.setup();
    const { container } = render(<Contact />);

    const address = container.querySelector('address');
    expect(address).not.toBeNull();
    expect(address).toHaveClass('contact-card-body');

    // Primary phone inside the label card.
    const primary = within(address as HTMLElement).getByRole('link', {
      name: COMPANY.primaryPhone.display,
    });
    expect(primary).toHaveAttribute('href', COMPANY.primaryPhone.tel);
    await user.click(primary);
    expect(trackEvent).toHaveBeenCalledWith('call_click', { placement: 'contact' });

    // Alternate number.
    vi.mocked(trackEvent).mockClear();
    const alternate = within(address as HTMLElement).getByRole('link', {
      name: /\+91 84471 13736/,
    });
    expect(alternate).toHaveAttribute('href', COMPANY.secondaryPhone.tel);
    expect(alternate).toHaveAttribute('data-variant', 'alternate');
    expect(within(alternate).getByText(CONTACT.secondaryHint)).toBeInTheDocument();
    await user.click(alternate);
    expect(trackEvent).toHaveBeenCalledWith('call_click', {
      placement: 'contact',
      context: 'alternate',
    });

    // Both email addresses.
    for (const email of COMPANY.emails) {
      vi.mocked(trackEvent).mockClear();
      const link = within(address as HTMLElement).getByRole('link', { name: email.address });
      expect(link).toHaveAttribute('href', getMailtoUrl(email.address));
      await user.click(link);
      expect(trackEvent).toHaveBeenCalledWith('email_click', {
        placement: 'contact',
        context: email.label,
      });
    }

    // Address lines.
    COMPANY.addressLines.forEach((line) => {
      expect(within(address as HTMLElement).getByText(line)).toBeInTheDocument();
    });

    // Maps link opens safely in a new tab.
    const maps = within(address as HTMLElement).getByRole('link', { name: /Open in Google Maps/ });
    expect(maps).toHaveAttribute('href', getMapsUrl());
    expect(maps).toHaveAttribute('target', '_blank');
    expect(maps).toHaveAttribute('rel', 'noopener noreferrer');

    // Card header and stamp copy.
    expect(screen.getByText(CONTACT.labelHeading)).toBeInTheDocument();
    expect(screen.getByText(CONTACT.labelStamp)).toBeInTheDocument();
    expect(screen.getByText(CONTACT.addressLabel)).toBeInTheDocument();
  });
});
