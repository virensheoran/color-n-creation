import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { CAPABILITIES } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { Capabilities } from './Capabilities';

vi.mock('../lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const ROWS = [
  { key: 'plain', data: CAPABILITIES.plain },
  { key: 'sheets', data: CAPABILITIES.sheets },
] as const;

describe('Capabilities', () => {
  it('introduces the two extra capabilities with its own heading', () => {
    render(<Capabilities />);
    const section = document.getElementById('capabilities');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'capabilities-title');

    const heading = screen.getByRole('heading', { level: 2, name: CAPABILITIES.title });
    expect(heading).toHaveAttribute('id', 'capabilities-title');
  });

  ROWS.forEach(({ key, data }) => {
    it(`presents ${data.eyebrow} with points, image and a tracked WhatsApp CTA`, async () => {
      const user = userEvent.setup();
      render(<Capabilities />);

      const heading = screen.getByRole('heading', { level: 3, name: data.title });
      const row = heading.closest('article');
      expect(row).not.toBeNull();
      const scope = within(row as HTMLElement);

      expect(scope.getByText(data.eyebrow)).toBeInTheDocument();
      expect(scope.getByText(data.body)).toBeInTheDocument();
      data.points.forEach((point) => {
        expect(scope.getByText(point)).toBeInTheDocument();
      });

      const image = scope.getByAltText(data.image.alt);
      expect(image).toHaveAttribute('src', data.image.src);
      expect(image).toHaveAttribute('width', String(data.image.width));
      expect(image).toHaveAttribute('height', String(data.image.height));
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(image).toHaveAttribute('decoding', 'async');

      const cta = scope.getByRole('link', { name: new RegExp(data.cta) });
      expect(cta).toHaveAttribute('href', getWhatsAppUrl(data.context));
      expect(cta).toHaveAttribute('target', '_blank');
      expect(cta).toHaveAttribute('data-placement', key);
      await user.click(cta);
      expect(trackEvent).toHaveBeenCalledWith('whatsapp_click', {
        placement: key,
        context: data.context,
      });
    });
  });
});
