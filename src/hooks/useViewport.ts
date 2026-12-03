import { useEffect, useState } from 'react';

interface Viewport {
  vw: number;
  vh: number;
  /** True while the window is being resized, so the camera can snap instead of glide. */
  resizing: boolean;
}

export function useViewport(): Viewport {
  const [viewport, setViewport] = useState<Viewport>(() => ({
    vw: window.innerWidth,
    vh: window.innerHeight,
    resizing: false,
  }));

  useEffect(() => {
    let settle = 0;
    const onResize = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight, resizing: true });
      window.clearTimeout(settle);
      settle = window.setTimeout(() => setViewport((v) => ({ ...v, resizing: false })), 180);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settle);
    };
  }, []);

  return viewport;
}
