/** Django API base URL, without a trailing slash. Set SERVER at build time. */
export const API_BASE = (process.env.SERVER || "http://localhost:8888").replace(/\/+$/, "");

/** Scheme + host + port of the API, for preconnect hints and cache rules. */
export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE).origin;
  } catch {
    return API_BASE;
  }
})();
