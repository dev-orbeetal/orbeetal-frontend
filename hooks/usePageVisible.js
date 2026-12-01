"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

const getSnapshot = () => !document.hidden;
const getServerSnapshot = () => true;

/** True while the browser tab is visible. Use it to pause timers and loops. */
export function usePageVisible() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
