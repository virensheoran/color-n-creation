import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { MobileActionBar } from './MobileActionBar';

let gtag: Mock<(...args: unknown[]) => void>;
const INNER_HEIGHT = 800;

function setViewport(scrollY: number, innerHeight = INNER_HEIGHT) {
  Object.defineProperty(window, 'scrollY', { value: scrollY, writable: true, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: innerHeight, writable: true, configurable: true });
}

function scrollTo(scrollY: number) {
  act(() => {
    setViewport(scrollY);
    window.dispatchEvent(new Event('scroll'));
  });
}

const pastHero = Math.ceil(INNER_HEIGHT * 0.72) + 10;

beforeEach(() => {
  gtag = vi.fn<(...args: unknown[]) => void>();
  window.gtag = gtag;
  setViewport(0);
});

afterEach(() => {
  delete window.gtag;
});

describe('MobileActionBar', () => {
  it('starts hidden at the top of the page and reveals after the hero threshold', async () => {
    render(<MobileActionBar />);
    const bar = screen.getByTestId('mobile-action-bar');
    expect(bar).toHaveAttribute('data-visible', 'false');
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    expect(bar).toHaveAttribute('inert');

    scrollTo(pastHero);
    await waitFor(() => expect(bar).toHaveAttribute('data-visible', 'true'));
    expect(bar).not.toHaveAttribute('aria-hidden');
    expect(bar).not.toHaveAttribute('inert');

    scrollTo(0);
    await waitFor(() => expect(bar).toHaveAttribute('data-visible', 'false'));
  });

  it('offers tracked Call and WhatsApp links with the mobile_bar placement', async () => {
    const user = userEvent.setup();
    render(<MobileActionBar />);
    scrollTo(pastHero);
    const bar = screen.getByTestId('mobile-action-bar');
    await waitFor(() => expect(bar).toHaveAttribute('data-visible', 'true'));

    const call = screen.getByRole('link', { name: 'Call' });
    expect(call).toHaveAttribute('href', 'tel:+919650158371');
    expect(call).toHaveAttribute('data-placement', 'mobile_bar');
    expect(call).toHaveAttribute('data-cta', 'call');

    const whatsapp = screen.getByRole('link', { name: /^WhatsApp/i });
    expect(whatsapp).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');
    expect(whatsapp).toHaveAttribute('data-placement', 'mobile_bar');

    await user.click(whatsapp);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', {
      placement: 'mobile_bar',
      context: 'general',
    });
    gtag.mockClear();
    await user.click(call);
    expect(gtag).toHaveBeenCalledWith('event', 'call_click', { placement: 'mobile_bar' });
  });

  it('stays hidden while the menu is open', async () => {
    render(<MobileActionBar hidden />);
    scrollTo(pastHero);
    const bar = screen.getByTestId('mobile-action-bar');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(bar).toHaveAttribute('data-visible', 'false');
    expect(bar).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('FloatingWhatsApp', () => {
  it('waits until past the hero, then shows a tracked floating WhatsApp CTA', async () => {
    const user = userEvent.setup();
    render(<FloatingWhatsApp />);
    const float = screen.getByTestId('floating-whatsapp');
    expect(float).toHaveAttribute('data-visible', 'false');
    expect(float).toHaveAttribute('aria-hidden', 'true');
    expect(float).toHaveAttribute('inert');

    scrollTo(pastHero);
    await waitFor(() => expect(float).toHaveAttribute('data-visible', 'true'));

    const link = screen.getByRole('link', { name: /Chat on WhatsApp/i });
    expect(link).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('data-placement', 'floating');

    await user.click(link);
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', {
      placement: 'floating',
      context: 'general',
    });
  });

  it('stays hidden when suppressed', async () => {
    render(<FloatingWhatsApp hidden />);
    scrollTo(pastHero);
    const float = screen.getByTestId('floating-whatsapp');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(float).toHaveAttribute('data-visible', 'false');
  });
});
