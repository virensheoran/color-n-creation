import { describe, expect, it } from 'vitest';
import { FLUTE_SHAPES, pointsForShape } from './flutes';

function parseNumbers(d: string): number[] {
  return d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
}

function parsePoints(d: string): Array<[number, number]> {
  const nums = parseNumbers(d);
  const points: Array<[number, number]> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) points.push([nums[i], nums[i + 1]]);
  return points;
}

describe('FLUTE_SHAPES', () => {
  it('orders A, B and E from thickest and deepest to thinnest', () => {
    expect(FLUTE_SHAPES.A.amplitude).toBeGreaterThan(FLUTE_SHAPES.B.amplitude);
    expect(FLUTE_SHAPES.B.amplitude).toBeGreaterThan(FLUTE_SHAPES.E.amplitude);

    expect(FLUTE_SHAPES.A.gap).toBeGreaterThan(FLUTE_SHAPES.B.gap);
    expect(FLUTE_SHAPES.B.gap).toBeGreaterThan(FLUTE_SHAPES.E.gap);

    expect(FLUTE_SHAPES.A.wavelength).toBeGreaterThan(FLUTE_SHAPES.B.wavelength);
    expect(FLUTE_SHAPES.B.wavelength).toBeGreaterThan(FLUTE_SHAPES.E.wavelength);

    expect(FLUTE_SHAPES.A.lineThickness).toBeGreaterThan(FLUTE_SHAPES.E.lineThickness);
  });

  it('keeps every shape inside the 220-high diagram', () => {
    (['A', 'B', 'E'] as const).forEach((id) => {
      const shape = FLUTE_SHAPES[id];
      expect(shape.gap).toBeLessThanOrEqual(200);
      expect(shape.amplitude).toBeLessThan(shape.gap / 2);
    });
  });
});

describe('pointsForShape', () => {
  it('draws a centred flute wave and liner paths that stay inside the view box', () => {
    (['A', 'B', 'E'] as const).forEach((id) => {
      const shape = FLUTE_SHAPES[id];
      const paths = pointsForShape(shape);

      expect(paths.flutePath.startsWith('M')).toBe(true);
      expect(paths.topPath.startsWith('M')).toBe(true);
      expect(paths.bottomPath.startsWith('M')).toBe(true);

      const points = parsePoints(paths.flutePath);
      expect(points.length).toBeGreaterThan(40);

      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      expect(Math.min(...xs)).toBe(0);
      expect(Math.max(...xs)).toBe(600);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...ys)).toBeLessThanOrEqual(220);

      // Centred vertically around the middle of the view box.
      expect((Math.min(...ys) + Math.max(...ys)) / 2).toBeCloseTo(110, 1);
      // Crest-to-trough spans twice the amplitude.
      expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(shape.amplitude * 2, 1);

      // Liners sit outside the wave crests and inside the canvas.
      expect(paths.topY).toBeLessThan(Math.min(...ys));
      expect(paths.bottomY).toBeGreaterThan(Math.max(...ys));
      expect(paths.topY).toBeGreaterThan(0);
      expect(paths.bottomY).toBeLessThan(220);

      // Liner paths carry the same geometry as topY / bottomY.
      expect(parseNumbers(paths.topPath)).toContain(Math.round(paths.topY * 100) / 100);
      expect(parseNumbers(paths.bottomPath)).toContain(Math.round(paths.bottomY * 100) / 100);
    });
  });

  it('returns identical paths for repeated calls and maps into custom sizes', () => {
    const first = pointsForShape(FLUTE_SHAPES.B);
    const second = pointsForShape(FLUTE_SHAPES.B);
    expect(second).toEqual(first);

    const wide = pointsForShape(FLUTE_SHAPES.E, 300, 100);
    const points = parsePoints(wide.flutePath);
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    expect(Math.min(...xs)).toBe(0);
    expect(Math.max(...xs)).toBe(300);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
    expect((Math.min(...ys) + Math.max(...ys)) / 2).toBeCloseTo(50, 1);
  });
});
