# Checkpoint Patch Notes — Velvet & Thread (Dec 21–27, 2026)

Short summary of what changed this week ahead of **HackTheFashion Global'26** (submission deadline Jan 1, 2027).

**Round index (Checkpoint night, Dec 23–24, 2026):** r1 My Try-Ons history/compare/share ·
r2 compare-to-shop + guided demo · r3 share card · r4 outfit builder · r5 honest size data ·
r6 PWA/offline shell · r7 shareable wishlist · r8 judge checklist + image optimization ·
r9 before/after page · r10 SEO/sitemap/JSON-LD · r11 catalogue search/filter/sort ·
r12 light/dark + accessibility · r13 Vietnamese/English interface · r14 bundle/image
performance · r15 security/privacy hardening · **r16 (this closing pass) docs sync +
updated demo-video script**. Each round below keeps its own verification table and
"Not yet measured" list; r16 at the end aggregates them. Where a later round supersedes
an earlier note (e.g. r10 removed the personal pages from `sitemap.xml` that r1 had
linked there), the later round is the current truth.

## TryOn r1 — My Try-Ons History, Compare & Share (Dec 23, 2026)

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

---

## TryOn r2 — Compare-to-Shop + One-Tap Guided Demo (Dec 24, 2026 — Muse Spark)

Written by **Muse Spark** (Gemini Neon + Claude Antigravity were both out of quota for
this round), following the Opus 5.5 Arena review. No commit / push / deploy in this pass.

### What changed
- **Compare-to-shop source resolution (`lib/productSource.ts`, new; `components/ProductSource.tsx`, new):**
  a result's stable `productId` is resolved against the real catalogue (`lib/products.ts`,
  untouched). The garment name (and price/brand in My Try-Ons) come from the catalogue when it
  resolves. **View original listing ↗** links only to a verified catalogue `shopUrl`
  (https-validated, no embedded credentials) — currently **6 of 31** catalogue pieces carry one.
  Custom garments, unknown/stale productIds, and catalogue pieces without a verified listing
  show **Source unavailable**; no listing URL is ever guessed, and the internal `/product/…`
  page is never presented as the original listing (it stays a separate "View product" link,
  now only rendered when the productId actually resolves — previously a stale id linked to a
  404). Sharing likewise only includes a product link when the productId resolves.
- **Where it shows:** every My Try-Ons card, the enlarge lightbox, the compare modal in both
  **Side by side** and **Slider** modes (slider panes previously had no product link at all),
  and the Studio result panel. Non-result panes (the shopper's original photo) show no source row.
- **Honest label:** *"AI visualization, not a fit or size recommendation."* on My Try-Ons, the
  lightbox, the compare modal footer and Studio results; simulated results read *"Simulated
  visualization — not AI, and not a fit or size recommendation."* The compare-modal description
  no longer invites inspecting "fit".
- **One-tap guided demo (`components/TryOnStudio.tsx`, home studio only):** "▶ Run guided demo
  (SIMULATED)" runs the Maya sample photo + the real catalogue LOMON Fuzzy Sherpa Fleece Vest
  ($32.99, verified Amazon listing in the catalogue) straight to a SIMULATED result, reusing the
  existing mock-composite + history-save path (so it lands in My Try-Ons with its stable
  productId and a working original-listing link). It is client-only: **no `/api/tryon` fetch, no
  Clothsy call, no credit, no consent checkbox** (no shopper photo is processed), in live mode
  too. Disabled while a live try-on is working/pending/timing out so it can never orphan a
  paid run. Hidden on product/look pages where it would swap the garment the shopper came for.
- **Unchanged:** `lib/products.ts` (no synthetic products/prices/images), `lib/clothsy.ts`,
  `app/api/tryon/route.ts`; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`, `arbiter-prep-20261217/`)
  untouched; no live Clothsy credit spent.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `14.4s` |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `15.5s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 47/47 static pages | `25.4s` (compile `4.9s`, TS `7.1s`, static gen `9.0s`) |
| Resolver assertions | Compiled `lib/productSource.ts` + `lib/products.ts` to `/tmp`, ran Node assertions | Pass (79 assertions: all 31 products — 6 with `shopUrl` link to exactly that URL, 25 without resolve to `null` listing; unknown id / custom garment → no listing, no product href, recorded-name fallback; disclaimers exact) | `<5s` |
| Demo image CORS | `curl -I -H "Origin: …"` on Maya sample (Pexels) + LOMON garment (Amazon CDN) | Both `200 image/jpeg`, `Access-Control-Allow-Origin: *` — canvas composite can read both | — |

Local production server (`CLOTHSY_API_KEY=` empty, port 3107) HTTP checks:
- `/` → `HTTP 200` (`198,320 bytes`, `0.007s`) — SSR HTML contains the guided-demo button, the
  LOMON piece name and the "no Clothsy credit" copy
- `/my-tryons` → `HTTP 200` (`25,004 bytes`, `0.021s`) — SSR HTML contains the
  "AI visualization, not a fit or size recommendation" label
- `/product/lomon-sherpa-fleece-vest` → `HTTP 200` (`65,610 bytes`, `0.023s`)
- `/api/tryon` → `HTTP 200` (`30 bytes`, `0.084s`, body `{"mode":"mock","hasKey":false}`)

### Not yet measured
- **Real physical iPhone / iOS Safari:** guided-demo tap → composite → My Try-Ons entry, and
  source-row layout at 390px, were not run on a physical device.
- **Interactive browser click-through** of the guided demo and compare-modal source rows was
  not run in this environment (verified by build + SSR HTML + resolver assertions + CORS
  headers only).
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r3 — Result Share Card (Dec 24, 2026 — Muse Spark)

Written by **Muse Spark** (Gemini Neon + Claude Antigravity were both out of quota for
this round). No commit / push / deploy in this pass; no Clothsy call, no credit spent.

### What changed
- **Share-card core (`lib/shareCard.ts`, new):** builds a 1080×1350 PNG on a canvas entirely
  on-device from the **saved derived result thumbnail only** (`thumbnailDataUrl`, validated by
  the existing `isSafeThumbnailDataUrl`; the shopper's original photo is never an input and the
  live Clothsy result URL is never fetched, so the card still works after the 24h link expires).
  The thumbnail is drawn contain-fit (never cropped) under a Velvet & Thread header with an
  honest **AI-GENERATED** (live) / **SIMULATED — NOT AI** (mock) badge, followed by the garment
  name, real catalogue price + brand, and shop link — all resolved from the real catalogue by
  stable `productId` via the r2 resolver: the verified original-listing `shopUrl` where the
  catalogue carries one (6 of 31 pieces, labelled "Original listing"), otherwise the internal
  product page labelled "Velvet & Thread product page" (never passed off as the original
  listing), and for custom/unknown garments "Source unavailable" with an honest
  "Price unavailable" line — no price or link is ever invented. Footer carries the r2
  visualization disclaimer ("AI visualization, not a fit or size recommendation." /
  simulated equivalent) and "Card image: saved result thumbnail · original photo not included".
  Because the source thumbnail is <=280px wide, the card image is softer than a full-res
  result — stated on the card itself rather than hidden.
- **Delivery:** Web Share API **with files** when `navigator.canShare({ files })` accepts the
  PNG `File` (title + honest share text with name, catalogue price, disclaimer and shop link);
  shopper cancelling the sheet is silent; any other share failure — or no file-share support —
  falls back to downloading the PNG. No saved thumbnail → honest feedback message, no card.
- **Wired into My Try-Ons (`components/MyTryOnsClient.tsx`):** "Share card (PNG)" button
  (>=44px, busy state "Making card…", shared aria-live feedback) on every history card and in
  the enlarge lightbox, next to the existing "Share link". Header + privacy copy updated to say
  share cards are drawn on-device from the saved thumbnail with catalogue name/price/shop link.
- **Unchanged:** `lib/products.ts` (no synthetic products/prices/images), `lib/clothsy.ts`,
  `app/api/tryon/route.ts`, existing link sharing (`lib/shareTryOn.ts`); pre-existing dirty
  files (`RESOURCES.md`, `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `6.0s` |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `14.3s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 47/47 static pages (incl. `○ /my-tryons`); compile `3.3s`, TS `4.6s`, static gen `3.4s` | `14.3s` |
| Share-card model assertions | Compiled `lib/shareCard.ts` (+ deps) to `/tmp`, ran Node assertions | Pass (245 assertions: all 31 catalogue products — name/price/brand exactly from catalogue, 6 with verified `shopUrl` link to exactly that URL labelled "Original listing", 25 link to the labelled internal product page; mock badge/disclaimer/share text say NOT AI; unknown id + custom garment → "Source unavailable", no invented price/link; null/remote/malformed/non-image thumbnails → `unavailable` without touching canvas) | `<1s` |

Local production server (`CLOTHSY_API_KEY=` empty, port 3109, stopped after test) HTTP checks:
- `/` → `HTTP 200` (`198,320 bytes`, `0.017s`)
- `/my-tryons` → `HTTP 200` (`25,143 bytes`, `0.005s`) — SSR HTML contains the updated
  share-card privacy copy (the "Share card (PNG)" button itself renders client-side once a
  saved try-on exists in `localStorage`, so it is not in SSR HTML)
- `/product/lomon-sherpa-fleece-vest` → `HTTP 200` (`65,610 bytes`, `0.018s`)
- `/api/tryon` → `HTTP 200` (`30 bytes`, `0.037s`, body `{"mode":"mock","hasKey":false}`)

### Not yet measured
- **Real physical iPhone / iOS Safari:** Web Share file sheet (PNG attachment), PNG-download
  fallback behaviour, and card layout from a real saved thumbnail were not run on a physical
  device — iOS Safari file-share support varies by version, which is exactly why the download
  fallback exists.
- **Interactive browser click-through** of "Share card (PNG)" (canvas render, share sheet,
  download) was not run in this environment (verified by build + SSR HTML + model assertions
  only); canvas text wrapping/ellipsis at 1080×1350 still wants one visual check with a long
  product name + long Shopee listing URL.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r4 — Honest Outfit Builder (Dec 24, 2026 — Muse Spark)

Written by **Muse Spark** (Gemini Neon + Claude Antigravity were both out of quota for
this round). No commit / push / deploy in this pass; no Clothsy call, no credit spent.

### What changed
- **Real category data exists, so the builder is Top + Bottom only:** the catalogue
  (`lib/products.ts`, untouched) carries a real `category` per piece — **4 Tops**
  (Cream Chunky Knit Sweater, Red Turtleneck Sweater, Navy Off-Shoulder Striped Sweater,
  Set Áo Len 2 Món Fair Isle) and **6 Bottoms** (Allegra K pleated skirt, Gap wide-leg
  jeans, SANTINY leggings, Amazon Essentials bootcut jeans, BTFBM satin skirt, Kate Kasin
  suede skirt). No "any two pieces" fallback was needed.
- **Builder (`app/outfit-builder/page.tsx`, `components/OutfitBuilder.tsx`, new; nav +
  footer + sitemap linked):** pick one Top and one Bottom (defaults: first catalogue Top;
  first Bottom carrying a verified listing, Amazon Essentials bootcut jeans), preview the
  stacked catalogue photos under a **SIMULATED OUTFIT — NOT AI** badge with the disclaimer
  *"Simulated outfit board — not AI, nobody is wearing this outfit, and not a fit or size
  recommendation"*, real total price (sum of the two catalogue prices), and a shop row per
  piece. **Save simulated outfit to My Try-Ons** composites the two catalogue thumbnails on
  a 280×373 canvas entirely in the browser (SIMULATED band baked across the seam, same
  65,000-char thumbnail cap) and saves via the existing history store. No photo upload, no
  `/api/tryon` fetch, no Clothsy credit — in live mode too. If a CDN blocks canvas reads,
  the board still saves without a composite and My Try-Ons shows the two catalogue photos
  stacked instead, with honest feedback either way.
- **History model (`lib/tryOnHistory.tsx`, `lib/outfitBuilder.ts` new):** a saved board is
  `mode: "mock"`, `productId: null` (so no single-piece resolver can pass it off as the top
  alone), `resultUrl`/`tryOnId` null, price = real sum, plus a new optional
  `outfit: { topProductId, bottomProductId }` ref. `sanitiseEntry` (now exported for
  verification) keeps the ref only on mock entries with two distinct well-formed ids — a
  live entry carrying one has it dropped — and legacy entries without it stay valid.
  Pair validation requires the ids to resolve to real catalogue pieces categorised
  `Tops`/`Bottoms` respectively; dresses, swapped roles, unknown or identical ids are
  rejected. A piece that later leaves the catalogue renders as "Unavailable piece" with no
  price/link and no partial total.
- **Shop link per piece:** each piece resolves through the r2 compare-to-shop resolver —
  **View original listing ↗** only where the catalogue carries a verified `shopUrl`
  (**2 of 6 bottoms** — Amazon Essentials bootcut, BTFBM satin skirt; **0 of 4 tops**),
  otherwise **Source unavailable** next to the labelled internal product page. No listing
  URL is ever guessed.
- **My Try-Ons (`components/MyTryOnsClient.tsx`, `components/TryOnCompareModal.tsx`):**
  outfit boards show the SIMULATED OUTFIT badge, both pieces with price/brand/shop row and
  the outfit disclaimer on the card, in the enlarge lightbox, and in the compare modal
  (side-by-side + slider, via a new per-piece `sources` pane field). "Share card (PNG)" on
  a board explains share cards are single-garment only instead of making a one-piece card;
  download filename is `simulated-outfit-board-…`. Header/empty state link to the builder.
- **Unchanged:** `lib/products.ts` (no synthetic products/prices/images), `lib/clothsy.ts`,
  `app/api/tryon/route.ts`; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched; no live Clothsy credit spent.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `3.8s` |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `15.3s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — **48/48** static pages (incl. new `○ /outfit-builder`); compile `1.4s`, TS `3.6s`, static gen `2.9s`. First attempt failed prerender (server page importing the client canvas module for counts); fixed by reading counts from the catalogue directly, rebuild green | `9.6s` |
| Outfit model assertions | Compiled `lib/outfitBuilder.ts` + `lib/tryOnHistory.tsx` (+ deps) to `/tmp`, ran Node assertions | Pass (**211 assertions**: all 4×6=24 Top+Bottom pairs — mock entry, `productId: null`, exact total/name, per-piece listing URL exactly the catalogue `shopUrl` or null, product hrefs, sanitise round-trip; dress-as-top / top-as-bottom / swapped / unknown / identical pairs rejected; stale piece → no price/link/total; live entry drops outfit ref; legacy entry still valid; remote thumbnail rejected; disclaimer/badge say NOT AI + nobody wearing) | `<5s` |
| Default-pair image CORS | `curl -I -H "Origin: …"` on Cream Chunky Knit Sweater (scene7) + Amazon Essentials bootcut (Amazon CDN) | Both `200 image/jpeg`, `Access-Control-Allow-Origin: *` — canvas composite can read both default images | — |

Local production server (`CLOTHSY_API_KEY=` empty, mock mode):
- `/outfit-builder` → `HTTP 200` (`62,603 bytes`, `0.045s`) — SSR HTML contains the
  SIMULATED OUTFIT badge, both default pieces, the save button, "nobody is wearing",
  9× "Source unavailable" and 6× "View original listing" across the pickers/preview
- `/my-tryons` → `HTTP 200` (`26,066 bytes`, `0.009s`) — SSR HTML contains the
  "Build outfit (simulated)" link and outfit-board copy
- `/` → `HTTP 200` (`198,871 bytes`, `0.015s`)
- `/api/tryon` → `HTTP 200` (`30 bytes`, `0.090s`, body `{"mode":"mock","hasKey":false}`)

### Not yet measured
- **Real physical iPhone / iOS Safari:** pick → save → board in My Try-Ons (canvas composite
  from scene7/Amazon CDNs, picker layout at 390px) was not run on a physical device.
- **Interactive browser click-through** of the builder save flow was not run in this
  environment (verified by build + SSR HTML + model assertions + CORS headers only); pairs
  whose CDN blocks canvas reads fall back to stacked catalogue photos by design, but that
  fallback was not exercised live.
- **Live Clothsy try-on:** intentionally not invoked; the builder never calls it, and no
  credit was spent.

---

## TryOn r5 — Honest Size Data (Dec 24, 2026 — Muse Spark)

Written by **Muse Spark** (Gemini Neon + Claude Antigravity were both out of quota for
this round). No commit / push / deploy in this pass; no Clothsy call, no credit spent.

### Audit findings (measured from the catalogue, not assumed)
- **31 pieces, 4 size runs:** XS/S/M/L/XL ×23, numeric bottoms 26–36 ×2, shoes 5–10 ×4,
  One size ×2. **All 31 fit labels are "True to size"** — the slim/roomy/relaxed branches
  never fired on real catalogue data.
- **No piece carries sourced garment measurements.** The old SizeFit rendered a generic,
  unsourced chest chart (XS 84 … XXL 109 cm) for every letter size — including skirts and
  leggings — an EU foot-length chart (36–45) that never matched the catalogue's US shoe
  sizes 5–10 (every shoe cell rendered "—"), and assumed numeric bottoms were waist
  inches. Height/weight only fed a BMI 18.5–27 "Good match" label; they were never
  compared with any garment measurement.
- **6 of 31 pieces carry a verified original-listing `shopUrl`** (Áo Dài, Nón Lá, LOMON
  vest, Amazon Essentials bootcut, BTFBM skirt, Easyfox boots). No size data was copied
  or verified from those listings into the catalogue, so they are not size sources.

### What changed
- **Sourced-only size data (`lib/sizeFit.ts`, new; `sizeChart` field added to the
  `Product` interface in `lib/products.ts`, no catalogue data changed):** measurements
  render only when an entry carries a `sizeChart` with an https source link, a source
  label, and non-empty measurement text keyed by sizes in that product's own run
  (stray keys, http/credentialed URLs, and empty text are rejected). No entry carries
  one yet, so **all 31 pieces report "size data unavailable from source"** on their
  product page instead of a generic chart. The 6 listing pieces link the **original
  listing ↗** to check size options there, explicitly noting its size data has not
  been copied or verified here; the other 25 say no verified listing is linked.
- **Honest confidence (`components/SizeFit.tsx` rewritten):** the suggestion is the
  shopper's usual size adjusted by the catalogue fit label (clamped to the product's
  own run), always labelled **"Confidence: Low — rough estimate"** with the basis
  stated (usual size + unverified catalogue fit label; no sourced measurements to
  check against the body; brands size differently; not a guarantee). Height/weight
  inputs were removed — with nothing sourced to compare them against, collecting them
  implied precision we do not have. One-size pieces show the same unavailable note.
- **Copy aligned:** FAQ SizeFit answer, About SizeFit card, and the README feature row
  now describe the low-confidence, sourced-only behaviour (no height/weight cross-check,
  no "Good match", no generic size chart claim).
- **Unchanged:** catalogue product data (only the optional `sizeChart` type was added),
  `lib/clothsy.ts`, `app/api/tryon/route.ts`; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched; no live Clothsy credit spent.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `14.3s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `8.6s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 48/48 static pages; compile `4.7s`, TS `8.6s`, static gen `3.3s` | `19.7s` |
| Size model assertions | Compiled `lib/sizeFit.ts` + `lib/products.ts` to `/tmp`, ran Node assertions | Pass (226 assertions: all 31 pieces → "size data unavailable from source", listing URL exactly the catalogue `shopUrl` or null, 6 listing / 2 one-size; true-to-size keeps usual, invalid usual → middle of own run, confidence always "Low — rough estimate" with no %/"Good match"; synthetic sourced chart accepted, 6 invalid chart shapes rejected; slim/roomy shifts clamp at run ends) | `<5s` |

Local production server (`CLOTHSY_API_KEY=` empty, mock mode, port 3105, stopped after):
- `/product/lomon-sherpa-fleece-vest` → `HTTP 200` (`65,047 bytes`, `0.015s`) — SSR HTML
  contains "size data unavailable from source" + original-listing link; no chest/foot/
  waist chart, no height input, no "Good match"
- `/product/easyfox-knee-high-boots` → `HTTP 200` (`71,327 bytes`, `0.010s`) — same
  unavailable note + listing link (shoes no longer render an all-"—" EU chart)
- `/product/flygo-faux-fur-cropped-jacket` → `HTTP 200` (`64,856 bytes`, `0.010s`) —
  unavailable note + "No verified original listing"
- `/product/non-la-vietnam` → `HTTP 200` (`68,486 bytes`, `0.010s`) and
  `/product/pavoi-pearl-drop-earrings` → `HTTP 200` (`84,711 bytes`, `0.011s`) —
  one-size pieces show the unavailable note (listing link only for Nón Lá)
- `/faq` → `HTTP 200` (`69,087 bytes`, `0.011s`); `/about` → `HTTP 200`
  (`42,837 bytes`, `0.010s`)
- `/api/tryon` → `HTTP 200` (`30 bytes`, `0.036s`, body `{"mode":"mock","hasKey":false}`)

### Not yet measured
- **Sourced size charts:** none exist in the catalogue yet, so the sourced-measurement
  table was verified by model assertions with a synthetic fixture only, not with real
  retailer data. Populating one requires copying measurements from a real listing for
  that exact piece — not done here, and no size data was invented to fill the gap.
- **Real physical iPhone / iOS Safari** and interactive click-through of
  "Recommend my size" were not run in this environment (verified by build + SSR HTML +
  model assertions only).
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r6 — Installable PWA + Honest Offline Catalogue Shell (Dec 24, 2026 — Muse Spark)

Written by **Muse Spark** (Gemini Neon + Claude Antigravity quota exhausted for
this round, as in r5). No commit / push / deploy in this pass; no Clothsy call,
no credit spent.

### What changed
- **Manifest (`app/manifest.ts`, served at `/manifest.webmanifest`):** name/
  short_name, `display: standalone`, `start_url`/`scope` `/`, theme
  `#1c1917`, background `#faf7f2`, shortcuts (Shop, My Try-Ons), and icons
  192 + 512 (`any`) + 512 `maskable`. Description states the honest scope:
  offline = cached catalogue shell; AI try-on needs internet; photos never
  cached.
- **Icons (`public/icons/`, generated locally with PIL, no external asset):**
  `icon-192.png` (2,808 B), `icon-512.png` (7,887 B),
  `icon-maskable-512.png` (7,300 B, safe-zone padding),
  `apple-touch-icon.png` 180×180 (2,702 B) — ink ground, cream serif "V",
  accent ring/dot matching the site palette.
- **Service worker (`public/sw.js`, cache `vt-shell-v1`):** precaches only
  `/offline`, the manifest and the 4 icons. Navigations are network-first
  (fresh online; cached page HTML offline; `/offline` for never-visited
  pages). Same-origin static assets (`/_next/static/*`, icons, manifest)
  are cache-first. Old caches deleted on activate.
  **Never cached, by construction:** `/api/*` (AI try-on needs the network
  and is never served from cache), non-GET requests (photo uploads),
  cross-origin requests (Unsplash/Pexels catalogue photos and live Clothsy
  result images — so product photos may be missing offline, stated in the
  UI), `/_next/image` (the optimizer can proxy live result images, so it
  is excluded entirely — user photos/results never enter Cache Storage),
  and RSC payloads (no stale data presented as fresh). My Try-Ons
  thumbnails remain in `localStorage`, untouched by the worker.
- **Offline page (`app/offline/page.tsx`, `noindex`):** explains the cached
  shell, missing third-party photos, "AI try-on needs an internet
  connection", and that photos/results are never cached; links to Shop /
  Studio / My Try-Ons.
- **Status UI (`components/PwaStatus.tsx`):** registers the worker in
  production only (registration failure is silent — site still works
  online, just no shell); offline banner repeats the honest limits;
  install button appears only on a real `beforeinstallprompt` (never faked
  where the browser doesn't offer install), dismissible.
- **Wiring:** `app/layout.tsx` — `viewport.themeColor`, `manifest`,
  `appleWebApp`, icon links, `<PwaStatus/>`, footer privacy sentence.
  `next.config.ts` — `/sw.js` served `Cache-Control: no-cache, no-store,
  must-revalidate` + `Service-Worker-Allowed: /` so updates are never
  frozen by a stale worker. FAQ gains "Can I install this as an app? Does
  it work offline?" (also flows into FAQ JSON-LD). README feature row +
  privacy bullet.
- **Unchanged:** catalogue data, `lib/clothsy.ts`, `app/api/tryon/route.ts`;
  pre-existing dirty files (`RESOURCES.md`, `.muse-github-snapshot-sync.json`,
  `SHOPEE-CRAWL-TEST-2026-12-07.md`, `arbiter-prep-20261217/`) untouched.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `19.0s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `6.8s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 50/50 static pages (48 before + `/manifest.webmanifest` + `/offline`); compile `5.9s`, TS `10.4s`, static gen `3.6s` | `23.9s` |
| SW logic | `node --check public/sw.js` + Node VM harness mocking Cache Storage/fetch | Pass (13 assertions: precache = 6 shell URLs only; POST `/api/tryon`, GET `/api/tryon?id=…`, Unsplash, Clothsy result host, `/_next/image?…clothsy…`, `/sw.js` all excluded/network-only; online navigation network-first, offline serves cached shell, unvisited → `/offline`; static asset cache-first online+offline; RSC payload network-only) | `<1s` |

Local production server (`CLOTHSY_API_KEY=` empty, port 3116, stopped after):
- `/manifest.webmanifest` → `HTTP 200` (`1,079 bytes`, `0.029s`,
  `application/manifest+json`) — standalone, icons 192/512/maskable,
  shortcuts, honest description
- `/sw.js` → `HTTP 200` (`4,108 bytes`, `0.008s`) with
  `Cache-Control: no-cache, no-store, must-revalidate` +
  `Service-Worker-Allowed: /`
- `/offline` → `HTTP 200` (`28,311 bytes`, `0.016s`) — SSR HTML contains
  "AI try-on needs an internet connection" + "never put in the service
  worker cache"
- Icons → all `HTTP 200 image/png`: 192 (`2,808 B`), 512 (`7,887 B`),
  maskable (`7,300 B`), apple-touch (`2,702 B`)
- `/` → `HTTP 200` (`200,722 bytes`) — head carries `rel="manifest"`,
  `theme-color #1c1917`, `mobile-web-app-capable`, apple-touch-icon link
- `/faq` → `HTTP 200` (`74,737 bytes`, `0.015s`);
  `/api/tryon` → `HTTP 200` (`30 bytes`, mock mode, no key, no credit)

### Not yet measured
- **Real install prompt / offline reload on a physical device** (iPhone
  Safari "Add to Home Screen", Android Chrome install) were not run in
  this environment — verified by build + curl + SW logic harness only.
  iOS Safari does not fire `beforeinstallprompt`, so iPhone users install
  via Share → Add to Home Screen; the in-app Install button simply won't
  appear there (by design, not faked).
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r7 — Shareable Wishlist Links + Per-Piece Shop Links (Dec 24, 2026 — Muse Spark)

Audit of wishlist/cart sharing. Before r7 the share link was a plain
`/wishlist?ids=a,b` join, unknown ids were silently filtered out (a link
whose pieces had all left the catalogue fell back to the visitor's own
wishlist with no explanation), there was no per-piece shop/original-listing
link on the wishlist or in the cart, and a failed clipboard copy was silent.

### What changed
- **Encode (`lib/wishlistShare.ts`, new, pure):** `encodeWishlistSharePath/Url`
  builds `/wishlist?ids=<encodeURIComponent(id)>,…` from **only real
  catalogue `productId`s** (deduplicated, order preserved, cap 50). No name,
  email, cart sizes/quantities, photos, or other personal data ever enters
  the link; a stale local id cannot leak in as a fake entry.
- **Decode/restore (`decodeWishlistShare` + `app/wishlist/page.tsx`):**
  opening the link restores the shared list (repeated `?ids=` params also
  accepted; ids trimmed, control chars stripped, length-capped at 96,
  deduplicated, list-capped at 50 with the ignored count stated in the UI).
  **Save all to my wishlist** saves only the available pieces.
- **Unavailable, honestly:** an id that no longer resolves to a catalogue
  piece stays in the grid as a dashed **Unavailable — No longer in the
  catalogue** card showing the id, with no invented name/price/link and no
  save action — including when every id in the link is unavailable (Save
  all disabled) and when the link carries no ids at all (explicit empty
  shared-link state instead of the visitor's own list).
- **Shop link per piece (wishlist + cart drawer):** every available piece
  gets **View in shop →** (internal `/product/<id>`) plus **Original
  listing ↗** only where the catalogue carries a verified https `shopUrl`
  (6 of 31 pieces, via the existing `resolveProductSource`); otherwise
  **Original listing unavailable** — never a guessed URL, and the internal
  page is never passed off as the original listing.
- **Copy feedback:** Share shows the generated link in a selectable
  read-only field labelled "product ids only — no name, email, sizes, or
  photos", and says so plainly when clipboard copy fails (manual copy).
- **Cart audit (unchanged behaviour, noted):** cart lines still resolve
  against the real catalogue on load (unknown product / invalid size /
  non-positive qty dropped before totals), and cart sizes/quantities are
  never included in a wishlist share link. Catalogue data,
  `lib/clothsy.ts`, and `app/api/tryon/route.ts` untouched; no Clothsy
  credit spent; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| Encode/decode harness | `npx tsc lib/wishlistShare.ts` to `/tmp` + Node assertions | Pass — real ids encoded/deduped, fake ids dropped on encode; mixed link `ao-dai-vietnam,removed-piece-2025,flygo-faux-fur-cropped-jacket` decodes 2 available + 1 unavailable (null product/href/shopUrl); `ao-dai-vietnam` shopUrl = verified Shopee listing, `flygo-…` shopUrl = null (unavailable, not guessed); all-unavailable, empty, null, 60-id cap (50 kept, 10 truncated), malformed `%` all handled | `<1s` |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings; one unused eslint-disable found and removed first) | `16.3s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `3.9s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 50/50 static pages, `/wishlist` static; compile `5.4s`, TS `5.5s`, static gen `3.8s` | `18.1s` |

Local production server on a fresh port (`next start -p 3117`; port 3107 was
already held by a pre-existing server and was not used or killed):
- `/wishlist` → `HTTP 200` (`25,341 bytes`, `0.048s`)
- `/wishlist?ids=ao-dai-vietnam,removed-piece-2025,flygo-faux-fur-cropped-jacket`
  → `HTTP 200` (`25,341 bytes`, `0.005s`); `?ids=gone-1,gone-2` → `HTTP 200`
  (`25,341 bytes`, `0.004s`) — same static shell by design: the shared list
  renders client-side from `useSearchParams` after hydration, so curl sees
  the shell, not the restored/unavailable cards. The shipped client bundle
  was grepped and does contain "No longer in the catalogue", "Original
  listing unavailable", and "product ids only".
- `/api/tryon` → `HTTP 200` (`30 bytes`, mock mode, no key, no credit)

### Not yet measured
- **Real browser tap-through** (copy on iPhone Safari, opening a shared
  link in a second browser, Save-all persistence) was not run in this
  environment — verified by unit harness + build + curl + bundle grep only.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r8 — Judge Demo Checklist + Catalogue Image Optimization + A11y Floor (Dec 24, 2026 — Muse Spark; Neon session unavailable after runtime restart, pending confirmation)

Audit of the Checkpoint demo flow end to end. Before r8 there was no single
judge walkthrough (the guided demo, source-link honesty, outfit board, size
labels, wishlist sharing and offline limits were scattered across pages),
catalogue photos were lazy-loaded but served as full-size originals (their
18 hosts were not in `images.remotePatterns`, so `SafeImage` skipped the
optimizer and `sizes`/`srcset` did nothing for them), an optimizer failure
would have swapped a real catalogue photo for a stock fallback, and
`prefers-reduced-motion` only stopped the spinner while fade/float/smooth
scroll kept animating.

### What changed
- **Judge checklist (`app/demo/page.tsx` + `components/DemoChecklist.tsx`,
  new):** 8 steps in demo order — guided demo (**SIMULATED — NOT AI**),
  live-vs-demo badge (**AI only when live**: server key + consent + network),
  real catalogue, verified source links, outfit board (**SIMULATED board —
  NOT AI**), size guidance (Low estimate / size data unavailable), ids-only
  wishlist share (pre-made link with one real id + one removed id showing
  the Unavailable card), offline/privacy limits. Every count/name/price/link
  is derived from the real catalogue at build time (31 pieces, 6 verified
  `shopUrl`s via `resolveProductSource`, 25 source-unavailable; Áo Dài Việt
  Nam $4.48 with its verified Shopee listing linked, no guessed URLs).
  Tick-off progress (`role="progressbar"`, `aria-live` count) persists in
  the judge's browser only (`localStorage`, mount-effect load like
  `lib/cart.tsx`), with Reset + Print; 44px targets and focus rings
  throughout. Linked from the Studio guided-demo box and the footer;
  added to `app/sitemap.ts`.
- **Catalogue images (`lib/imageHosts.ts`, new single source of truth):**
  exact https hostnames only (no wildcards) — the 18 hosts appearing in
  catalogue `image:` fields plus the previous Unsplash/Pexels/Clothsy
  hosts. `next.config.ts` builds `remotePatterns` from it and
  `SafeImage` reads the same set, so they cannot drift. Catalogue photos
  now get responsive `srcset` + optimizer formats on top of the existing
  lazy loading (only the hero/product LCP images stay eager).
- **SafeImage error ladder:** optimized → **same src unoptimized** → stock
  fallback → labelled placeholder. An optimizer/upstream failure now
  degrades to today's direct-photo behaviour instead of replacing a real
  catalogue photo with a stock t-shirt.
- **A11y floor (`app/globals.css`):** global `:focus-visible` outline for
  links/buttons without their own ring; `prefers-reduced-motion` now also
  disables smooth scroll, fade/float animations and transitions (spinner
  rule kept).
- **Unchanged:** catalogue data, `lib/clothsy.ts`, `app/api/tryon/route.ts`;
  no Clothsy credit spent; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched; no commit/push/deploy.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings; one `set-state-in-effect` found and fixed to the cart mount-effect pattern first) | `12.8–14.9s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `4.0–9.3s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack) | Pass — 51/51 static pages (50 before + `/demo`); compile `6.0s`/`14.1s` (two runs), static gen `3.4–3.9s` | `23.1–28.5s` |

Local production server (`CLOTHSY_API_KEY=` empty, `next start -p 3127`,
stopped afterwards):
- `/demo` → `HTTP 200` (`49,310 bytes`, `0.006–0.054s`) — SSR HTML contains
  "Judge demo checklist", 4× "SIMULATED — NOT AI", "31 pieces / 6 with a
  verified original-listing link / 25 honestly shown as source
  unavailable", the verified Shopee listing URL, the
  `removed-piece-demo` share link and the progressbar
- `/` → `HTTP 200` (`273,459 bytes`) — 45 lazy + 1 eager images, 46
  `srcSet`s, optimizer URLs for all 18 catalogue hosts + Unsplash/Pexels;
  "Judge demo checklist" link present (3 mentions incl. footer)
- `/product/ao-dai-vietnam` → `HTTP 200` (`86,316 bytes`) — 4 lazy + 1
  eager, optimizer URLs for `thumb.wikimedia.org` +
  `down-vn.img.susercontent.com`
- `/wishlist?ids=ao-dai-vietnam,removed-piece-demo` → `HTTP 200`
  (`25,567 bytes`); `/shop` → `HTTP 200` (`25,740 bytes`, client shell);
  `/sitemap.xml` → `HTTP 200` (`9,055 bytes`, includes `/demo`);
  `/api/tryon` → `HTTP 200` (`30 bytes`, mock mode, no key, no credit)
- Original catalogue photos sampled one per host (21 hosts incl. stock):
  19× `HTTP 200` direct, `static.zara.net` + `www.gap.com` returned `403`
  to curl (bot protection; browser behaviour not measured here) — the
  SafeImage direct-retry + fallback ladder covers optimizer failures

### Not yet measured
- **Optimizer byte savings:** this VM's DNS resolves public hosts to
  fake IPs (`198.18.160.x`), so Next.js refuses every upstream image fetch
  locally (`hostname resolved to private IP`) — including the pre-existing
  Unsplash host, i.e. an environment limit, not an r8 regression. Real
  `/_next/image` status/bytes per catalogue host must be measured on the
  deployed site (public DNS) before claiming savings; no savings number
  is claimed here. `dangerouslyAllowLocalIP` was deliberately not enabled.
- **Real browser tap-through** of the checklist (ticks persisting across
  step navigation on iPhone Safari, print view) was not run in this
  environment — verified by build + curl + SSR HTML only.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r9 — Checkpoint Before / After Presentation Page (Dec 24, 2026 — Muse Spark)

Presentation page for the Checkpoint 15%: an honest before/after a judge can
present from, contrasting the 6 Dec 2026 baseline with the Checkpoint-week
build. No commit / push / deploy in this pass; no Clothsy call, no credit
spent.

### Baseline, verified from git (not memory)
- Baseline commit `5b91928` (Dec 6, 2026, "Round 19: English try-on studio
  labels + full-length sample portraits"); its tree was inspected directly.
- It was already a working storefront: 9 page routes (Studio, Shop,
  Lookbook, Style Finder, Compare, Wishlist, About, FAQ, product pages),
  sample portraits, labelled simulated previews, basic Studio sharing, and
  the same 31-piece catalogue (6 pieces carrying a verified `shopUrl`;
  `git diff 5b91928..HEAD -- lib/products.ts` adds only the optional
  `sizeChart` type field — no piece, price or photo changed).
- Absent at baseline (grep/tree-verified): `/my-tryons`, `/outfit-builder`,
  `/demo`, `/offline`, web app manifest, service worker, guided demo,
  share card, "Source unavailable" / "size data unavailable" labels.
  Present-but-weaker: generic chest/foot charts + height/weight "Good
  match" in `SizeFit`; wishlist share silently filtering unknown ids;
  catalogue photo hosts missing from `images.remotePatterns`.

### What changed
- **Page (`app/before-after/page.tsx`, new, static):** header crediting the
  baseline honestly; at-a-glance cards (page routes 9 → 14 including this
  page; catalogue 31 → 31; verified listing links 6 of 31 counted from the
  live catalogue at build time via `resolveProductSource`, so current
  counts cannot drift); 8 Before/After rows (result history, guided
  SIMULATED demo + judge checklist, compare-to-shop source links, share
  card + ids-only wishlist, outfit builder, honest size labels, PWA
  offline shell, catalogue images/a11y), each with a ≥44px link to the
  live feature; and a "What deliberately did not change" section (same
  catalogue/pipeline, AI only when live, demo checkout, live try-on and
  physical-device install explicitly not re-measured this week). No
  performance, sales or user numbers are claimed anywhere on the page.
- **Wiring:** footer Explore link ("Checkpoint: Before / After"),
  `app/sitemap.ts` entry (priority 0.8), background link from `/demo`,
  README feature row.
- **Unchanged:** catalogue data, `lib/clothsy.ts`, `app/api/tryon/route.ts`;
  no Clothsy credit spent; pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `15.9s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `4.8s` |
| Production build | `npm run build` (Next.js 16.5.0 Turbopack, no `CLOTHSY_API_KEY`) | Pass — 52/52 static pages (51 before + `/before-after`); compile `5.2s`, TS `8.6s`, static gen `4.0s` | `21.3s` |

Local production server (`next start -p 3129`, no key, stopped afterwards):
- `/before-after` → `HTTP 200` (`64,578 bytes`, `0.335s`) — SSR HTML
  contains "Before / After: Checkpoint week", baseline commit `5b91928`,
  "9 → 14", "6 of 31", "Source unavailable", SIMULATED labels, the
  `removed-piece-demo` wishlist link and live-feature links
  (`/my-tryons`, `/outfit-builder`, `/offline`, `/demo`)
- `/demo` → `HTTP 200` (`49,897 bytes`, `0.020s`, links to `/before-after`);
  `/sitemap.xml` → `HTTP 200` (`9,254 bytes`, includes `/before-after`);
  `/api/tryon` → `HTTP 200` (`30 bytes`, mock mode, no key, no credit)

### Not yet measured
- **Real browser tap-through** of the page (row links on iPhone Safari,
  presentation projection at 390px) was not run in this environment —
  verified by build + curl + SSR HTML only.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.

---

## TryOn r10 — SEO / Meta / OG Audit, Sitemap & Honest JSON-LD (Dec 24, 2026 — Muse Spark)

Full per-route SEO audit. No commit / push / deploy in this pass; no
Clothsy call, no credit spent.

### Audit findings (before)
- `/shop`, `/lookbook`, `/compare`, `/wishlist` are client components
  with no metadata at all, and `/` had none of its own — all five
  silently inherited the generic home title/description/OG card, with
  no canonical or `og:url` anywhere except 4 pages.
- `/about`, `/demo`, `/before-after` had title/description/OG text but
  no canonical, `og:url`, site name, locale, image or Twitter card.
- Product JSON-LD claimed `offers` with a USD price and
  `availability: InStock` for a demo store that sells and ships
  nothing, plus `aggregateRating` built from retailer-listing ratings
  while the written reviews on the page are labelled samples. The
  meta description also advertised the star rating. Breadcrumb
  `@id`s were relative (`/`, `/shop`) with an invalid `ariaCurrent`.
- Sitemap stamped `lastModified: new Date()` on every entry (freshness
  we cannot back up) and listed personal localStorage pages
  (`/my-tryons`, `/wishlist`, `/compare`) that are empty for a crawler.
- The social image declared 1200×900 while its URL only requested
  `w=1200`; product OG images declared a guessed 900×1200.

### What changed
- **`lib/seo.ts` (new):** single source for `SITE_URL`/name/title/
  description/social image (now a true 1200×630 crop) and
  `pageMetadata()`, which emits title, description, canonical,
  `og:type/site_name/locale/title/description/url/image` and a
  `summary_large_image` Twitter card for every route. Root layout
  keeps only site-wide defaults (no canonical/`og:url` to inherit).
  `lib/shareTryOn.ts` / `lib/shareCard.ts` now reuse `SITE_URL`
  instead of a second hard-coded copy of the domain.
- **Per-route metadata:** home, about, before-after, demo, faq,
  outfit-builder, style-finder, offline, my-tryons and product pages
  via the helper; new server `layout.tsx` files carry metadata for
  the client pages shop/lookbook/compare/wishlist (shop/lookbook
  descriptions read the real 31-piece / 18-look counts from the
  catalogue). 404 gets its own title + `noindex` and deliberately no
  canonical. Over-long demo/before-after descriptions trimmed.
- **Indexing:** `/my-tryons`, `/compare`, `/wishlist` are now
  `noindex, follow` (personal, localStorage-only; share cards still
  work) joining `/offline` (`noindex, nofollow`).
- **Sitemap/robots:** sitemap lists every indexable route — 9 static
  pages (incl. newer `/demo`, `/before-after`, `/outfit-builder`,
  `/style-finder`) + all 31 products = 40 entries — with the four
  noindex routes excluded and no fake `lastModified`. Robots still
  disallows only `/api/` so crawlers can see the noindex metas.
- **Honest JSON-LD:** product schema is now name/photo/description/
  category/brand/`@id`/`url` only — no `offers`, no price, no
  `InStock`, no `aggregateRating`, and no star rating in the meta
  description (rating stays visible on-page with its sample label).
  BreadcrumbList uses absolute URLs in standard `name`/`item` form.
  Home `WebSite` gains description + `SearchAction` to the real
  `/shop?q=` search; `Organization` gains description + logo.
  FAQPage was already generated verbatim from the rendered Q&A —
  unchanged. No rating, review, price or sales claim was added
  anywhere.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `16.9s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `8.8s` |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — 52/52 static pages | `17.2s` |

Local production server (`next start`, no key, stopped afterwards),
SSR HTML audited per route:
- All 14 page routes + 2 sampled products → `HTTP 200`, each with a
  unique title, self canonical, matching `og:url`, OG image and
  Twitter `summary_large_image`; home OG image declares 1200×630.
- `/my-tryons`, `/compare`, `/wishlist` → `robots: noindex, follow`;
  `/offline` → `noindex, nofollow`; unknown route → `HTTP 404`,
  own title, `noindex`, no canonical.
- JSON-LD parses on home (`WebSite`, `Organization`), `/faq`
  (`FAQPage`) and products (`Product`, `BreadcrumbList` with absolute
  URLs); `aggregateRating`, `"offers"` and `InStock` absent from
  every audited page.
- `/sitemap.xml` → `HTTP 200`, 40 `<loc>` entries (9 static + 31
  products), no `lastmod`; `/robots.txt` → `HTTP 200`, disallows
  `/api/` only, points at the sitemap.

### Not yet measured
- **Live crawler/social-card rendering** (Google Rich Results Test,
  Facebook/X card validators) needs the deployed site — not run here;
  verified by build + curl + SSR HTML only. Removing `offers`/
  `aggregateRating` intentionally gives up product rich-result
  eligibility rather than claim a sale or reviews we do not have.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

---

## TryOn r11 — Catalogue Search / Filter by Real Price, Category & Shop Source, Price Sort (Dec 24, 2026 — Muse Spark)

No commit / push / deploy in this pass; no Clothsy call, no credit spent.
No catalogue data was added or changed — every count, bound and label
below is computed from the existing 31 entries in `lib/products.ts`.

### Audit findings (before)
- `/shop` already had a search box, category pills, price buckets +
  min/max, brand/size/colour/occasion filters and price sort — but
  search was a single substring over name/blurb/category/brand only
  (multi-word queries in a different order failed; fabric, colour,
  source and price were unsearchable), and there was **no shop-source
  filter at all**.
- Price buckets showed no counts, category pills showed no counts, and
  a min price above the max price silently returned an empty grid.
- Only `q`/`category`/`occasion` were read from the URL and nothing was
  written back, so a filtered/sorted view could not be shared as a link.
- Price-sort ties (three real $32.99 pieces) had no explicit tie-break;
  "Top rated" treated unrated pieces as rating 0.

### What changed
- **`lib/catalogueFilter.ts` (new):** pure search/filter/sort logic.
  - **Shop source** = verified `shopUrl` hostname only (https, no
    embedded credentials — same rule as `lib/productSource.ts`):
    Amazon (amazon.com) 4, Shopee (shopee.vn) 2, Source unavailable 25.
    Brand, photo host and image CDN are never treated as the shop.
  - **Real price data:** bounds computed from the catalogue
    ($3.01–$450); bucket counts computed, not typed (Under $50: 20,
    $50–$100: 5, Over $100: 6); min/max parsing rejects
    empty/invalid/negative as "no bound".
  - **Search:** multi-word AND, any order, diacritic-insensitive
    ("ao dai" finds Áo Dài), over name/brand/category/blurb/fabric/fit/
    badge/colours/sizes, the piece's own real price ("32.99" finds the
    three $32.99 pieces) and its verified source label/host
    ("shopee" → 2, "source unavailable" → 25).
  - **Sort:** price low→high / high→low with deterministic name→id
    tie-break (exact price mirrors); rating puts unrated pieces last
    instead of inventing a 0 rating; featured = catalogue order.
- **`app/shop/page.tsx`:** uses the shared logic; category pills and
  price/source options show real counts; new **Shop source** select;
  intro line states the real price span and that only 6 of 31 pieces
  carry a verified listing; inverted min/max shows an explicit warning
  instead of a silent empty grid; empty state explains the source
  limit and offers Clear-all; search gets a clear button. All active
  search/filters/sort sync to the URL via `history.replaceState`
  (defaults omitted) and are restored from it on load, validated
  against the real catalogue values — e.g.
  `/shop?source=shopee.vn&sort=price-asc`.
- **`components/ProductCard.tsx`:** provenance line on every card —
  **Original listing · Amazon (amazon.com) ↗** / **Shopee (shopee.vn) ↗**
  linking the verified listing, otherwise **Source unavailable**.
- **README:** shop row rewritten with the computed counts above.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| Logic test | Node 24 `--experimental-strip-types` script importing `lib/catalogueFilter.ts` + real `PRODUCTS` | Pass — sources 4/2/25, bounds $3.01–$450, buckets 20/5/6, categories 31/4/9/6/6/4/2; `shopee`→2, `amazon.com`→4, `brown suede`→1, `32.99`→3, `ao dai`→2; price asc/desc strictly sorted and exact mirrors; min>max→0, invalid/negative bound→31 (ignored); unrated last under rating sort | `<1s` |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `16.6s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `7.0s` |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — 52/52 static pages | `17.6s` |

Local production server (`next start -p 3131`, no key, stopped afterwards):
- `/shop` and `/shop?source=shopee.vn&sort=price-asc` → `HTTP 200`
  (`26,506 bytes`); SSR HTML is the pre-existing Suspense fallback
  ("Loading styles…", because the page reads `useSearchParams`), so
  the new controls were verified in the built client chunk instead
  (`Shop source`, `Source unavailable`, `shopee.vn` present).
- `/` → `HTTP 200` (`277,174 bytes`); `/api/tryon` → `HTTP 200`
  (`{"mode":"mock","hasKey":false}`, no credit).

### Not yet measured
- **Real browser tap-through** (typing, selects, URL restore on iPhone
  Safari) was not run in this environment — verified by logic test +
  build + curl + bundle inspection only.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

---

## TryOn r12 — Light/Dark Mode + Site-wide Contrast & Focus Audit (Dec 24, 2026 — Muse Spark)

No commit / push / deploy in this pass; no Clothsy call, no credit spent.
No catalogue data was added or changed. All contrast figures below are
computed WCAG relative-luminance ratios (script-measured), not eyeballed.

### Audit findings (before)
- **No dark mode at all**: one light palette (ink `#1c1917` on cream
  `#faf7f2`), `themeColor` fixed dark, no `prefers-color-scheme` handling.
- **Secondary text failed AA**: `text-ink/35`–`/60` (200 occurrences,
  29 files) measured 2.19 / 2.50 / 2.86 / 3.30 / 3.83 / 4.47:1 on cream —
  all under the 4.5:1 floor for normal text.
- **Accent-panel text failed**: `text-white/85` on `bg-accent` = 4.15:1,
  `text-orange-200` on `bg-accent` = 3.83:1 (home + lookbook panels).
- **Status badges failed**: white on `bg-emerald-500`/`-600` = 3.77:1,
  white on `bg-amber-500` = 2.15:1 (AI-generated / verdict badges).
- **Placeholder text** used the browser-default grey (~2:1).
- **Form-field focus** relied on a 1px `focus:border-accent` change plus
  `outline-none`; the existing `:focus-visible` floor was undocumented
  and had no forced-colours fallback.

### What changed
- **`components/ThemeToggle.tsx` (new):** 44×44px header button,
  `aria-pressed` + dynamic `aria-label` ("Switch to dark/light mode"),
  sun/moon SVG (`aria-hidden`). Choice persists in `localStorage`
  (`vt-theme`); until the user chooses, the OS `prefers-color-scheme`
  decides and live OS changes are followed. State is read from the
  `<html class="dark">` external store via `useSyncExternalStore`.
- **`app/layout.tsx`:** inline pre-paint script applies the saved/system
  theme before first paint (no flash of the wrong scheme);
  `suppressHydrationWarning` on `<html>`; viewport `themeColor` split by
  scheme (light `#faf7f2` / dark `#171412`) and rewritten by the toggle
  on manual override; toggle added to the header nav.
- **`app/globals.css`:** dark mode flips the three design tokens
  (ink `#f5efe8`, cream `#171412`, accent-text `#fb923c`) so every
  component themes without `dark:` variants, plus unlayered overrides
  for fixed-palette surfaces: white cards → `#292524`, solid accent
  stays `#c2410c` (white text keeps 5.18:1), solid ink surfaces invert
  to a light panel with dark text (15.32:1), translucent ink overlays
  stay dark scrims over photos/modals, amber/red/emerald tints become
  deep tints with light text (8.51–12.03:1). Product photos are never
  dimmed or recoloured. Measured dark pairs: ink on page 16.06:1,
  secondary ink/65 on page 7.25:1, ink on card 13.29:1, accent text
  8.10:1 on page / 6.70:1 on card. Placeholder text set to 65% ink
  (5.26:1 cream / 5.40:1 white / 7.25:1 dark page). Focus floor
  documented (2px accent outline, 4.85:1 light / 8.10:1 dark, unlayered
  so it wins over `outline-none` on fields) + `forced-colors` fallback
  using `Highlight`.
- **Contrast fixes (30 files, class-only):** `text-ink/35–60` →
  `text-ink/65` (5.26:1 on cream, 5.40:1 on white); accent-panel
  `text-white/85` → `text-white` (5.18:1) and `text-orange-200` →
  `text-orange-100` (4.52:1); badge `bg-emerald-500/600` →
  `bg-emerald-700` (5.48:1), `bg-amber-500` → `bg-amber-700` (5.02:1).
  Disabled-state text (WCAG-exempt) and decorative rings left as-is.
- **README:** new feature row for light/dark + accessibility pass.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings; first draft's setState-in-effect was rewritten with `useSyncExternalStore`) | `14.8s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `7.5s` |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — all routes prerendered | `19.1s` |
| Built CSS inspection | grep `.next/static/chunks/*.css` | 63 `.dark` rules present, unlayered (brace depth 0, so they win over `@layer utilities`); `:focus-visible` outline + `::placeholder` rules present | — |

Local production server (`next start -p 3132`, no key, stopped afterwards):
- `/` → `200` (278,699B, contains the pre-paint `vt-theme` script, the
  "Switch to dark mode" toggle and both scheme `theme-color` metas);
  `/shop` → `200` (28,031B); `/lookbook` → `200` (334,187B);
  `/faq` → `200` (78,048B); `/demo` → `200` (52,850B).
- `/api/tryon` → `200` (`{"mode":"mock","hasKey":false}`, no credit).

### Not yet measured
- **Real browser tap-through** (toggling, persistence across reload,
  OS-scheme following, dark rendering on iPhone Safari) was not run in
  this environment — verified by build + curl + built-CSS inspection +
  computed contrast ratios only. A visual pass on a real device is still
  owed before calling dark mode pixel-checked.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

## TryOn r13 — Vietnamese / English main-interface language (Dec 24, 2026, Muse Spark)

No commit / push / deploy in this pass; no Clothsy call, no credit spent.
No catalogue data was added or changed.

### What changed
- **`lib/i18n.tsx` (new):** typed message catalogue — English is the source
  (105 keys), Vietnamese is `Partial` by design (105/105 translated for the
  covered scope). **Explicit fallback chain:** chosen language → English
  source → the key itself (visible gap, never blank), with a once-per-key
  dev `console.warn`. `{name}` interpolation leaves unknown placeholders
  untouched. External-store provider (same pattern as ThemeToggle): choice
  persists in `localStorage` (`vt-lang`), syncs across tabs via the
  `storage` event, defaults to Vietnamese only when the browser language
  is Vietnamese; the server renders English and React re-reads the real
  snapshot after hydration. `useLanguage()` for client components, `<T>`
  leaf for server-rendered spots.
- **`components/LanguageToggle.tsx` (new):** VI/EN segmented header toggle,
  44px targets, `aria-pressed`, group labelled in the active language.
- **Translated scope ("main UI"):** skip link, header (badge, nav,
  My Try-Ons/Wishlist/Cart with count aria-labels incl. singular/plural,
  theme toggle, live/demo badge), footer (incl. the full privacy paragraph),
  home page (hero, stats, studio heading, own-garment panel, how-it-works,
  featured/trending/occasion/style-finder/lookbook teasers, recently
  viewed), PWA offline/install banner, back-to-top.
- **Not translated yet — stays English by the stated fallback:** try-on
  studio internals, all other pages, catalogue data (product/occasion
  names, blurbs), image alt text, SEO metadata/JSON-LD, share cards and
  API messages. The footer carries a language note saying exactly this in
  both languages.
- **`app/layout.tsx`:** `LanguageProvider` wraps skip link/header/main/
  footer; pre-paint script also sets `<html lang>` from `vt-lang` /
  browser language; font subsets widened for Vietnamese diacritics
  (Geist/Geist Mono `latin-ext`, Playfair Display `vietnamese`).

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result | Timing |
| --- | --- | --- | --- |
| Coverage + fallback unit check | `npx tsc lib/i18n.tsx` to /tmp, then node against the compiled module | en 105 keys, vi 105 keys, 0 missing; interpolation `Mở giỏ hàng, 3 món`; deleting a vi entry falls back to `Shop` with a dev warning; unknown key renders the key; unknown placeholder kept | — |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) | `15.9s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) | `6.7s` |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — all routes prerendered, Vietnamese font subsets accepted | `20.5s` |

Local production server (`next start -p 3133`, no key, stopped afterwards):
- `/` → `200` (281,190B, SSR English as designed: `lang="en"`, skip link,
  VI/EN toggle, footer fallback note, `vt-lang` pre-paint script);
  `/shop` → `200` (30,173B); `/faq` → `200` (80,190B).
- Vietnamese strings present in the client bundle (grep `.next/static/chunks/`:
  `Cửa hàng`, `Mặc thử trên`).
- `/api/tryon` → `200` (`{"mode":"mock","hasKey":false}`, no credit).

### Not yet measured
- **Real browser tap-through** (toggling VI/EN, persistence across reload,
  cross-tab sync, Vietnamese rendering/diacritics on iPhone Safari) was not
  run in this environment — verified by unit check + build + curl + bundle
  grep only. A visual pass on a real device is still owed.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

## TryOn r14 — bundle / image performance pass (Dec 24, 2026, Muse Spark)

No commit / push / deploy in this pass; no Clothsy call, no credit spent.
No catalogue data was added or changed. Measure-first: baseline was a
clean production build of the r13 tree, per-route initial JS summed from
the `<script src>` tags in each prerendered HTML (+ gzip of the same
files), HTML bytes from the same files.

### Audit findings (baseline)
- Every route shipped the same 675,029B raw / 210,900B gzip initial JS
  (even `/faq`): ~513KB is React/Next framework, the rest is layout
  providers + i18n + catalogue data + the always-mounted cart drawer.
- Interaction-only UI was in the initial bundle everywhere: cart drawer
  (renders `null` while closed), Quick View (same), comparison modal.
- Image `srcset`s carried the default 1920/2048/3840 candidates although
  the widest slot is the 576px hero / 50vw product photo inside a
  1152px container (2x display needs <= ~1300px).
- Playfair Display shipped weights 500/600/700; every `font-display`
  heading is `font-semibold` (600), incl. the italic hero word.
- AVIF measured and **rejected**: hero photo via sharp at q75 —
  640w: WebP 15,418B vs AVIF 21,804B; 828w: 21,850B vs 31,787B;
  1200w: 37,490B vs 60,023B; AVIF encode ~1.8–4.5s vs WebP ~0.1–0.2s.
  The optimizer stays WebP-only (`formats: ["image/webp"]` made explicit).

### What changed
- **`components/LazyCartDrawer.tsx` (new):** `next/dynamic` (`ssr:false`)
  cart drawer, mounted on first open and kept mounted (checkout step /
  undo state unchanged); chunk prefetched at idle except on Save-Data/2G.
  `app/layout.tsx` renders it instead of `CartDrawer` directly.
- **`components/ProductCard.tsx`:** Quick View dynamically imported,
  mounted on first open, kept mounted after.
- **`components/TryOnStudio.tsx` / `components/MyTryOnsClient.tsx`:**
  comparison modal dynamically imported, mounted on first open, kept
  mounted so its view/swap state persists as before.
- **`next.config.ts`:** `images.deviceSizes` capped at
  `[640, 750, 828, 1080, 1200, 1600]`; `formats: ["image/webp"]` explicit
  with the AVIF measurement recorded in a comment.
- **`app/layout.tsx`:** Playfair Display weight `["600"]` only
  (normal + italic kept for the hero).
- **README:** new measured performance row.

### Before / after (initial JS raw / gzip, HTML bytes)
| Route | JS before | JS after | HTML before | HTML after |
| --- | --- | --- | --- | --- |
| `/faq`, `/about`, `/offline`, 404 | 675,029 / 210,900 | 650,272 / 203,393 | 79,823 (`/faq`) | 79,823 |
| `/` | 743,800 / 231,536 | 723,401 / 227,812 | 280,836 | 266,190 |
| `/shop` | 700,802 / 218,614 | 688,780 / 217,184 | 30,118 | 30,366 |
| `/lookbook` | 736,743 / 229,015 | 720,168 / 226,167 | 336,022 | 316,960 |
| `/my-tryons` | 730,326 / 227,205 | 713,244 / 223,601 | 33,538 | 33,786 |
| `/product/[id]` (flygo) | 769,528 / 238,726 | 749,134 / 235,161 | 83,580 | 81,484 |
| `/style-finder` | 754,633 / 233,981 | 734,472 / 230,899 | 32,011 | 32,507 |
| `/wishlist` | 696,112 / 217,852 | 684,716 / 216,614 | 30,007 | 30,255 |
| `/compare` | 682,301 / 212,721 | 674,377 / 211,533 | 30,046 | 30,046 |
| `/outfit-builder` | 685,252 / 214,728 | 677,944 / 213,592 | 85,404 | 82,140 |
| `/demo` | 679,624 / 212,597 | 654,867 / 205,090 | 54,793 | 54,793 |

- Font files (`.next/static/media/*.woff2` total): 331,224B → 257,332B
  (−73,892B; browsers only download used subsets/weights, so the saving
  is in shipped/preload candidates, not all of it on every page).
- Lazy chunks verified absent from initial HTML script tags: cart drawer
  chunk (30,221B), Quick View chunks (4,741B / 4,226B), comparison modal
  chunks (10,382B / 9,882B). Total JS across all chunks rose
  973,262B → 1,054,387B (chunk duplication); per-route initial JS fell
  on every route, and lazy chunks are fetched once, on use (cart at idle
  except Save-Data/2G), then cached across routes.
- Hero preload `srcset` now ends at 1600w (was 3840w); `w=3840` no
  longer appears in home HTML.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result |
| --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — all routes prerendered |

Local production server (`next start -p 3145`, no key, stopped afterwards):
- `/` → `200` (266,544B); `/shop` → `200` (30,421B); `/faq` → `200`
  (80,190B); `/lookbook` → `200` (317,267B); `/my-tryons` → `200`
  (33,853B); `/product/flygo-faux-fur-cropped-jacket` → `200` (81,591B).
- Cart drawer lazy chunk served `200` (30,221B) when requested directly.
- `/api/tryon` → `200` (`{"mode":"mock","hasKey":false}`, no credit).

### Not yet measured
- **Real browser tap-through** (first cart/Quick View/compare open
  fetching its chunk, idle prefetch, Save-Data path, iPhone Safari) was
  not run in this environment — verified by build + chunk/HTML
  inspection + curl only.
- **Image optimizer bytes on Vercel:** locally the optimizer cannot fetch
  upstream photos (VM DNS resolves hosts to a private IP and Next blocks
  it as SSRF; `dangerouslyAllowLocalIP` was deliberately not enabled),
  so format sizes were measured with sharp on the downloaded hero
  instead. SafeImage's direct-retry fallback covers optimizer failures.
- **Live Clothsy try-on:** intentionally not invoked; no credit spent.
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

## TryOn r15 — security / privacy verification pass (Dec 24, 2026, Muse Spark)

No commit / push / deploy in this pass; no Clothsy call, no credit spent
(local production server ran with no `CLOTHSY_API_KEY`, mock mode only).
No catalogue data was added or changed.

### Audit findings (baseline, proven against the r14 build before fixing)
- **Arbitrary image URLs accepted:** `POST /api/tryon` only checked
  `https:`. A cross-origin POST (`Origin: https://evil.example`) with
  `personImageUrl=https://127.0.0.1:9/private.jpg` and an arbitrary
  garment URL returned `200` and echoed both URLs — in live mode they
  would have been handed to Clothsy to fetch (SSRF / credit abuse), and
  a cross-site form could spend credits from a visitor's browser.
- **Declared MIME type trusted:** a text file (`<script>…`) sent as
  `image/jpeg` was accepted and echoed as `data:image/jpeg;base64,…`.
- **No security headers** on pages (no CSP/nosniff/frame/referrer/
  permissions/COOP/HSTS) and `X-Powered-By: Next.js` was exposed; API
  answers had no `Cache-Control` (the mock answer echoes the shopper's
  photo as a data URL).
- **Rate-limit IP spoofable:** the first `x-forwarded-for` entry (client-
  claimed) keyed the per-IP budget, so rotating it reset the limit.
- **Metadata / filename leakage:** uploaded JPEG/PNG bytes (EXIF GPS,
  PNG text chunks) were forwarded untouched to Clothsy (live) or echoed
  (mock); the custom-garment filename became the try-on `title` sent to
  Clothsy and saved in history. Upstream Clothsy error wording was echoed
  to shoppers and upstream bodies (which can carry result URLs) were
  logged; the upstream `resultUrl` was not validated before becoming a
  browser link/img src.
- **localStorage tamper surface:** cart quantities were uncapped and
  duplicate lines unmerged, wishlist/recent ids unvalidated/undeduped,
  the review "helpful" count displayed any stored number, and
  cart/wishlist/compare `setItem` was not quota-safe (private-mode throw).
- **Share links:** wishlist `?ids=` decoding kept bidi/format characters
  (display spoofing in the Unavailable card) and truncated after dedupe
  (duplicate rendered ids); shared/recorded names were unsanitised.
- **Service worker** cached every visited navigation, including
  `/wishlist?ids=…` share links, shop searches and the personal pages,
  leaving them in Cache Storage on a shared device.
- Already sound (verified, unchanged): key server-only (no
  `NEXT_PUBLIC_*`, only `.env.example` tracked, no cookies), consent gate,
  status-id regex + `encodeURIComponent`, try-on history sanitiser
  (https-only URLs, thumbnail cap, 24 h expiry pruning), ids-only wishlist
  sharing, `rel="noopener noreferrer"` on external links, JSON-LD `<`
  escaping, exact-host image optimizer allowlist.

### What changed
- **`lib/tryonApiSecurity.ts` (new):** exact allowlists for sample-person
  and catalogue-garment image URLs; JPEG/PNG magic-byte sniffing; EXIF
  (JPEG APP1/COM) and PNG eXIf/tEXt/iTXt/zTXt stripping; credential-free
  https validation for upstream URLs; proxy-IP extraction (`x-real-ip`,
  else last `x-forwarded-for`); cross-origin POST detection
  (Origin/Sec-Fetch-Site); control/bidi text sanitising.
- **`app/api/tryon/route.ts`:** cross-site POST → `403`; body > 8.5 MB →
  `413` from Content-Length before parsing; URL allowlists; sniffed type
  is authoritative; metadata stripped; fixed `person.jpg`/`garment.png`
  upload names; every answer `Cache-Control: no-store`; only known
  Clothsy error codes translated for shoppers.
- **`lib/clothsy.ts`:** upstream `resultUrl` must be credential-free
  https, ids must match the safe pattern; logs carry context/status/code
  or payload keys only — never bodies, result URLs, or the key.
- **`next.config.ts`:** CSP (`default-src 'self'`, https/data/blob images,
  `connect-src 'self'`, `object-src/frame-src 'none'`,
  `frame-ancestors 'none'`, `base-uri/form-action 'self'`; dev-only
  `'unsafe-eval'` + `ws:` for HMR), `nosniff`, `X-Frame-Options: DENY`,
  referrer/permissions/COOP, production HSTS, `poweredByHeader: false`;
  `/api/*` gets `no-store` + `default-src 'none'; sandbox`. Static
  prerendering is kept, so script/style retain `'unsafe-inline'` (a nonce
  CSP would force dynamic rendering of every route per the Next CSP guide).
- **localStorage:** cart qty capped at 99/line with duplicate merge and a
  line cap; wishlist/recent ids validated against the catalogue and
  deduped; helpful count only accepts base+1; cart/wishlist/compare
  writes are quota-safe.
- **Share:** bidi/control stripping + truncate-before-dedupe in wishlist
  share decoding; shared/recorded names sanitised and capped.
- **`public/sw.js`:** cache version `vt-shell-v2` (purges v1 on activate);
  query-string navigations and `/my-tryons`/`/wishlist`/`/compare` are
  never stored. **`components/TryOnStudio.tsx`:** custom garment title is
  the fixed "Custom garment", never the filename.

### Verification & measurements (Dec 24, 2026)
| Check | Command | Result |
| --- | --- | --- |
| Unit assertions | `npx tsc` the pure modules to /tmp, node assert script | Pass — 42 assertions (allowlists, sniffing, EXIF/PNG strip, upstream URL, IP extraction, cross-origin, friendly errors, share decode) |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings) |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors) |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — all routes prerendered |
| SW syntax | `node --check public/sw.js` | Pass |

Local production server (`next start -p 3156`, no key, stopped afterwards):
- `/` → `200` (266,544B) with the full CSP + nosniff/frame/referrer/
  permissions/COOP/HSTS headers and no `X-Powered-By`; `/shop`, `/faq`,
  `/my-tryons`, `/wishlist`, product page → `200`.
- `/api/tryon` → `200` `{"mode":"mock","hasKey":false}` with
  `Cache-Control: no-store` and `Content-Security-Policy: default-src 'none'; sandbox`.
- Cross-origin POST → `403`; private-IP person URL → `400`; arbitrary
  garment URL → `400`; spoofed JPEG (text bytes) → `400`; missing consent
  → `400`; 9 MB body → `413`.
- Valid sample + catalogue mock POST → `200` with `no-store`; EXIF JPEG
  upload (declared `image/png`) → `200`, echoed as `image/jpeg` with the
  GPS payload absent and JFIF retained.
- Rate limit: 11 parallel valid mock POSTs rotating the first
  `x-forwarded-for` entry with a fixed proxy entry → 10× `200` + 1× `429`.
- `/sw.js` → `200`, `no-cache` + `Service-Worker-Allowed: /`, v2 cache.

### Not yet measured
- **Real browser tap-through** under the new CSP (hydration, image
  optimizer, share sheet, SW v2 activation/purge, iPhone Safari) was not
  run in this environment — verified by unit assertions + build + curl
  only. A visual pass on a real device is still owed before deploy.
- **Live Clothsy try-on:** intentionally not invoked; upstream URL/id
  validation is unit-tested against crafted payloads, not the real API.
- **Rate limiting** remains in-memory per instance (documented in route);
  a production shop would still want a shared store (Upstash/Vercel KV).
- Pre-existing dirty files (`RESOURCES.md`,
  `.muse-github-snapshot-sync.json`, `SHOPEE-CRAWL-TEST-2026-12-07.md`,
  `arbiter-prep-20261217/`) untouched.

---

## TryOn r16 — Closing Sync: Docs, Demo-Video Script, Open Measurements (Dec 24, 2026 — Muse Spark)

Docs-only closing pass for the whole Checkpoint night (r1–r15). No code, catalogue,
commit, push or deploy in this pass; no Clothsy call, no credit spent. The four
pre-existing dirty paths (`RESOURCES.md`, `.muse-github-snapshot-sync.json`,
`SHOPEE-CRAWL-TEST-2026-12-07.md`, `arbiter-prep-20261217/`) were not touched.

### Whole-night summary (one line per round)

| Round | Commit | What shipped | Where |
| --- | --- | --- | --- |
| r1 | `af5f3b4` | My Try-Ons local history (max 24, quota-safe thumbnails, 24 h live-link pruning), side-by-side/slider compare, privacy-safe sharing | `/my-tryons` |
| r2 | `abdc51b` | Compare-to-shop verified source links (6/31) / honest **Source unavailable**; one-tap guided **SIMULATED** demo, no upload, no credit | `/my-tryons`, home Studio |
| r3 | `e858d09` | 1080×1350 share-card PNG drawn on-device from the saved thumbnail, honest AI/SIMULATED badge | `/my-tryons` |
| r4 | `c28f4e9` | Outfit Builder: real Top (4) + Bottom (6) saved as a **SIMULATED OUTFIT — NOT AI** board with real total price | `/outfit-builder` |
| r5 | `6203856` | Honest size guidance: **Low — rough estimate** label, "size data unavailable from source" for all 31 pieces (no sourced chart exists yet), no invented measurements | Product pages |
| r6 | `c8ab8d7` | Installable PWA + honest offline shell; AI try-on always needs network; photos/results never cached | `/offline`, manifest, `public/sw.js` |
| r7 | `e474d62` | Shareable wishlist links (ids only), per-piece original-listing links, removed ids stay visible as **Unavailable** | `/wishlist`, cart |
| r8 | `0772e38` | Judge demo checklist (8 badged steps, counts derived from catalogue) + catalogue image optimization + reduced-motion/a11y floor | `/demo` |
| r9 | `632976e` | Checkpoint Before/After page vs the 6 Dec baseline (`5b91928`, 9 → 14 page routes), no invented metrics | `/before-after` |
| r10 | `6e530a9` | Per-route SEO/OG/Twitter metadata, honest sitemap (personal pages `noindex`, excluded), truthful JSON-LD (no `offers`/`aggregateRating`) | Everywhere, `lib/seo.ts` |
| r11 | `5322b40` | Catalogue search/filter/sort over real data (categories, price buckets $3.01–$450, verified shop-source filter 4 Amazon / 2 Shopee / 25 unavailable), URL-shareable state | `/shop` |
| r12 | `b1bbed3` | Light/dark mode (saved choice, OS default, no-flash) + computed WCAG contrast/focus audit | Header, everywhere |
| r13 | `96bae84` | Vietnamese/English main interface (105/105 strings in scope, English fallback stated in footer; studio internals/catalogue not translated yet) | Header, home, footer |
| r14 | `3a6f2d9` | Measured performance pass: lazy interaction chunks, 1600w `srcset` cap, single font weight; initial JS −7.3–24.8 KB raw per route; AVIF measured and rejected | Everywhere |
| r15 | `e6569a9` | Security/privacy hardening: URL allowlists, magic-byte + EXIF stripping, cross-site/oversize rejection, proxy-IP rate limit, CSP/security headers, tamper-safe `localStorage`, SW no longer caches personal/query pages | `/api/tryon`, everywhere |
| r16 | — (uncommitted) | This sync: round index + heading levels fixed (r13–r15 were nested under r12), README Checkpoint summary + video script + verification status, stale claims corrected (returns impact unmeasured; `next build` does not lint) | `README.md`, this file |

Unchanged all night: the 31-piece catalogue data, the Clothsy async create+poll
pipeline, demo checkout (no payment), and the rule that AI labelling appears only
when a live Clothsy run actually produced the result.

### Updated demo-video script (1–3 min, target ≈2:30)

Record on the deployed site (or local production build) in English UI; flip to
Tiếng Việt once on camera (step 6). Never show an API key, `.env` file, or a real
shopper's original photo. Every simulated screen must keep its **SIMULATED — NOT
AI** badge in frame — do not crop it out.

| Time | On screen | Say (narration / caption) |
| --- | --- | --- |
| 0:00–0:15 | Home Studio, live/demo badge visible | "Velvet & Thread — see a garment on you before you buy. The badge always says whether this is live AI or a simulated demo." |
| 0:15–0:40 | One-tap guided demo → SIMULATED result | "One tap runs a guided demo in the browser: no upload, no API call, no credit — and it is labelled SIMULATED, not AI." |
| 0:40–1:05 | Real try-on (only if a live Clothsy run was verified first — see checklist) or product-page try-on in demo mode | Live: "With a key, the photo goes to our server route, Clothsy renders asynchronously, and we poll — the key never reaches the browser." Demo-only: say so and keep the SIMULATED label; never call it AI. |
| 1:05–1:25 | `/my-tryons`: history, slider compare, share card PNG | "Results save on-device only. Compare side by side or with a slider, and share a card drawn on-device — your original photo is never shared." |
| 1:25–1:45 | Result source row + `/shop` filters | "Only 6 of 31 pieces have a verified original listing; the rest honestly say Source unavailable. Search and filters run on the real catalogue prices and sources." |
| 1:45–2:05 | `/outfit-builder` board + product-page size panel | "The outfit board is a labelled simulation of two real pieces with a real total. Size guidance says Low confidence and admits when the source has no size data — nothing is invented." |
| 2:05–2:20 | Header toggles: dark mode, then Tiếng Việt; `/demo` checklist flash | "Dark mode, Vietnamese/English interface, and a judge checklist that walks this exact flow with honest badges." |
| 2:20–2:30 | `/before-after` + closing frame | "Built for HackTheFashion Checkpoint week: honest labels, real data, privacy by design. Velvet & Thread." |

Pre-record checklist:

- [ ] If the video claims a live AI result: run **one real Clothsy try-on first**
      and confirm the result shape end to end (see README "When the key arrives");
      otherwise record in demo mode and narrate it as simulated.
- [ ] Guided-demo result, outfit board and share card all show their
      SIMULATED badges in frame.
- [ ] Wishlist share link shown contains ids only; no personal photo, email or
      key anywhere in frame or browser chrome.
- [ ] Counts spoken (31 pieces, 6 verified listings, 25 unavailable) still match
      the catalogue on recording day.

### Verification & measurements (Dec 24, 2026)

| Check | Command | Result |
| --- | --- | --- |
| ESLint | `npm run lint` | Pass (0 errors, 0 warnings), `24.4s` |
| TypeScript | `npx tsc --noEmit` | Pass (0 errors), `12.9s` |
| Production build | `npm run build` (Next.js 16.5.0, no `CLOTHSY_API_KEY`) | Pass — 52/52 static pages generated, `/api/tryon` dynamic, `~25s` total |

### Not yet measured (aggregated from r1–r15, still open)

- **Real physical iPhone / iOS Safari: not measured.** No round ran on a real
  device: guided-demo tap → composite → history, share-sheet file PNG and its
  download fallback, outfit-board canvas, PWA install (Share → Add to Home
  Screen) and offline reload, wishlist copy/open-in-second-browser, checklist
  tick persistence, dark-mode and Vietnamese rendering, lazy-chunk first open,
  and the r15 CSP/SW-v2 activation all still owe one visual pass on a real
  iPhone before deploy/submission. Verification so far is build + SSR HTML +
  curl + unit/logic assertions + computed contrast ratios only.
- **Live Clothsy try-on: not measured in r1–r16.** Intentionally never invoked
  during the Checkpoint night — no credit spent, mock/demo mode only. The r15
  upstream URL/id validation is unit-tested against crafted payloads, not the
  real API; the first live run (response shape, result URL, expiry behaviour)
  must be tested once with a sample photo before any video or submission text
  claims a live AI result.
- **Deployed-site measurements still owed:** `/_next/image` optimizer status/bytes
  per catalogue host (this VM's DNS resolves public hosts to private IPs, so it
  cannot be measured locally — r8), live crawler/social-card rendering (r10),
  and real-device performance (r14 figures are local build bytes, not field
  timings).
- **Data gaps stated, not filled:** no sourced size chart exists for any of the
  31 pieces (r5 synthetic-fixture verified only); 25/31 pieces have no verified
  original listing; returns/sales/user impact has never been measured and is
  not claimed.
- Rate limiting remains in-memory per instance (r15); a production shop would
  want a shared store.
