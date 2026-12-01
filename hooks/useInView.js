"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Tracks whether an element is in the viewport.
 *
 * Returns `[ref, inView]`. `ref` is a stable callback ref, so the observer follows
 * elements that mount late (for example after CMS data loads). Pass `ref` in the
 * options to keep an existing ref object pointing at the same element.
 *
 * - `once`: stop observing after the first intersection (entrance animations).
 * - `threshold` / `rootMargin`: as in IntersectionObserver. Pass arrays as
 *   module-level constants so the observer is not rebuilt on every render.
 */
export function useInView({
  threshold = 0,
  rootMargin = "0px",
  once = false,
  ref: externalRef,
} = {}) {
  const [node, setNode] = useState(null);
  const [inView, setInView] = useState(false);

  const ref = useCallback(
    (element) => {
      if (externalRef) externalRef.current = element;
      setNode(element);
    },
    [externalRef]
  );

  useEffect(() => {
    if (!node) return undefined;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return undefined;
    }
    const minRatio = Array.isArray(threshold) ? 0 : threshold;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= minRatio;
        if (once) {
          if (!visible) return;
          setInView(true);
          observer.disconnect();
          return;
        }
        setInView(visible);
      },
      { threshold, rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, threshold, rootMargin, once]);

  return [ref, inView];
}
