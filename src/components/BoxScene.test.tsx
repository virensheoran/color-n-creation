import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BoxSceneCallbacks } from '../three/boxScene';
import { BoxScene } from './BoxScene';

const initMock = vi.hoisted(() => vi.fn());

vi.mock('../three/boxScene', () => ({ initBoxScene: initMock }));

type GetContext = typeof HTMLCanvasElement.prototype.getContext;

const originalMatchMedia = window.matchMedia;
let contextSpy: ReturnType<typeof vi.spyOn>;
let reduceMotion = false;

function stubMatchMedia() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion: reduce') ? reduceMotion : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function mockWebGL(available: boolean) {
  contextSpy.mockImplementation(((type: string) =>
    available && (type === 'webgl2' || type === 'webgl') ? {} : null) as unknown as GetContext);
}

beforeEach(() => {
  reduceMotion = false;
  initMock.mockReset();
  stubMatchMedia();
  contextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
  mockWebGL(false);
});

afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
  contextSpy.mockRestore();
});

describe('BoxScene', () => {
  it('shows the eager poster fallback and no canvas when WebGL is unavailable', () => {
    const { container } = render(
      <BoxScene posterSrc="/images/hero-poster.webp" posterAlt="Open printed corrugated box" />,
    );
    const root = container.querySelector('[data-box-scene-root]');
    expect(root).toHaveAttribute('data-mode', 'fallback');
    expect(container.querySelector('[data-box-scene="fallback"]')).not.toBeNull();
    expect(container.querySelector('canvas')).toBeNull();

    const img = screen.getByAltText('Open printed corrugated box');
    expect(img).toHaveAttribute('src', '/images/hero-poster.webp');
    expect(img).toHaveAttribute('width', '1400');
    expect(img).toHaveAttribute('height', '1050');
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(initMock).not.toHaveBeenCalled();
  });

  it('never mounts WebGL when the visitor prefers reduced motion, even if WebGL exists', () => {
    reduceMotion = true;
    mockWebGL(true);
    const { container } = render(<BoxScene posterAlt="Open printed corrugated box" />);

    const root = container.querySelector('[data-box-scene-root]');
    expect(root).toHaveAttribute('data-mode', 'fallback');
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.getByAltText('Open printed corrugated box')).toBeInTheDocument();
    expect(initMock).not.toHaveBeenCalled();
  });

  it('sits in loading state with the poster, then falls back if WebGL init rejects', async () => {
    mockWebGL(true);
    initMock.mockRejectedValueOnce(new Error('WebGL init failed'));
    const { container } = render(<BoxScene posterAlt="Open printed corrugated box" />);

    const root = container.querySelector('[data-box-scene-root]');
    expect(root).toHaveAttribute('data-mode', 'loading');
    expect(screen.getByAltText('Open printed corrugated box')).toBeInTheDocument();

    await waitFor(() => expect(root).toHaveAttribute('data-mode', 'fallback'));
    expect(initMock).toHaveBeenCalledTimes(1);
    const passedCanvas = initMock.mock.calls[0]?.[0] as HTMLCanvasElement | undefined;
    expect(passedCanvas).toBeInstanceOf(HTMLCanvasElement);
    expect(passedCanvas).toHaveAttribute('data-box-scene', 'webgl');
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.getByAltText('Open printed corrugated box')).toBeInTheDocument();
  });

  it('swaps to the live canvas when ready, reverts on context loss and cleans up on unmount', async () => {
    mockWebGL(true);
    let callbacks: BoxSceneCallbacks | undefined;
    const cleanupScene = vi.fn();
    initMock.mockImplementationOnce((_canvas: HTMLCanvasElement, cbs: BoxSceneCallbacks) => {
      callbacks = cbs;
      return Promise.resolve(cleanupScene);
    });

    const { container, unmount } = render(<BoxScene posterAlt="Open printed corrugated box" />);
    await waitFor(() => expect(initMock).toHaveBeenCalledTimes(1));
    expect(typeof callbacks?.onReady).toBe('function');
    expect(typeof callbacks?.onContextLost).toBe('function');

    act(() => callbacks?.onReady?.());
    await waitFor(() =>
      expect(container.querySelector('[data-box-scene-root]')).toHaveAttribute('data-mode', 'webgl'),
    );
    expect(screen.queryByAltText('Open printed corrugated box')).toBeNull();
    expect(container.querySelector('canvas[data-box-scene="webgl"]')).not.toBeNull();
    expect(cleanupScene).not.toHaveBeenCalled();

    act(() => callbacks?.onContextLost?.());
    await waitFor(() =>
      expect(container.querySelector('[data-box-scene-root]')).toHaveAttribute('data-mode', 'fallback'),
    );
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.getByAltText('Open printed corrugated box')).toBeInTheDocument();

    unmount();
    expect(cleanupScene).toHaveBeenCalledTimes(1);
  });

  it('defers cleanup of an init that resolves after unmount', async () => {
    mockWebGL(true);
    let resolveInit: ((fn: () => void) => void) | undefined;
    const cleanupScene = vi.fn();
    initMock.mockImplementationOnce(
      () =>
        new Promise<() => void>((resolve) => {
          resolveInit = resolve;
        }),
    );

    const { unmount } = render(<BoxScene posterAlt="Open printed corrugated box" />);
    await waitFor(() => expect(initMock).toHaveBeenCalledTimes(1));
    unmount();
    act(() => resolveInit?.(cleanupScene));
    await waitFor(() => expect(cleanupScene).toHaveBeenCalledTimes(1));
  });
});
