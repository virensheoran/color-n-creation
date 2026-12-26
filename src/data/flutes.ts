import type { FluteId } from './content';

/**
 * Cross-section geometry for the three flute profiles we stock.
 * Amplitude / wavelength / gap are in the diagram's 600 × 220 user units.
 * `gap` is the clear distance between the inner faces of the two liners.
 */
export type FluteShape = {
  amplitude: number;
  wavelength: number;
  gap: number;
  lineThickness: number;
};

export const FLUTE_SHAPES: Record<FluteId, FluteShape> = {
  A: { amplitude: 44, wavelength: 150, gap: 118, lineThickness: 6.5 },
  B: { amplitude: 32, wavelength: 112, gap: 84, lineThickness: 4.5 },
  E: { amplitude: 20, wavelength: 76, gap: 52, lineThickness: 3 },
};

export type FlutePaths = {
  topY: number;
  bottomY: number;
  flutePath: string;
  topPath: string;
  bottomPath: string;
};

const round2 = (value: number) => Math.round(value * 100) / 100;
const SAMPLES_PER_CYCLE = 28;

/**
 * Builds a smooth, centred board cross-section for a flute shape.
 * Pure and deterministic: the same shape always produces the same paths.
 */
export function pointsForShape(shape: FluteShape, width = 600, height = 220): FlutePaths {
  const centerY = height / 2;
  const cycles = Math.max(1, Math.round(width / Math.max(1, shape.wavelength)));
  const total = cycles * SAMPLES_PER_CYCLE;

  const points: Array<[number, number]> = [];
  for (let i = 0; i <= total; i += 1) {
    const t = i / total;
    const x = round2(t * width);
    const y = round2(centerY - shape.amplitude * Math.cos(t * cycles * Math.PI * 2));
    points.push([x, y]);
  }

  const flutePath = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const linerHalf = shape.amplitude + Math.max(0, shape.gap / 2);
  const topY = round2(centerY - linerHalf);
  const bottomY = round2(centerY + linerHalf);

  return {
    topY,
    bottomY,
    flutePath,
    topPath: `M0 ${topY} H${width}`,
    bottomPath: `M0 ${bottomY} H${width}`,
  };
}
