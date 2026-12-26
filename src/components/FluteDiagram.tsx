import { useLayoutEffect, useRef } from 'react';
import type { FluteId } from '../data/content';
import { FLUTE_SHAPES, pointsForShape, type FlutePaths, type FluteShape } from '../data/flutes';
import { gsap, prefersReducedMotion } from '../lib/motion';

const VIEW_W = 600;
const VIEW_H = 220;

export type FluteDiagramProps = {
  active: FluteId;
  className?: string;
};

/**
 * Live cross-section of a corrugated board. When the active flute changes,
 * amplitude, wavelength and liner spacing morph to the new profile.
 */
export function FluteDiagram({ active, className = '' }: FluteDiagramProps) {
  const waveRef = useRef<SVGPathElement | null>(null);
  const glowRef = useRef<SVGPathElement | null>(null);
  const topBandRef = useRef<SVGPathElement | null>(null);
  const topLineRef = useRef<SVGPathElement | null>(null);
  const bottomBandRef = useRef<SVGPathElement | null>(null);
  const bottomLineRef = useRef<SVGPathElement | null>(null);
  const leftTickRef = useRef<SVGLineElement | null>(null);
  const rightTickRef = useRef<SVGLineElement | null>(null);

  const stateRef = useRef<FluteShape>({ ...FLUTE_SHAPES.B });
  const initialRef = useRef<{ paths: FlutePaths; thickness: number; state: FluteShape } | null>(null);
  if (!initialRef.current) {
    const state = { ...FLUTE_SHAPES[active] };
    stateRef.current = state;
    initialRef.current = { paths: pointsForShape(state, VIEW_W, VIEW_H), thickness: state.lineThickness, state };
  }
  const initial = initialRef.current;

  useLayoutEffect(() => {
    const apply = (shape: FluteShape) => {
      const paths = pointsForShape(shape, VIEW_W, VIEW_H);
      waveRef.current?.setAttribute('d', paths.flutePath);
      glowRef.current?.setAttribute('d', paths.flutePath);
      waveRef.current?.setAttribute('stroke-width', shape.lineThickness.toFixed(2));
      glowRef.current?.setAttribute('stroke-width', (shape.lineThickness + 7).toFixed(2));
      topBandRef.current?.setAttribute('d', paths.topPath);
      topLineRef.current?.setAttribute('d', paths.topPath);
      bottomBandRef.current?.setAttribute('d', paths.bottomPath);
      bottomLineRef.current?.setAttribute('d', paths.bottomPath);
      leftTickRef.current?.setAttribute('y1', String(paths.topY + 6));
      leftTickRef.current?.setAttribute('y2', String(paths.bottomY - 6));
      rightTickRef.current?.setAttribute('y1', String(paths.topY + 6));
      rightTickRef.current?.setAttribute('y2', String(paths.bottomY - 6));
    };

    const state = stateRef.current;
    const target = FLUTE_SHAPES[active];

    if (prefersReducedMotion() || typeof window === 'undefined') {
      Object.assign(state, target);
      apply(state);
      return;
    }

    const tween = gsap.to(state, {
      amplitude: target.amplitude,
      wavelength: target.wavelength,
      gap: target.gap,
      lineThickness: target.lineThickness,
      duration: 0.6,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => apply(state),
    });

    return () => {
      tween.kill();
    };
  }, [active]);

  return (
    <svg
      className={`flute-diagram ${className}`.trim()}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={`${active} flute cross-section diagram`}
      data-flute={active}
      focusable="false"
    >
      <defs>
        <linearGradient id="flute-board-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6ecd8" />
          <stop offset="0.55" stopColor="#eedec2" />
          <stop offset="1" stopColor="#e4cfa9" />
        </linearGradient>
      </defs>

      <rect className="flute-board" x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#flute-board-fill)" />

      <line className="flute-guide-line" x1="0" y1={VIEW_H / 2} x2={VIEW_W} y2={VIEW_H / 2} />

      <path ref={glowRef} className="flute-wave-glow" d={initial.paths.flutePath} strokeWidth={initial.thickness + 7} />
      <path ref={topBandRef} className="flute-liner-band" d={initial.paths.topPath} />
      <path ref={bottomBandRef} className="flute-liner-band" d={initial.paths.bottomPath} />
      <path ref={topLineRef} className="flute-liner-line" d={initial.paths.topPath} />
      <path ref={bottomLineRef} className="flute-liner-line" d={initial.paths.bottomPath} />
      <path ref={waveRef} className="flute-wave" d={initial.paths.flutePath} strokeWidth={initial.thickness} />

      {/* Cut-edge ticks so the slice reads as a cross-section of board */}
      <g className="flute-cut-ticks" aria-hidden="true">
        <line
          ref={leftTickRef}
          x1="3"
          y1={initial.paths.topY + 6}
          x2="3"
          y2={initial.paths.bottomY - 6}
        />
        <line
          ref={rightTickRef}
          x1={VIEW_W - 3}
          y1={initial.paths.topY + 6}
          x2={VIEW_W - 3}
          y2={initial.paths.bottomY - 6}
        />
      </g>
    </svg>
  );
}
