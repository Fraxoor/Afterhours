import { useEffect, useState } from 'react';

/**
 * True on touch-first devices. `?touch=1` forces it on for hybrid devices and
 * for testing.
 */
export function useTouchDevice(): boolean {
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('touch') === '1') {
      setTouch(true);
      return;
    }

    const query = window.matchMedia('(pointer: coarse)');
    const update = () =>
      setTouch(
        query.matches ||
          navigator.maxTouchPoints > 0 ||
          'ontouchstart' in window ||
          window.innerWidth <= 900,
      );
    update();

    query.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      query.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return touch;
}