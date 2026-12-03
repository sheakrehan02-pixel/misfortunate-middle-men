import { useCallback, useEffect, useState } from 'react';

const KEY = 'mmm:night';

function stored(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'true';
  } catch {
    return false;
  }
}

/** Day or night over the house. Remembered between visits. */
export function useNight() {
  const [night, setNight] = useState(stored);

  useEffect(() => {
    document.documentElement.dataset.night = String(night);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', night ? '#1a2642' : '#efe6d2');
    try {
      window.localStorage.setItem(KEY, String(night));
    } catch {
      /* Private mode: the sun simply forgets. */
    }
  }, [night]);

  const toggle = useCallback(() => setNight((value) => !value), []);
  return [night, toggle] as const;
}
