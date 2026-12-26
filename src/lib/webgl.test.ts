import { afterEach, describe, expect, it, vi } from 'vitest';
import { supportsWebGL } from './webgl';

type GetContext = typeof HTMLCanvasElement.prototype.getContext;

let spy: ReturnType<typeof vi.spyOn> | null = null;

function mockContext(impl: (type: string) => unknown) {
  spy = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(impl as unknown as GetContext);
}

afterEach(() => {
  spy?.mockRestore();
  spy = null;
});

describe('supportsWebGL', () => {
  it('returns false when no context can be created', () => {
    mockContext(() => null);
    expect(supportsWebGL()).toBe(false);
  });

  it('returns true when webgl2 is available', () => {
    mockContext((type) => (type === 'webgl2' ? {} : null));
    expect(supportsWebGL()).toBe(true);
  });

  it('falls back to webgl1 when webgl2 is unavailable', () => {
    mockContext((type) => (type === 'webgl' ? {} : null));
    expect(supportsWebGL()).toBe(true);
  });

  it('returns false when getContext throws', () => {
    mockContext(() => {
      throw new Error('blocked');
    });
    expect(supportsWebGL()).toBe(false);
  });
});
