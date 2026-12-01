"use client";

import { useEffect } from "react";

// Sections that are this far outside the viewport count as offscreen.
const MARGIN = "160px 0px";
const ZONES = "section, [data-motion-zone]";

/**
 * Pauses CSS animations in sections the visitor can't see.
 *
 * Each section outside the viewport gets `data-offscreen`, and
 * app/styles/motion.css pauses every animation inside it. Infinite loops (orbit,
 * glow, circuit pulses, feature-card art) then cost nothing while scrolled away,
 * which is what keeps long pages smooth on phones. Sections rendered later
 * (client navigation, CMS data arriving) are picked up by a MutationObserver.
 */
export default function MotionGovernor() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;

    const observed = new WeakSet();
    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
        }
      },
      { rootMargin: MARGIN }
    );

    const scan = () => {
      for (const zone of document.querySelectorAll(ZONES)) {
        if (observed.has(zone)) continue;
        observed.add(zone);
        intersection.observe(zone);
      }
    };

    let queued = 0;
    const mutations = new MutationObserver(() => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        scan();
      });
    });

    scan();
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(queued);
      mutations.disconnect();
      intersection.disconnect();
    };
  }, []);

  return null;
}
