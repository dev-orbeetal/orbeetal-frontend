"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import BrandLoader from "@/components/brand/BrandLoader";
import { splashSeen } from "@/lib/motionTier";

// Brief brand moment on the first page of a session.
//
// It is server-rendered so it covers the page from the first paint, and leaves as
// soon as the app is interactive. It never waits for images or the API, so a slow
// asset can't hold the page hostage. Later loads in the same session skip it before
// paint: the boot script in app/layout.js marks <html data-splash="seen"> and CSS
// hides it. A CSS fallback also hides it if this script never runs.
const MIN_VISIBLE_MS = 350;
const FADE_MS = 650;

export default function SiteSplash() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const [state, setState] = useState("shown");

  useEffect(() => {
    if (isAdmin || splashSeen()) {
      setState("gone");
      return undefined;
    }
    let fadeTimer;
    const leaveTimer = window.setTimeout(() => {
      setState("leaving");
      fadeTimer = window.setTimeout(() => setState("gone"), FADE_MS);
    }, MIN_VISIBLE_MS);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(fadeTimer);
    };
  }, [isAdmin]);

  if (isAdmin || state === "gone") return null;

  return (
    <div className={`site-splash${state === "leaving" ? " is-leaving" : ""}`}>
      <BrandLoader id="splash" />
    </div>
  );
}
