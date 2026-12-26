import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { COMPANY, getMailtoUrl, getMapsUrl, getWhatsAppUrl } from '../data/company';
import { FOOTER, NAV_LINKS } from '../data/content';
import { Footer } from './Footer';

let gtag: Mock<(...args: unknown[]) => void>;
const originalScrollIntoView = Element.prototype.scrollIntoView;

beforeEach(() => {
  gtag = vi.fn<(...args: unknown[]) => void>();
  window.gtag = gtag;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete window.gtag;
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

function renderFooter() {
  return render(
    <>
      <Footer />
      <div id="top" />
      <div id="products" />
    </>,
  );
}

describe('Footer', () => {
  it('renders the brand, copyright, disclosures and address', () => {
    const { container } = renderFooter();
    const footer = screen.getByRole('contentinfo');

    expect(within(footer).getByText(FOOTER.blurb)).toBeInTheDocument();
    expect(within(footer).getByText('© 2026 Color N Creation Packaging Pvt. Ltd. All rights reserved.')).toBeInTheDocument();
    expect(within(footer).getByText(FOOTER.renderNote)).toBeInTheDocument();
    expect(within(footer).getByText(FOOTER.analyticsNote)).toBeInTheDocument();
    expect(within(footer).getByText(/GST Registered · Pvt\. Ltd\./)).toBeInTheDocument();

    const address = container.querySelector('address');
    expect(address).not.toBeNull();
    for (const line of COMPANY.addressLines) {
      expect(address).toHaveTextContent(line);
    }

    expect(within(footer).getByText(/GST Registered · Since 2019/)).toBeInTheDocument();
  });

  it('lists every primary nav link in the Explore column', () => {
    renderFooter();
    const footer = screen.getByRole('contentinfo');
    const explore = within(footer).getByRole('navigation', { name: FOOTER.exploreHeading });
    const links = within(explore).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(NAV_LINKS.map((l) => l.href));
    expect(links.map((l) => l.textContent)).toEqual(NAV_LINKS.map((l) => l.label));
  });

  it('exposes tracked Call, WhatsApp and email links in the Contact column', async () => {
    const user = userEvent.setup();
    renderFooter();
    const footer = screen.getByRole('contentinfo');

    const primaryCall = within(footer).getByRole('link', { name: '+91 96501 58371' });
    expect(primaryCall).toHaveAttribute('href', 'tel:+919650158371');
    await user.click(primaryCall);
    expect(gtag).toHaveBeenLastCalledWith('event', 'call_click', { placement: 'footer' });

    const alternate = within(footer).getByRole('link', { name: /\+91 84471 13736/ });
    expect(alternate).toHaveAttribute('href', 'tel:+918447113736');
    expect(alternate).toHaveAttribute('data-variant', 'alternate');

    const whatsapp = within(footer).getByRole('link', { name: 'WhatsApp' });
    expect(whatsapp).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');
    await user.click(whatsapp);
    expect(gtag).toHaveBeenLastCalledWith('event', 'whatsapp_click', {
      placement: 'footer',
      context: 'general',
    });

    for (const email of COMPANY.emails) {
      const link = within(footer).getByRole('link', { name: email.address });
      expect(link).toHaveAttribute('href', getMailtoUrl(email.address));
      await user.click(link);
      expect(gtag).toHaveBeenLastCalledWith('event', 'email_click', {
        placement: 'footer',
        context: email.label,
      });
    }
    expect(gtag).toHaveBeenCalledTimes(4);
  });

  it('links to Google Maps in a new tab with safe rel', () => {
    renderFooter();
    const maps = screen.getByRole('link', { name: /Open in Google Maps/i });
    expect(maps).toHaveAttribute('href', getMapsUrl());
    expect(maps.getAttribute('href')).toContain(encodeURIComponent(COMPANY.addressQuery));
    expect(maps).toHaveAttribute('target', '_blank');
    expect(maps).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('scrolls back to the top from the Back to top button and from Explore links', async () => {
    const user = userEvent.setup();
    renderFooter();
    const scrollIntoView = Element.prototype.scrollIntoView as Mock;

    await user.click(screen.getByRole('button', { name: /Back to top/i }));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('link', { name: 'Products' }));
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });
});
