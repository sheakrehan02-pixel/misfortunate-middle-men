import { useEffect, useRef, useState } from 'react';

/**
 * A luggage tag that follows the pointer and names whatever it is over.
 * Moved with a ref so pointer movement never re-renders anything.
 */
export function CursorTag({ text }: { text: string | null }) {
  const tag = useRef<HTMLDivElement>(null);
  // Keep the last wording while the tag fades out.
  const [shown, setShown] = useState(text);
  if (text && text !== shown) setShown(text);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const el = tag.current;
      if (!el) return;
      // Flip to the left of the pointer near the right edge of the window.
      const flip = event.clientX > window.innerWidth - 260;
      el.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      el.dataset.flip = String(flip);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="cursor-tag" ref={tag} data-show={text !== null} aria-hidden="true">
      <span className="cursor-tag__label">{shown}</span>
    </div>
  );
}
