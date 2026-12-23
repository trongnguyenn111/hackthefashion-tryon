# Checkpoint Patch Notes — Velvet & Thread (Dec 21–27, 2026)

Short summary of what changed this week ahead of **HackTheFashion Global'26** (submission deadline Jan 1, 2027).

## What Changed This Week

### 1. "My Try-Ons" — Local On-Device Try-On History (`/my-tryons`)
- Added a dedicated **My Try-Ons** page (linked from the site header with a live saved-count badge, the footer, `/sitemap.xml`, and directly from Try-On Studio results).
- Saves completed try-ons (both **AI-generated** live runs and **SIMULATED — NOT AI** demo runs) in the shopper's browser (`localStorage`, key `vt-tryon-history-v1`, no account or history database): stores garment metadata, completion timestamp, active live Clothsy `https://` result link (pruned automatically once expired), and a compact derived JPEG preview thumbnail (`<=280px` wide, capped consistently at `65,000` chars) where CORS permits. Original raw uploaded photos are never persisted in history or shared.
- Caps history at **24 entries** with multi-tier `QuotaExceededError` recovery (strips oldest thumbnails first, then trims oldest entries, and surfaces an honest notice in both `/my-tryons` and `TryOnStudio` if browser storage is full or disabled).
- Includes responsive review grid, single-item enlarged lightbox (with optional "Compare with garment" toggle for catalogue items), download, single-item delete, two-step **Clear all history**, mode filter (`All` / `AI-generated` / `Simulated`), and a guided empty state pointing shoppers to their first try-on.

### 2. Side-by-Side & Slider Comparison
- **Compare any 2 saved try-ons** on `/my-tryons` (pick 2 cards via the sticky Compare bar or tap **Compare latest 2** in one click) in an accessible comparison dialog with **Side by side** (2-column layout usable on 390px mobile) and **Slider** modes plus **Swap left & right**.
- **Enlarged Before/After comparison** right inside `TryOnStudio`: tap **Enlarge & compare** on any try-on result to inspect your original photo vs. the try-on result in side-by-side or enlarged slider mode.
- Upgraded `BeforeAfter` slider handle to `44px × 44px` (`h-11 w-11`) with customizable accessible labels; all new interactive buttons use `>=44px` touch targets, real WAI-ARIA modal focus trap + `inert`/`aria-hidden` background isolation via `document.body` portals (`lib/useModalA11y.ts`), keyboard Escape/focus restoration, and Next.js 16 `<Activity>` hide cleanup for transient modals.

### 3. Privacy-Safe, Honest Result Sharing
- Replaced the previous share handler with a shared `shareTryOnResult` helper used by both `TryOnStudio` and `/my-tryons`.
- Uses the **Web Share API** when available, falling back cleanly to clipboard copy (`navigator.clipboard.writeText` + `execCommand("copy")` fallback).
- **Never shares the shopper's original photo** (no raw photo files or data URLs). Live mode shares only the active Clothsy result URL (valid up to 24h) + garment name (blocked honestly once expired); demo/mock mode explicitly labels the share text as **`Simulated try-on preview (demo mode — NOT AI)`** and shares the validated/encoded catalogue product link (or fitting room link for custom garments).

### 4. Independent Audit Fixes (Dec 23, 2026 — Gemini 4 Neon XHigh, Antigravity acc 180229)
- **Honest "Saved" banner & Studio storage notice (`lib/tryOnHistory.tsx`, `components/TryOnStudio.tsx`):** `addEntry` now persists synchronously and returns `{ id, persisted, deduped, notice }` where `persisted` is `true` only after `localStorage.setItem` genuinely succeeds. `TryOnStudio` no longer claims "Saved to My Try-Ons" prematurely during mock compositing/thumbnail generation or when storage is blocked/full — it shows honest states (`Saving to My Try-Ons on this device…`, `Saved to My Try-Ons on this device…`, or `Could not save to My Try-Ons on this device…`) and surfaces `storageNotice` with a Dismiss action directly in the Studio.
- **Accurate privacy wording (`components/MyTryOnsClient.tsx`, `app/my-tryons/page.tsx`, `app/faq/page.tsx`, `app/layout.tsx`, `components/TryOnStudio.tsx`, `README.md`):** Clarified everywhere that original raw uploaded photos are never saved to our server, persisted in history, or shared; compact derived preview thumbnails of finished results are stored locally in browser `localStorage` on this device; and live AI result images are hosted by Clothsy (up to 24h) and loaded through this app's server (Next.js Image Optimizer) when viewed.
- **Conservative expiry clamping & dead-URL pruning (`lib/tryOnHistory.tsx`, `components/TryOnStudio.tsx`, `components/MyTryOnsClient.tsx`):** Anchored live `expiresAt` conservatively to try-on start/poll start time (so late manual `Check status` never shows an optimistic 24h countdown), clamped `expiresAt <= createdAt + 24h` (and guarded future-skewed `createdAt`) in `sanitiseEntry` and expiry helpers, stripped expired `resultUrl` to `null` (preserving `thumbnailDataUrl`) on load/persist and via a 60s sweep, and updated active countdown labels to cautious wording (`up to ~… left (link may expire sooner)` when exact server creation time is unknown).
- **Real modal focus trap & `inert` background (`lib/useModalA11y.ts`, `components/TryOnCompareModal.tsx`, `components/MyTryOnsClient.tsx`):** Portaled both `TryOnCompareModal` and the `/my-tryons` lightbox to `document.body`, added a shared `useModalA11y` hook that sets `inert` + `aria-hidden="true"` on background siblings (ref-counted restore before focus restoration), traps `Tab` / `Shift+Tab` + `focusin`, preserves `Escape` close, and avoids focus theft when background state updates.
- **Hardening & dedupe correctness (`lib/tryOnHistory.tsx`, `lib/shareTryOn.ts`, `components/TryOnStudio.tsx`, `components/MyTryOnsClient.tsx`):** Unified thumbnail size cap to one constant (`MAX_THUMBNAIL_CHARS = 65_000`) across generation and sanitization (with base64 charset validation); added length & charset caps for entry `id`, `tryOnId` (`128`), `productId` (`96`), and `https://` URLs (`2048`, rejecting credentials/control chars); encoded `productId` via `encodeURIComponent` in all `/product/...` links; and fixed `tryOnId` deduplication to merge without losing thumbnails, return the existing entry `id`, and allow `attachThumbnail` to match by `id` or `tryOnId`.

### 5. Unchanged Guarantees
- **Catalogue truth preserved:** `lib/products.ts` was not modified — no synthetic products, prices, ratings, or images were added.
- **Clothsy pipeline & credit safety untouched:** `lib/clothsy.ts` and `app/api/tryon/route.ts` were not changed; no live Clothsy API credit was spent during development or verification.
- **Pre-existing dirty files untouched:** `RESOURCES.md`, `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`, and `arbiter-prep-20261217/` were not modified.

---

## Verification & Measurements (Dec 23, 2026 — Audit Fix Pass, Gemini 4 Neon XHigh, Antigravity acc 180229)

| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `18.9s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `7.6s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack, Cache Components + Partial Prefetching) | Pass — 47/47 static pages built (incl. `○ /my-tryons`) | `21.6s` (compile `4.5s`, TS `5.9s`, static gen `6.2s`) |
| Pure-helper logic assertions | In-memory Node + TypeScript check of `lib/tryOnHistory.tsx` helpers | Pass (15/15 assertions: thumbnail cap, ID/URL caps, `expiresAt` clamp, expired `resultUrl` strip + thumbnail retain, cautious label, `tryOnId` dedupe preserving id/thumbnail, blocked `localStorage` `persisted=false`) | `<1s` |
| Repo test suite | `package.json` | No automated unit/e2e test script configured in repo | — |

### Local Production Server HTTP 200 Checks (`CLOTHSY_API_KEY="" npx next start -H 127.0.0.1 -p 59639`, stopped cleanly after test)
- `/` → `HTTP 200` (`197,192 bytes`, `0.059s`) — confirmed `My Try-Ons` links and updated footer privacy copy (`Derived result thumbnails`) in SSR HTML; no stale `never sent to any server` copy
- `/my-tryons` → `HTTP 200` (`24,837 bytes`, `0.015s`) — confirmed updated privacy notice (`History stored on this device`, `compact derived preview thumbnails`, `server image optimizer`) in SSR HTML
- `/faq` → `HTTP 200` (`67,276 bytes`, `0.015s`) — confirmed updated FAQ copy (`Next.js Image Optimizer`, `compact derived preview thumbnail`) in SSR HTML
- `/api/tryon` → `HTTP 200` (`30 bytes`, `0.007s`, body `{"mode":"mock","hasKey":false}`)

---

## Not Yet Measured / Pending Manual Verification
- **Interactive browser verification of modal focus trap & `inert`:** No headless browser CLI (Playwright/Puppeteer/Chrome) was run in this environment; manual keyboard testing (`Tab` / `Shift+Tab` cycling, `Escape` closing, focus restoration to trigger / `#main`, and screen-reader/DOM check of `inert` + `aria-hidden` on background siblings) is still recommended in real desktop Chrome/Safari/Firefox.
- **Interactive browser verification of `TryOnStudio` save banner transitions & blocked `localStorage`:** Visually confirming the `Saving…` → `Saved` transition during mock compositing and simulating `QuotaExceededError` / Safari private-mode blocked storage in a real browser was not run interactively here (only verified via TypeScript/build + pure-helper assertions).
- **Real physical iPhone / iOS Safari (390px viewport):** touch drag on slider, Web Share API sheet on iOS, `localStorage` quota behavior in Safari private mode, and visual check at 390px width were not run on a physical device.
- **Live Clothsy API try-on (spending 1 real credit):** intentionally not invoked during this pass to preserve credits; real Clothsy response CORS headers for thumbnail caching, Next.js Image Optimizer rendering of live Clothsy URLs, and late manual `Check status` expiry behavior still need one end-to-end live check once verified with a live key.
