import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Reveal } from './Reveal';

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

describe('Reveal', () => {
  it('renders its children and class name', () => {
    mockReducedMotion(true);
    render(
      <Reveal className="feature-card" as="section">
        <p>Printed in your colours</p>
      </Reveal>,
    );
    const text = screen.getByText('Printed in your colours');
    const section = text.closest('section');
    expect(section).not.toBeNull();
    expect(section).toHaveClass('feature-card');
  });

  it('leaves content visible (no inline opacity) by default with reduced motion', () => {
    mockReducedMotion(true);
    render(
      <Reveal>
        <span>Always visible</span>
      </Reveal>,
    );
    const wrapper = screen.getByText('Always visible').parentElement!;
    expect(wrapper.style.opacity).toBe('');
    expect(wrapper.style.visibility).toBe('');
  });

  it('leaves content visible when no-preference media does not match (no JS animation)', () => {
    mockReducedMotion(true);
    const { unmount } = render(
      <Reveal delay={0.15} y={36} once={false}>
        <span>Heading</span>
      </Reveal>,
    );
    expect(screen.getByText('Heading')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  it('initialises and cleans up scroll animations without errors when motion is allowed', () => {
    mockReducedMotion(false);
    const { unmount } = render(
      <Reveal delay={0.1} y={24}>
        <span>Animated block</span>
      </Reveal>,
    );
    expect(screen.getByText('Animated block')).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });
});
