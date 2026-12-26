import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HERO, PRINTED } from '../data/content';
import { SplitWords, accessibleText, splitPartsIntoWords } from './SplitWords';

const originalMatchMedia = window.matchMedia;

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce') ? reduced : !reduced,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe('SplitWords helpers', () => {
  it('splits parts into words while keeping each part class', () => {
    const words = splitPartsIntoWords(HERO.headlineParts);
    expect(words.map((w) => w.text)).toEqual([
      'Built',
      'to',
      'protect.',
      'Printed',
      'to',
      'be',
      'remembered.',
    ]);
    expect(words.at(-1)?.className).toBe('accent-red');
    expect(words[0].className).toBe('');
  });

  it('normalises accessible text', () => {
    expect(accessibleText(HERO.headlineParts)).toBe('Built to protect. Printed to be remembered.');
    expect(accessibleText([{ text: '  Too   many ' }, { text: 'spaces. ' }])).toBe('Too many spaces.');
  });
});

describe('SplitWords component', () => {
  it('exposes the full headline as the heading accessible name', () => {
    mockReducedMotion(true);
    render(<SplitWords as="h2" parts={HERO.headlineParts} />);
    const heading = screen.getByRole('heading', { level: 2, name: 'Built to protect. Printed to be remembered.' });
    expect(heading).toHaveAttribute('aria-label', 'Built to protect. Printed to be remembered.');
  });

  it('renders every word inside an aria-hidden overflow mask', () => {
    mockReducedMotion(true);
    const { container } = render(<SplitWords as="h1" id="hero-title" parts={HERO.headlineParts} className="hero-title" />);
    const h1 = container.querySelector('h1#hero-title');
    expect(h1).not.toBeNull();
    expect(h1).toHaveClass('hero-title');
    const words = container.querySelectorAll('[data-word]');
    expect(Array.from(words).map((w) => w.textContent)).toEqual([
      'Built',
      'to',
      'protect.',
      'Printed',
      'to',
      'be',
      'remembered.',
    ]);
    expect(words[words.length - 1]).toHaveClass('accent-red');
    for (const word of Array.from(words)) {
      const mask = word.parentElement!;
      expect(mask).toHaveAttribute('aria-hidden', 'true');
      expect(mask.className).toContain('overflow-hidden');
    }
  });

  it('renders visible words with no animation styles under reduced motion', () => {
    mockReducedMotion(true);
    const { container } = render(<SplitWords parts={PRINTED.headlineParts} />);
    const heading = container.querySelector('h2');
    expect(heading?.getAttribute('style')).toBeNull();
    for (const word of Array.from(container.querySelectorAll<HTMLElement>('[data-word]'))) {
      expect(word.style.transform).toBe('');
      expect(word.style.opacity).toBe('');
    }
  });

  it('renders a p element when requested', () => {
    mockReducedMotion(true);
    const { container } = render(<SplitWords as="p" parts={[{ text: 'Simple line.' }]} />);
    expect(container.querySelector('p')?.getAttribute('aria-label')).toBe('Simple line.');
  });

  it('animates without throwing when motion is allowed (intro and scroll modes)', () => {
    mockReducedMotion(false);
    const { container, unmount } = render(
      <>
        <SplitWords as="h1" parts={HERO.headlineParts} mode="intro" delay={0.2} />
        <SplitWords as="h2" parts={PRINTED.headlineParts} mode="scroll" start="top 80%" />
      </>,
    );
    expect(container.querySelectorAll('[data-word]')).toHaveLength(15);
    expect(() => unmount()).not.toThrow();
  });
});
