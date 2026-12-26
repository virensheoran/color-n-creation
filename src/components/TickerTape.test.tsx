import { act, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TICKER_ITEMS } from '../data/content';
import { TickerTape } from './TickerTape';

const originalHidden = Object.getOwnPropertyDescriptor(document, 'hidden');

afterEach(() => {
  if (originalHidden) Object.defineProperty(document, 'hidden', originalHidden);
  document.dispatchEvent(new Event('visibilitychange'));
});

describe('TickerTape', () => {
  it('renders all eight capabilities as an accessible list inside a labelled region', () => {
    render(<TickerTape />);
    const region = screen.getByRole('region', { name: 'What we make' });
    const list = within(region).getByRole('list');
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(TICKER_ITEMS.length);
    expect(items.map((li) => li.textContent)).toEqual([...TICKER_ITEMS]);
  });

  it('duplicates the ribbon visually with an aria-hidden copy for the seamless loop', () => {
    render(<TickerTape />);
    const region = screen.getByRole('region', { name: 'What we make' });
    const visible = Array.from(region.querySelectorAll('ul:not([aria-hidden]) li'));
    const duplicate = region.querySelector('ul[aria-hidden="true"]');

    expect(visible).toHaveLength(TICKER_ITEMS.length);
    expect(duplicate).not.toBeNull();
    expect(duplicate?.getAttribute('aria-hidden')).toBe('true');
    expect(duplicate?.querySelectorAll('li')).toHaveLength(TICKER_ITEMS.length);
    for (const item of TICKER_ITEMS) {
      expect(within(region).getAllByText(item)).toHaveLength(2);
    }
  });

  it('pauses while the tab is hidden and resumes when visible again', () => {
    render(<TickerTape />);
    const region = screen.getByRole('region', { name: 'What we make' });
    expect(region).toHaveAttribute('data-paused', 'false');

    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(region).toHaveAttribute('data-paused', 'true');

    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(region).toHaveAttribute('data-paused', 'false');
  });
});
