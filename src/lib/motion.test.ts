import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type LenisStub = {
  opts: Record<string, unknown>;
  raf: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
  on: ReturnType<typeof vi.fn>;
  off: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  scrollTo: ReturnType<typeof vi.fn>;
};

const hoisted = vi.hoisted(() => ({ instances: [] as LenisStub[] }));

vi.mock('lenis', () => ({
  default: class MockLenis {
    opts: Record<string, unknown>;
    raf = vi.fn();
    destroy = vi.fn();
    on = vi.fn();
    off = vi.fn();
    stop = vi.fn();
    start = vi.fn();
    scrollTo = vi.fn();
    constructor(opts: Record<string, unknown>) {
      this.opts = opts;
      hoisted.instances.push(this as unknown as LenisStub);
    }
  },
}));

import { gsap } from 'gsap';
import { initSmoothScroll, prefersReducedMotion, scrollToSection, setScrollLock } from './motion';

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

beforeEach(() => {
  hoisted.instances.length = 0;
  document.body.innerHTML = '';
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
});

describe('prefersReducedMotion', () => {
  it('reads the reduced-motion media query', () => {
    mockReducedMotion(true);
    expect(prefersReducedMotion()).toBe(true);
    mockReducedMotion(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns false when matchMedia is missing', () => {
    // @ts-expect-error simulating an old browser
    window.matchMedia = undefined;
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('initSmoothScroll', () => {
  it('is a no-op under reduced motion', () => {
    mockReducedMotion(true);
    const cleanup = initSmoothScroll();
    expect(hoisted.instances).toHaveLength(0);
    expect(() => cleanup()).not.toThrow();
  });

  it('boots one Lenis instance on the GSAP ticker and cleans up', () => {
    mockReducedMotion(false);
    const add = vi.spyOn(gsap.ticker, 'add');
    const remove = vi.spyOn(gsap.ticker, 'remove');

    const cleanup = initSmoothScroll();
    expect(hoisted.instances).toHaveLength(1);
    const instance = hoisted.instances[0];
    expect(instance.opts).toMatchObject({ lerp: 0.1 });
    expect(instance.on).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(add).toHaveBeenCalled();
    expect(history.scrollRestoration).toBe('manual');

    // GSAP / ScrollTrigger may add its own ticker listeners; find ours by behaviour.
    const raf = add.mock.calls
      .map((c) => c[0] as (time: number) => void)
      .find((fn) => {
        instance.raf.mockClear();
        fn(1.5);
        return instance.raf.mock.calls.some((c) => c[0] === 1500);
      });
    expect(raf).toBeDefined();

    cleanup();
    expect(instance.destroy).toHaveBeenCalledTimes(1);
    expect(instance.off).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(remove).toHaveBeenCalledWith(raf);

    cleanup();
    expect(instance.destroy).toHaveBeenCalledTimes(1);
  });

  it('scrolls to sections through Lenis while active, then falls back to native', () => {
    mockReducedMotion(false);
    const section = document.createElement('div');
    section.id = 'products';
    section.scrollIntoView = vi.fn();
    document.body.appendChild(section);

    const cleanup = initSmoothScroll();
    const instance = hoisted.instances[0];

    scrollToSection('#products');
    expect(instance.scrollTo).toHaveBeenCalledTimes(1);
    expect(instance.scrollTo).toHaveBeenCalledWith(section, expect.objectContaining({ offset: -72 }));
    expect(section.scrollIntoView).not.toHaveBeenCalled();

    setScrollLock(true);
    expect(instance.stop).toHaveBeenCalledTimes(1);
    setScrollLock(false);
    expect(instance.start).toHaveBeenCalledTimes(1);

    cleanup();
    scrollToSection('#products');
    expect(section.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
  });

  it('ignores unknown sections and setScrollLock without an engine', () => {
    mockReducedMotion(false);
    expect(() => scrollToSection('#nope')).not.toThrow();
    expect(() => setScrollLock(true)).not.toThrow();
  });
});

describe('scrollToSection with reduced motion', () => {
  it('jumps natively without smooth scrolling', () => {
    const section = document.createElement('div');
    section.id = 'contact';
    section.scrollIntoView = vi.fn();
    document.body.appendChild(section);
    mockReducedMotion(true);

    scrollToSection('#contact');
    expect(hoisted.instances).toHaveLength(0);
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });
});
