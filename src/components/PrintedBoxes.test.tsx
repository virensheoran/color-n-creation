import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { PRINTED } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { PrintedBoxes } from './PrintedBoxes';

vi.mock('../lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('PrintedBoxes', () => {
  it('anchors the products section with its heading and lead', () => {
    render(<PrintedBoxes />);
    const section = document.getElementById('products');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'printed-title');

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'The first thing they open is your brand.',
    });
    expect(heading).toHaveAttribute('id', 'printed-title');
    expect(screen.getByText(PRINTED.lead)).toBeInTheDocument();
  });

  it('lists the three printed-box features with headings and descriptions', () => {
    render(<PrintedBoxes />);
    PRINTED.features.forEach((feature) => {
      expect(screen.getByRole('heading', { level: 3, name: feature.title })).toBeInTheDocument();
      expect(screen.getByText(feature.body)).toBeInTheDocument();
    });
  });

  it('renders the sample job ticket with all four rows and the stamp', () => {
    render(<PrintedBoxes />);
    const ticket = screen.getByRole('complementary', { name: /job ticket/i });
    expect(within(ticket).getByText(PRINTED.ticketHeading)).toBeInTheDocument();
    expect(within(ticket).getByText(PRINTED.ticketSubheading)).toBeInTheDocument();
    PRINTED.ticket.forEach((row) => {
      expect(within(ticket).getByText(row.label)).toBeInTheDocument();
      expect(within(ticket).getByText(row.value)).toBeInTheDocument();
    });
    expect(within(ticket).getByText(PRINTED.ticketStamp)).toBeInTheDocument();
  });

  it('renders both editorial images lazily with dimensions, alt text and caption', () => {
    render(<PrintedBoxes />);
    const main = screen.getByAltText(PRINTED.media.main.alt);
    expect(main).toHaveAttribute('src', PRINTED.media.main.src);
    expect(main).toHaveAttribute('width', String(PRINTED.media.main.width));
    expect(main).toHaveAttribute('height', String(PRINTED.media.main.height));
    expect(main).toHaveAttribute('loading', 'lazy');
    expect(main).toHaveAttribute('decoding', 'async');

    const closeup = screen.getByAltText(PRINTED.media.closeup.alt);
    expect(closeup).toHaveAttribute('src', PRINTED.media.closeup.src);
    expect(closeup).toHaveAttribute('width', String(PRINTED.media.closeup.width));
    expect(closeup).toHaveAttribute('height', String(PRINTED.media.closeup.height));
    expect(closeup).toHaveAttribute('loading', 'lazy');
    expect(closeup).toHaveAttribute('decoding', 'async');
    expect(screen.getByText(PRINTED.media.closeupCaption)).toBeInTheDocument();
  });

  it('sends printed-box enquiries to WhatsApp with tracking and links to the flute guide', async () => {
    const user = userEvent.setup();
    render(<PrintedBoxes />);

    const cta = screen.getByRole('link', { name: new RegExp(PRINTED.cta) });
    expect(cta).toHaveAttribute('href', getWhatsAppUrl('printed'));
    expect(cta).toHaveAttribute('target', '_blank');
    expect(cta).toHaveAttribute('rel', 'noopener noreferrer');
    expect(cta).toHaveAttribute('data-placement', 'printed');
    await user.click(cta);
    expect(trackEvent).toHaveBeenCalledWith('whatsapp_click', {
      placement: 'printed',
      context: 'printed',
    });

    const guide = screen.getByRole('link', { name: new RegExp(PRINTED.secondaryCta.label) });
    expect(guide).toHaveAttribute('href', '#flutes');
  });
});
