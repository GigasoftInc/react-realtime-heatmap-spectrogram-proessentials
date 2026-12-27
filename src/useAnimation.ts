import { useEffect, useRef } from 'react';

/** Calls the latest version of a function before each frame of the screen, and stops with the component. */
export function useAnimation(active: boolean, step: () => void) {
  const latest = useRef(step);
  useEffect(() => { latest.current = step; });

  useEffect(() => {
    if (!active) return;
    let frame = requestAnimationFrame(function next() {
      latest.current();
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);
}
