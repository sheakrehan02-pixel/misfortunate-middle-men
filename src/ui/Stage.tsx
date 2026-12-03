import { useEffect, useRef, type ReactNode } from 'react';
import type { View } from '../house/camera';

interface StageProps {
  view: View;
  /** Snap rather than glide (used while the window is resizing). */
  still: boolean;
  /** Let the sky drift against the pointer. Only on the home screen. */
  parallax: boolean;
  children: ReactNode;
}

/**
 * Holds the scene and points the camera at it. Also drives the sky's
 * parallax, by writing transforms straight onto the handful of layers
 * marked with data-depth.
 */
export function Stage({ view, still, parallax, children }: StageProps) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const layers = Array.from(el.querySelectorAll<SVGGElement>('[data-depth]'));
    const rest = () => layers.forEach((layer) => (layer.style.transform = ''));

    const calm =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches;
    if (!parallax || calm) {
      rest();
      return;
    }

    let frame = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      frame = 0;
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth);
        layer.style.transform = `translate(${(-nx * depth).toFixed(2)}px, ${(-ny * depth * 0.6).toFixed(2)}px)`;
      }
    };
    const onMove = (event: PointerEvent) => {
      nx = (event.clientX / window.innerWidth) * 2 - 1;
      ny = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
      rest();
    };
  }, [parallax]);

  return (
    <div className="stage" ref={stage}>
      <div
        className="camera"
        data-still={still}
        style={{ transform: `translate(${view.tx.toFixed(2)}px, ${view.ty.toFixed(2)}px) scale(${view.s.toFixed(5)})` }}
      >
        {children}
      </div>
    </div>
  );
}
