"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Live result of a CSS media query. Renders `false` on the server and during
 * hydration, then follows the browser.
 */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}
