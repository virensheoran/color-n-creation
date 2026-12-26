import { useCallback, useEffect, useRef, useState } from 'react';
import { withBase } from '../lib/asset';
import { supportsWebGL } from '../lib/webgl';

export type BoxSceneProps = {
  className?: string;
  posterSrc?: string;
  posterAlt?: string;
  posterWidth?: number;
  posterHeight?: number;
};

type Mode = 'loading' | 'webgl' | 'fallback';

/** rAF where available (browsers, jsdom), timer fallback for bare environments. */
function scheduleFrame(callback: () => void): () => void {
  if (typeof requestAnimationFrame === 'function') {
    const id = requestAnimationFrame(() => callback());
    return () => cancelAnimationFrame(id);
  }
  const id = window.setTimeout(callback, 16);
  return () => window.clearTimeout(id);
}

type BoxCanvasProps = {
  onReady: () => void;
  onContextLost: () => void;
  onFail: () => void;
};

/**
 * Owns the canvas and the GL lifecycle. Unmounting (context loss, reduced
 * motion, navigation) always tears the scene down before the canvas leaves.
 */
function BoxCanvas({ onReady, onContextLost, onFail }: BoxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onFail();
      return;
    }

    let cancelled = false;
    let disposeScene: (() => void) | null = null;
    let cancelInner: (() => void) | null = null;

    const boot = () => {
      if (cancelled) return;
      // Three.js is loaded on demand, so visitors who fall back to the poster
      // never download or parse the 3D engine.
      import('../three/boxScene')
        .then((mod) => {
          if (cancelled) return undefined;
          return mod
            .initBoxScene(canvas, {
              onReady: () => {
                if (!cancelled) onReady();
              },
              onContextLost: () => {
                if (!cancelled) onContextLost();
              },
            })
            .then(
              (dispose) => {
                if (cancelled) dispose();
                else disposeScene = dispose;
              },
              () => {
                if (!cancelled) onFail();
              },
            );
        })
        .catch(() => {
          if (!cancelled) onFail();
        });
    };

    // Two frames of head start let the poster paint and the headline intro begin
    // before the GPU warms up. StrictMode's first probe is cancelled before then,
    // so two GL contexts are never created on the same canvas.
    const cancelOuter = scheduleFrame(() => {
      cancelInner = scheduleFrame(boot);
    });

    return () => {
      cancelled = true;
      cancelOuter();
      cancelInner?.();
      disposeScene?.();
      disposeScene = null;
    };
  }, [onReady, onContextLost, onFail]);

  return (
    <canvas
      ref={canvasRef}
      className="box-scene-canvas"
      data-box-scene="webgl"
      aria-hidden="true"
    />
  );
}

function initialMode(): Mode {
  if (typeof window === 'undefined') return 'fallback';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'fallback';
  return supportsWebGL() ? 'loading' : 'fallback';
}

export function BoxScene({
  className,
  posterSrc = withBase('/images/hero-poster.webp'),
  posterAlt = 'Open printed corrugated box with fluted edges',
  posterWidth = 1400,
  posterHeight = 1050,
}: BoxSceneProps) {
  const [mode, setMode] = useState<Mode>(initialMode);

  const handleReady = useCallback(() => setMode('webgl'), []);
  const handleContextLost = useCallback(() => setMode('fallback'), []);
  const handleFail = useCallback(() => setMode('fallback'), []);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (mql.matches) {
        setMode('fallback');
      } else {
        setMode((current) => (current === 'fallback' && supportsWebGL() ? 'loading' : current));
      }
    };
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  return (
    <div className={className ? `box-scene ${className}` : 'box-scene'} data-box-scene-root data-mode={mode}>
      {mode !== 'fallback' && (
        <BoxCanvas onReady={handleReady} onContextLost={handleContextLost} onFail={handleFail} />
      )}
      {mode !== 'webgl' && (
        <div className="box-scene-fallback" data-box-scene="fallback">
          <img
            src={posterSrc}
            alt={posterAlt}
            width={posterWidth}
            height={posterHeight}
            fetchPriority="high"
            decoding="async"
          />
        </div>
      )}
    </div>
  );
}
