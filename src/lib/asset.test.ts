import { describe, expect, it } from 'vitest';
import { withBase } from './asset';

describe('withBase', () => {
  it('keeps public asset paths unchanged at the default root base', () => {
    expect(withBase('/logo/logo-mark.png')).toBe('/logo/logo-mark.png');
    expect(withBase('/images/hero-poster.webp')).toBe('/images/hero-poster.webp');
  });

  it('prefixes root-relative and relative paths with a subpath base', () => {
    expect(withBase('/logo/logo-mark.png', '/color-n-creation/')).toBe('/color-n-creation/logo/logo-mark.png');
    expect(withBase('images/hero-poster.webp', '/color-n-creation')).toBe(
      '/color-n-creation/images/hero-poster.webp',
    );
  });
});
