import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { PROCESS } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { Process } from './Process';

vi.mock('../lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Process', () => {
  it('anchors the process section with its joined heading and lead', () => {
    render(<Process />);
    const section = document.getElementById('process');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'process-title');

    const heading = screen.getByRole('heading', { level: 2, name: PROCESS.title });
    expect(heading).toHaveAttribute('id', 'process-title');
    expect(screen.getByText(PROCESS.lead)).toBeInTheDocument();
    expect(screen.getByText(PROCESS.kicker)).toBeInTheDocument();
  });

  it('lists the four steps in order with labels, verbs, titles and bodies', () => {
    const { container } = render(<Process />);
    const section = document.getElementById('process') as HTMLElement;
    const items = within(section).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(PROCESS.steps.map((step) => step.step)).toEqual(['01', '02', '03', '04']);

    PROCESS.steps.forEach((step, index) => {
      const item = items[index];
      expect(within(item).getByText(`Step ${step.step}`)).toBeInTheDocument();
      expect(within(item).getByText(step.verb)).toBeInTheDocument();
      expect(within(item).getByRole('heading', { level: 3, name: step.title })).toBeInTheDocument();
      expect(within(item).getByText(step.body)).toBeInTheDocument();
    });

    // The decorative corrugated timeline is hidden from assistive tech.
    const track = container.querySelector('[data-process-track]');
    expect(track).not.toBeNull();
    expect(track).toHaveAttribute('aria-hidden', 'true');
  });

  it('sends the process CTA to WhatsApp and tracks it', async () => {
    const user = userEvent.setup();
    render(<Process />);

    const cta = screen.getByRole('link', { name: /Start your order on WhatsApp/ });
    expect(cta).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(cta).toHaveAttribute('data-placement', 'process');

    await user.click(cta);
    expect(trackEvent).toHaveBeenCalledWith('whatsapp_click', {
      placement: 'process',
      context: 'general',
    });
  });
});
