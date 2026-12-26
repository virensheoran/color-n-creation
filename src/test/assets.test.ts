import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const pub = (p: string) => resolve(process.cwd(), 'public', p);

const meta = (p: string) => sharp(pub(p)).metadata();

describe('brand logo outputs', () => {
  it('writes a trimmed transparent full logo at height 320', async () => {
    expect(existsSync(pub('logo/logo-full.png'))).toBe(true);
    const m = await meta('logo/logo-full.png');
    expect(m.height).toBe(320);
    expect(m.width).toBeGreaterThan(280);
    expect(m.width).toBeLessThan(460);
    expect(m.hasAlpha).toBe(true);
  });

  it('writes a square transparent logo mark', async () => {
    const m = await meta('logo/logo-mark.png');
    expect(m.width).toBe(512);
    expect(m.height).toBe(512);
    expect(m.hasAlpha).toBe(true);
  });
});

describe('favicons', () => {
  it('writes favicon files at the expected sizes', async () => {
    for (const [file, size] of [
      ['favicon-32.png', 32],
      ['favicon-192.png', 192],
      ['favicon-512.png', 512],
      ['apple-touch-icon.png', 180],
    ] as const) {
      expect(existsSync(pub(file))).toBe(true);
      const m = await meta(file);
      expect([m.width, m.height]).toEqual([size, size]);
    }
    expect(existsSync(pub('favicon.ico'))).toBe(true);
  });
});

describe('product stills and social image', () => {
  it('writes optimised webp stills at display resolution', async () => {
    const expected: Record<string, [number, number]> = {
      'images/hero-poster.webp': [1400, 1050],
      'images/printed-boxes.webp': [1200, 1500],
      'images/laminated-closeup.webp': [1000, 1000],
      'images/plain-cartons.webp': [1400, 1050],
      'images/sheets-flutes.webp': [1400, 1050],
    };
    for (const [file, [w, h]] of Object.entries(expected)) {
      expect(existsSync(pub(file))).toBe(true);
      const m = await meta(file);
      expect(m.format).toBe('webp');
      expect([m.width, m.height]).toEqual([w, h]);
    }
  });

  it('writes a 1200x630 JPEG social card', async () => {
    const m = await meta('og-image.jpg');
    expect(m.format).toBe('jpeg');
    expect([m.width, m.height]).toEqual([1200, 630]);
  });
});
