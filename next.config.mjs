import { readdirSync, statSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";
import withPWAInit from "next-pwa";

const SERVER = (process.env.SERVER || "http://localhost:8888").replace(/\/+$/, "");

function serverOrigin() {
  try {
    return new URL(SERVER).origin;
  } catch {
    return "http://localhost:8888";
  }
}

function mediaRemotePattern() {
  try {
    const url = new URL(SERVER);
    const pattern = {
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
      pathname: "/media/**",
    };
    if (url.port) pattern.port = url.port;
    return pattern;
  } catch {
    return {
      protocol: "http",
      hostname: "localhost",
      port: "8888",
      pathname: "/media/**",
    };
  }
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const API = escapeRegExp(serverOrigin());

const DAY = 60 * 60 * 24;
const PUBLIC_DIR = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const PUBLIC_IMAGE = /\.(?:png|jpe?g|gif|webp|avif|svg|ico)$/i;

function listPublicImages(dir, prefix = "") {
  const files = [];
  for (const name of readdirSync(dir)) {
    const absolute = join(dir, name);
    const relative = `${prefix}/${name}`;
    if (statSync(absolute).isDirectory()) files.push(...listPublicImages(absolute, relative));
    else if (PUBLIC_IMAGE.test(name)) files.push(relative);
  }
  return files;
}

// ---------------------------------------------------------------------------
// HTTP caching for files in public/. Their names are not content-hashed, so they
// are cached for a day and revalidated in the background for a week, never
// "immutable". (/_next/static is hashed and Next already serves it immutable.)
// ---------------------------------------------------------------------------
const PUBLIC_ASSET_CACHE = `public, max-age=${DAY}, stale-while-revalidate=${DAY * 7}`;
const NO_CACHE = "public, max-age=0, must-revalidate";

async function headers() {
  return [
    ...["/images/:path*", "/tech/:path*", "/icons/:path*", "/logo.png", "/logo-small.jpeg"].map(
      (source) => ({ source, headers: [{ key: "Cache-Control", value: PUBLIC_ASSET_CACHE }] })
    ),
    // The service worker and its runtime must always be checked, or a deploy could
    // leave visitors on an old worker.
    ...["/sw.js", "/workbox-:hash.js", "/manifest.json"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: NO_CACHE }],
    })),
  ];
}

// ---------------------------------------------------------------------------
// Service worker runtime caching (first matching rule wins).
//
// Nothing is precached: the default precache pulled every file in public/
// (~36 MB of mockups and photos) plus every JS chunk, admin included, onto each
// visitor's phone after the first page load. Assets are cached as they are used.
// ---------------------------------------------------------------------------
const runtimeCaching = [
  // Admin pages and the admin/auth/contact API: always live, never stored.
  {
    urlPattern: /\/admin(?:\/|$)/,
    handler: "NetworkOnly",
  },
  {
    urlPattern: new RegExp(`^${API}/api/(?:admin|auth|contact)/`),
    handler: "NetworkOnly",
  },
  // Public CMS content: fresh from the network, but if it takes over 3 s (weak
  // mobile signal) or fails, the last good copy renders instead of a spinner.
  {
    urlPattern: new RegExp(`^${API}/api/`),
    handler: "NetworkFirst",
    options: {
      cacheName: "api-content",
      networkTimeoutSeconds: 3,
      expiration: { maxEntries: 32, maxAgeSeconds: DAY * 7 },
      cacheableResponse: { statuses: [200] },
    },
  },
  // Uploaded media: unique file names, so serve from cache and refresh quietly.
  {
    urlPattern: new RegExp(`^${API}/media/`),
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "media",
      expiration: { maxEntries: 200, maxAgeSeconds: DAY * 30, purgeOnQuotaError: true },
      cacheableResponse: { statuses: [0, 200] },
    },
  },
  // Content-hashed build output: safe to cache for good.
  {
    urlPattern: /\/_next\/static\//,
    handler: "CacheFirst",
    options: {
      cacheName: "next-static",
      expiration: { maxEntries: 200, maxAgeSeconds: DAY * 365, purgeOnQuotaError: true },
      cacheableResponse: { statuses: [200] },
    },
  },
  // Optimised images.
  {
    urlPattern: /\/_next\/image\?url=/,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "next-image",
      expiration: { maxEntries: 200, maxAgeSeconds: DAY * 30, purgeOnQuotaError: true },
      cacheableResponse: { statuses: [200] },
    },
  },
  // Files from public/ and fonts.
  {
    urlPattern: /\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?)$/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "static-assets",
      expiration: { maxEntries: 200, maxAgeSeconds: DAY * 30, purgeOnQuotaError: true },
      cacheableResponse: { statuses: [0, 200] },
    },
  },
  // Pages: always the network; the cached copy is only an offline fallback, so a
  // visitor never gets HTML from an older deploy while online.
  {
    urlPattern: ({ request, url }) =>
      request.mode === "navigate" && url.origin === self.location.origin,
    handler: "NetworkFirst",
    options: {
      cacheName: "pages",
      expiration: { maxEntries: 24, maxAgeSeconds: DAY * 7 },
      cacheableResponse: { statuses: [200] },
    },
  },
];

/** @type {import('next').NextConfig} */
const baseConfig = {
  turbopack: {},
  env: {
    SERVER,
    // Every stock file in public/, so the client can retarget a stale extension
    // without asking the image optimizer.
    PUBLIC_IMAGE_FILES: JSON.stringify(listPublicImages(PUBLIC_DIR)),
  },
  headers,
  images: {
    // Vercel's optimizer returns 402 once the plan's image quota is spent.
    // next/image then renders a broken picture in every section, including
    // files that exist. Serve the original file instead.
    unoptimized: true,
    minimumCacheTTL: DAY,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      mediaRemotePattern(),
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8888",
        pathname: "/media/**",
      },
    ],
  },
};

const withPWA = withPWAInit({
  dest: "public",
  register: false,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  // Precache nothing (see runtimeCaching above).
  additionalManifestEntries: [],
  buildExcludes: [/./],
  cacheStartUrl: false,
  runtimeCaching,
});

export default withPWA(baseConfig);
