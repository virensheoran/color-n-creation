import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { getWhatsAppUrl } from '../data/company';
import { NAV_LINKS } from '../data/content';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';

let gtag: Mock<(...args: unknown[]) => void>;
const originalScrollIntoView = Element.prototype.scrollIntoView;

function setViewport(scrollY: number, innerHeight = 800) {
  Object.defineProperty(window, 'scrollY', { value: scrollY, writable: true, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: innerHeight, writable: true, configurable: true });
}

function scrollTo(scrollY: number) {
  act(() => {
    setViewport(scrollY);
    window.dispatchEvent(new Event('scroll'));
  });
}

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Header menuOpen={open} onToggleMenu={() => setOpen((v) => !v)} />
      <MobileMenu open={open} onClose={() => setOpen(false)} />
      <div id="top" />
      <div id="products" />
      <div id="contact" />
    </>
  );
}

beforeEach(() => {
  gtag = vi.fn<(...args: unknown[]) => void>();
  window.gtag = gtag;
  setViewport(0);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete window.gtag;
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

describe('Header', () => {
  it('renders the logo link, five primary nav links and the header contact CTAs', () => {
    render(<Harness />);
    const banner = screen.getByRole('banner');

    const logo = within(banner).getByRole('link', { name: /Color N Creation Packaging/i });
    expect(logo).toHaveAttribute('href', '#top');
    expect(logo).toHaveTextContent('Color N Creation');
    expect(logo).toHaveTextContent('Packaging Pvt. Ltd.');

    const nav = within(banner).getByRole('navigation', { name: 'Primary' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(NAV_LINKS.map((l) => l.href));
    expect(links.map((l) => l.textContent)).toEqual(NAV_LINKS.map((l) => l.label));

    const call = within(banner).getByRole('link', { name: /Call 96501 58371/i });
    expect(call).toHaveAttribute('href', 'tel:+919650158371');

    const whatsapp = within(banner).getByRole('link', { name: /^WhatsApp/i });
    expect(whatsapp).toHaveAttribute('href', getWhatsAppUrl('general'));
    expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('tracks header WhatsApp and Call clicks with the header placement', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('link', { name: /^WhatsApp/i }));
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', {
      placement: 'header',
      context: 'general',
    });

    gtag.mockClear();
    await user.click(screen.getByRole('link', { name: /Call 96501 58371/i }));
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'call_click', { placement: 'header' });
  });

  it('toggles data-scrolled and the Call CTA tone once scrolled past the threshold', async () => {
    const { container } = render(<Harness />);
    const header = container.querySelector('header');
    expect(header).not.toBeNull();
    expect(header).toHaveAttribute('data-scrolled', 'false');

    scrollTo(120);
    await waitFor(() => expect(header).toHaveAttribute('data-scrolled', 'true'));
    expect(screen.getByRole('link', { name: /Call 96501 58371/i })).toHaveAttribute(
      'data-variant',
      'ghost',
    );

    scrollTo(4);
    await waitFor(() => expect(header).toHaveAttribute('data-scrolled', 'false'));
    expect(screen.getByRole('link', { name: /Call 96501 58371/i })).toHaveAttribute(
      'data-variant',
      'outline',
    );
  });

  it('smooth-navigates from the logo and primary nav links', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const scrollIntoView = Element.prototype.scrollIntoView as Mock;

    await user.click(screen.getByRole('link', { name: /Color N Creation Packaging/i }));
    expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));

    await user.click(screen.getByRole('link', { name: 'Contact' }));
    expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
  });
});

describe('MobileMenu', () => {
  it('opens from the header toggle as a modal dialog and moves focus to the first nav link', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'mobile-menu');
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toHaveAttribute('id', 'mobile-menu');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    const nav = within(dialog).getByRole('navigation', { name: 'Mobile' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(NAV_LINKS.map((l) => l.href));
    expect(links[0]).toHaveFocus();

    expect(within(dialog).getByRole('link', { name: /^WhatsApp us/i })).toHaveAttribute(
      'href',
      getWhatsAppUrl('general'),
    );
    expect(within(dialog).getByRole('link', { name: /Call \+91 96501 58371/i })).toHaveAttribute(
      'href',
      'tel:+919650158371',
    );
  });

  it('closes on Escape and returns focus to the toggle', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    await user.click(toggle);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes from the close button', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    await user.click(toggle);
    const dialog = screen.getByRole('dialog', { name: 'Menu' });

    await user.click(within(dialog).getByRole('button', { name: 'Close menu' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it('closes when a nav link is tapped and scrolls to that section', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const scrollIntoView = Element.prototype.scrollIntoView as Mock;
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog', { name: 'Menu' });

    await user.click(within(dialog).getByRole('link', { name: 'Contact' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' })),
    );
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    const items = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
    );
    const first = items[0];
    const last = items[items.length - 1];
    expect(items.length).toBeGreaterThan(4);

    last.focus();
    await user.tab();
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });
});
