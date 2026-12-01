/**
 * Motion tier, decided once per page load before first paint (see BOOT_SCRIPT).
 *
 * "lite" — Save-Data, under 4 GB of device memory, or 2 CPU cores or fewer.
 *          Decorative infinite loops stop and the hero canvas draws fewer frames.
 * "full" — everything else.
 *
 * prefers-reduced-motion is handled separately (CSS and framer-motion), since it
 * is a user preference, not a device limit.
 */
export const MOTION_ATTR = "data-motion";
export const SPLASH_ATTR = "data-splash";
const SPLASH_KEY = "orbeetal:splash-seen";

/** Runs inline in <head>. Keep it tiny, dependency-free and wrapped in try. */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,c=n.connection||{};if(c.saveData||(n.deviceMemory&&n.deviceMemory<4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2))d.setAttribute("${MOTION_ATTR}","lite");if(sessionStorage.getItem("${SPLASH_KEY}"))d.setAttribute("${SPLASH_ATTR}","seen");else sessionStorage.setItem("${SPLASH_KEY}","1")}catch(e){}})();`;

export function isLiteMotion() {
  return (
    typeof document !== "undefined" &&
    document.documentElement.getAttribute(MOTION_ATTR) === "lite"
  );
}

export function splashSeen() {
  return (
    typeof document !== "undefined" &&
    document.documentElement.getAttribute(SPLASH_ATTR) === "seen"
  );
}
