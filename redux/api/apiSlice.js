import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE } from "@/lib/api";
import { resolvePublicImages } from "@/lib/publicImage";

/**
 * Seconds that public CMS responses stay in memory after the last component using
 * them unmounts. Moving between pages reuses them instead of refetching; the API's
 * own Cache-Control/ETag handles freshness on full reloads.
 */
export const PUBLIC_CONTENT_TTL = 600;

let csrfToken = "";

export function setCsrfToken(token) {
  csrfToken = token || "";
}

export function getCsrfToken() {
  return csrfToken;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${API_BASE}/`,
  credentials: "include",
  prepareHeaders: (headers) => {
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }
    if (csrfToken) {
      headers.set("X-CSRFToken", csrfToken);
    }
    return headers;
  },
});

function requestMethod(args) {
  return (typeof args === "string" ? "GET" : args.method || "GET").toUpperCase();
}

function isUnsafe(method) {
  return !["GET", "HEAD", "OPTIONS"].includes(method);
}

function isCsrfFailure(error) {
  const detail = error?.data?.detail;
  return error?.status === 403 && typeof detail === "string" && detail.startsWith("CSRF Failed");
}

async function primeCsrf(api, extraOptions) {
  const csrf = await rawBaseQuery(
    { url: `api/auth/csrf/?t=${Date.now()}`, cache: "no-store" },
    api,
    extraOptions
  );
  if (csrf.data?.csrfToken) setCsrfToken(csrf.data.csrfToken);
  return csrf;
}

async function baseQuery(args, api, extraOptions) {
  const method = requestMethod(args);
  // Always read the current cookie secret. The in-memory token is stale after login().
  if (isUnsafe(method) && !extraOptions?.skipCsrfPrime) {
    const primed = await primeCsrf(api, extraOptions);
    if (!csrfToken) return primed;
  }

  let result = await rawBaseQuery(args, api, extraOptions);
  if (result.data?.csrfToken) setCsrfToken(result.data.csrfToken);

  // login() rotates the cookie. A token cached before that no longer matches.
  if (isUnsafe(method) && !extraOptions?.csrfRetried && isCsrfFailure(result.error)) {
    setCsrfToken("");
    const primed = await primeCsrf(api, extraOptions);
    if (!csrfToken) return primed;
    result = await rawBaseQuery(args, api, { ...extraOptions, csrfRetried: true });
    if (result.data?.csrfToken) setCsrfToken(result.data.csrfToken);
  }

  if (result.data && typeof result.data === "object") {
    result = { ...result, data: resolvePublicImages(result.data) };
  }
  return result;
}

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: [
    "Auth",
    "Dashboard",
    "Slide",
    "Project",
    "Service",
    "Team",
    "Technology",
    "Testimonial",
    "FAQ",
    "Product",
    "Department",
    "Client",
    "Album",
    "Homepage",
    "Media",
    "Inquiry",
    "User",
  ],
  endpoints: () => ({}),
});
