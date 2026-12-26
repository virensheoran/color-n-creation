import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { FLUTE_GUIDE, FLUTES, type FluteId } from '../data/content';
import { trackEvent } from '../lib/analytics';
import { FluteGuide } from './FluteGuide';

vi.mock('../lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function flute(id: FluteId) {
  const found = FLUTES.find((item) => item.id === id);
  if (!found) throw new Error(`missing flute ${id}`);
  return found;
}

describe('FluteGuide', () => {
  it('anchors the flute guide with its heading, lead and disclaimer', () => {
    render(<FluteGuide />);
    const section = document.getElementById('flutes');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'flutes-title');

    const heading = screen.getByRole('heading', { level: 2, name: 'Three flutes. Three different jobs.' });
    expect(heading).toHaveAttribute('id', 'flutes-title');
    expect(screen.getByText(FLUTE_GUIDE.lead)).toBeInTheDocument();
    expect(screen.getByText(FLUTE_GUIDE.disclaimer)).toBeInTheDocument();
  });

  it('renders three tabs with B selected by default and its panel content', () => {
    render(<FluteGuide />);
    const tablist = screen.getByRole('tablist', { name: 'Flute types' });
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs.map((tab) => tab.id)).toEqual(['flute-tab-A', 'flute-tab-B', 'flute-tab-E']);
    tabs.forEach((tab) => {
      expect(tab).toHaveAttribute('aria-controls', `flute-panel-${tab.id.split('-').pop()}`);
    });

    const b = screen.getByRole('tab', { name: /B Flute/ });
    expect(b).toHaveAttribute('aria-selected', 'true');
    expect(b).toHaveAttribute('tabindex', '0');
    const a = screen.getByRole('tab', { name: /A Flute/ });
    expect(a).toHaveAttribute('aria-selected', 'false');
    expect(a).toHaveAttribute('tabindex', '-1');

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'flute-panel-B');
    expect(panel).toHaveAttribute('aria-labelledby', 'flute-tab-B');
    expect(within(panel).getByText(flute('B').body)).toBeInTheDocument();
    expect(within(panel).getByText(flute('B').tag)).toBeInTheDocument();
    expect(within(panel).getByText(flute('B').bestFor)).toBeInTheDocument();
    expect(within(panel).getByText(flute('B').thickness)).toBeInTheDocument();

    const diagram = within(panel).getByRole('img', { name: 'B flute cross-section diagram' });
    expect(diagram).toHaveAttribute('data-flute', 'B');
  });

  it('switches tab, panel content and diagram when another flute is clicked', async () => {
    const user = userEvent.setup();
    render(<FluteGuide />);

    await user.click(screen.getByRole('tab', { name: /E Flute/ }));

    const e = screen.getByRole('tab', { name: /E Flute/ });
    const b = screen.getByRole('tab', { name: /B Flute/ });
    expect(e).toHaveAttribute('aria-selected', 'true');
    expect(e).toHaveAttribute('tabindex', '0');
    expect(b).toHaveAttribute('aria-selected', 'false');
    expect(b).toHaveAttribute('tabindex', '-1');

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'flute-panel-E');
    expect(panel).toHaveAttribute('aria-labelledby', 'flute-tab-E');
    expect(within(panel).getByText(flute('E').body)).toBeInTheDocument();
    expect(within(panel).getByText(flute('E').tag)).toBeInTheDocument();
    expect(within(panel).getByText(flute('E').bestFor)).toBeInTheDocument();
    expect(within(panel).getByText(flute('E').thickness)).toBeInTheDocument();
    expect(within(panel).queryByText(flute('B').body)).toBeNull();

    const diagram = within(panel).getByRole('img', { name: 'E flute cross-section diagram' });
    expect(diagram).toHaveAttribute('data-flute', 'E');
  });

  it('supports ArrowRight, ArrowLeft with wrap, Home and End keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<FluteGuide />);
    const tab = (pattern: RegExp) => screen.getByRole('tab', { name: pattern });

    tab(/B Flute/).focus();
    await user.keyboard('{ArrowRight}');
    expect(tab(/E Flute/)).toHaveAttribute('aria-selected', 'true');
    expect(tab(/E Flute/)).toHaveFocus();

    // ArrowRight wraps from E back to A.
    await user.keyboard('{ArrowRight}');
    expect(tab(/A Flute/)).toHaveAttribute('aria-selected', 'true');
    expect(tab(/A Flute/)).toHaveFocus();

    // ArrowLeft wraps from A round to E.
    await user.keyboard('{ArrowLeft}');
    expect(tab(/E Flute/)).toHaveAttribute('aria-selected', 'true');
    expect(tab(/E Flute/)).toHaveFocus();

    await user.keyboard('{Home}');
    expect(tab(/A Flute/)).toHaveAttribute('aria-selected', 'true');
    expect(tab(/A Flute/)).toHaveFocus();

    await user.keyboard('{End}');
    expect(tab(/E Flute/)).toHaveAttribute('aria-selected', 'true');
    expect(tab(/E Flute/)).toHaveFocus();
  });

  it('ends on the final choice after rapid switches and tracks the WhatsApp CTA', async () => {
    const user = userEvent.setup();
    render(<FluteGuide />);

    await user.click(screen.getByRole('tab', { name: /A Flute/ }));
    await user.click(screen.getByRole('tab', { name: /E Flute/ }));
    await user.click(screen.getByRole('tab', { name: /B Flute/ }));
    expect(screen.getByRole('tab', { name: /B Flute/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'flute-panel-B');
    expect(
      within(screen.getByRole('tabpanel')).getByRole('img', { name: 'B flute cross-section diagram' }),
    ).toHaveAttribute('data-flute', 'B');

    const cta = screen.getByRole('link', { name: /^Not sure which flute fits\? Ask on WhatsApp/ });
    expect(cta).toHaveAttribute('href', getWhatsAppUrl('flute'));
    expect(cta).toHaveAttribute('data-placement', 'flute');
    await user.click(cta);
    expect(trackEvent).toHaveBeenCalledWith('whatsapp_click', {
      placement: 'flute',
      context: 'flute',
    });
  });
});
