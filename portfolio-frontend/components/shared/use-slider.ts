'use client';

import * as React from 'react';

/**
 * The mechanics behind both image sliders — the big one on a case study and the
 * compact one on a project card.
 *
 * Index wrapping, keyboard arrows, and touch swipe are identical in both; only
 * the chrome differs, so only the chrome is written twice.
 */
export function useSlider(count: number) {
  const [index, setIndex] = React.useState(0);

  // A project can lose images while this is mounted (or arrive with none).
  // Without this the index sticks past the end and the track slides to nothing.
  React.useEffect(() => {
    setIndex((i) => (count ? Math.min(i, count - 1) : 0));
  }, [count]);

  const go = React.useCallback(
    (next: number) => {
      if (count < 1) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const next = React.useCallback(() => go(index + 1), [go, index]);
  const prev = React.useCallback(() => go(index - 1), [go, index]);

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (count < 2) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      }
    },
    [count, next, prev],
  );

  /* ---- Swipe ------------------------------------------------------------- */

  const start = React.useRef<{ x: number; y: number } | null>(null);
  /**
   * Set when a swipe actually moved the slider. On a card the image sits under
   * a link, so without this every swipe would also navigate to the case study.
   */
  const swiped = React.useRef(false);

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent) => {
      swiped.current = false;
      if (count > 1) start.current = { x: e.clientX, y: e.clientY };
    },
    [count],
  );

  const onPointerUp = React.useCallback(
    (e: React.PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;

      const dx = e.clientX - from.x;
      // Anything mostly vertical is the page scrolling, not a swipe. Claiming
      // it would make the page feel stuck under a thumb.
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;

      swiped.current = true;
      go(index + (dx < 0 ? 1 : -1));
    },
    [go, index],
  );

  /** Put on the container so a swipe does not also fire the link underneath. */
  const onClickCapture = React.useCallback((e: React.MouseEvent) => {
    if (!swiped.current) return;
    swiped.current = false;
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return { index, go, next, prev, onKeyDown, onPointerDown, onPointerUp, onClickCapture };
}
