import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { HERO, TRUST_POINTS } from '../data/content';
import { Hero } from './Hero';

let gtag: Mock<(...args: unknown[]) => void>;

beforeEach(() => {
  gtag = vi.fn<(...args: unknown[]) => void>();
  window.gtag = gtag;
});

afterEach(() => {
  delete window.gtag;
});

describe('Hero', () => {
  it('presents one labelled h1 that exposes the joined split headline', () => {
    render(<Hero />);
    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Built to protect. Printed to be remembered.',
    });
    expect(heading).toHaveAttribute('id', 'hero-title');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const region = screen.getByRole('region', {
      name: 'Built to protect. Printed to be remembered.',
    });
    expect(region).toHaveAttribute('id', 'top');
    expect(region).toContainElement(heading);
  });

  it('shows the kicker, lead paragraph, trust points, hang-tag and rotating seal', () => {
    render(<Hero />);
    expect(screen.getByText(HERO.kicker)).toBeInTheDocument();
    expect(screen.getByText(HERO.lead)).toBeInTheDocument();

    const facts = screen.getByRole('list', { name: 'Company facts' });
    const items = within(facts).getAllByRole('listitem');
    expect(items).toHaveLength(TRUST_POINTS.length);
    expect(items.map((li) => li.textContent)).toEqual([...TRUST_POINTS]);

    expect(screen.getByText(HERO.hangTag)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: HERO.sealLabel })).toBeInTheDocument();
  });

  it('links the primary CTA to the printed-boxes WhatsApp message and tracks the click', async () => {
    const user = userEvent.setup();
    render(<Hero />);
    const whatsapp = screen.getByRole('link', { name: /Get a price on WhatsApp/i });
    expect(whatsapp).toHaveAttribute('href', getWhatsAppUrl('printed'));
    expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');
    expect(whatsapp).toHaveAttribute('data-placement', 'hero');
    expect(whatsapp).toHaveAttribute('data-cta', 'whatsapp');

    await user.click(whatsapp);
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', {
      placement: 'hero',
      context: 'printed',
    });
  });

  it('offers a tel: Call CTA to the primary number with the hero placement', async () => {
    const user = userEvent.setup();
    render(<Hero />);
    const call = screen.getByRole('link', { name: 'Call +91 96501 58371' });
    expect(call).toHaveAttribute('href', 'tel:+919650158371');
    expect(call).toHaveAttribute('data-placement', 'hero');
    expect(call).not.toHaveAttribute('target');

    await user.click(call);
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'call_click', { placement: 'hero' });
  });

  it('renders the hero poster eagerly with dimensions, alt text and high fetch priority', () => {
    render(<Hero />);
    const poster = screen.getByAltText(HERO.poster.alt);
    expect(poster).toHaveAttribute('src', HERO.poster.src);
    expect(poster).toHaveAttribute('width', '1400');
    expect(poster).toHaveAttribute('height', '1050');
    expect(poster).toHaveAttribute('fetchpriority', 'high');
    expect(poster).toHaveAttribute('decoding', 'async');
  });
});
