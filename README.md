# Frontend

Next.js App Router app for the Orbeetal site. See the [repository README](../README.md) for how to run the full stack (`make up`).

```bash
# from this directory
SERVER=http://localhost:8888 npm run dev
```

Don't run `npm run build` while `make up` is running: both use `.next/`, and the build breaks the dev server until it restarts.

## Layout

| Path | What goes there |
| --- | --- |
| `app/` | Routes only. Pages compose components; no styling or data logic. |
| `app/styles/` | The design system, imported in order by `app/globals.css`. `tokens.css` holds colours, spacing and fonts; `components/` holds reusable pieces (buttons, cards, carousels); `sections/` holds one homepage section each; `motion.css` (last) holds the animation budget. |
| `components/<feature>/` | Components for one area: `hero`, `homepage`, `about`, `contact`, `portfolio`, `services`, `team`, `testimonials`, `faq`, `admin`. |
| `components/layouts/` | Site chrome: `SiteHeader`, `SiteFooter`, `SectionShell`, page heroes, status and legal pages. |
| `components/ui/` | Generic building blocks used by several features (carousels, drag rail, tiles, headings). |
| `components/motion/` | Animation primitives: `variants.js` (framer-motion presets), `Reveal`, and `MotionGovernor`. |
| `components/illustrations/` | The SVG motif library (`motifs.jsx`) and the components that place it (`CardWatermark`, `SectionSketch`). |
| `components/brand/` | Logo, loader and first-visit splash. |
| `components/system/` | Infrastructure with no UI (service worker registration). |
| `hooks/` | Reusable hooks: `useInView`, `usePageVisible`, `useMediaQuery`, carousel and rail behaviour, `useSiteBrand`. |
| `lib/` | Plain modules: site constants, API base URL, motion tier, helpers. |
| `redux/` | RTK Query API slice and one endpoint file per CMS resource. |
| `public/` | Static files. CMS records reference these paths, so don't rename or move them. |

## Animation rules

Phones were lagging because animations ran when nobody could see them. Keep new animations within these rules:

- **Pause when unseen.** `MotionGovernor` sets `data-offscreen` on every `<section>` outside the viewport, and `motion.css` pauses all CSS animations inside it, so CSS loops need no extra code. JavaScript loops (`requestAnimationFrame`, intervals) must stop themselves: use `useInView` and `usePageVisible`.
- **Animate `transform` and `opacity`.** Avoid animating `box-shadow`, `filter` or layout properties, and avoid `backdrop-filter` over anything that moves. `motion.css` already removes the blurs on touch devices.
- **Respect the motion tier.** `<html data-motion="lite">` (Save-Data, low memory, 2 cores or fewer) means decorative infinite loops should be off. Add their selectors to the lite block in `motion.css`.
- **Respect `prefers-reduced-motion`.** CSS handles it globally; framer-motion components use `useReducedMotion`.

## Caching

- **API.** Django sends `Cache-Control: public, max-age=60, stale-while-revalidate=600` and an ETag on public endpoints, and clears its server-side cache whenever content is saved. RTK Query keeps public data for 10 minutes between page changes (`PUBLIC_CONTENT_TTL`).
- **Static files.** `public/` files are cached for a day and revalidated in the background for a week. Build output in `/_next/static` is immutable. Both are set in `next.config.mjs`.
- **Service worker.** It precaches nothing and caches files as they are used. Public API content is network-first with a 3 s fallback to the last good copy. Admin, auth and contact requests always go to the network. The rules are in `next.config.mjs`.
