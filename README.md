# Velvet & Thread — AI Virtual Fitting Room

An AI virtual try-on storefront built for **HackTheFashion Global'26** (Try-On Commerce track, Devpost).
Shoppers upload a photo, pick a garment, and see themselves wearing it before they buy — with size
and fit guidance designed to help them decide first (returns impact has not been measured and is
not claimed).

- **Live demo / repo:** see the Devpost submission for the deployed link.
- **Track:** Try-On Commerce
- **Team:** Trọng Nguyễn Web Studio (solo — Nguyên Trọng)
- **Powered by:** [Clothsy AI try-on API](https://clothsyai.fabricvton.com/docs/api/)

## What it does

| Feature | Where |
| --- | --- |
| AI virtual try-on — upload your photo + pick any garment (or upload your own garment photo) | Home Studio (`/`), every product page |
| **My Try-Ons** — local on-device try-on history (`localStorage`, max 24 entries, quota-safe compact derived result thumbnails, cautious 24 h live-link expiry & dead-link pruning, enlarge, download, delete / clear all) | `/my-tryons`, linked from header & Studio results |
| **Side-by-side & slider comparison** — compare any 2 saved try-ons side by side or with a slider, plus enlarged before/after comparison against your original photo in the Studio | `/my-tryons`, Studio result modal |
| **Compare-to-shop** — every result in My Try-Ons, the enlarge lightbox, the compare modal (side-by-side + slider) and the Studio shows the garment name resolved from the real catalogue by stable `productId`, plus **View original listing** only where the catalogue carries a verified `shopUrl` (6 of 31 pieces); otherwise **Source unavailable** — never a guessed link, and the internal product page is never passed off as the original listing. Results carry the label *"AI visualization, not a fit or size recommendation"* (simulated previews: *"Simulated visualization — not AI, and not a fit or size recommendation"*) | `/my-tryons`, Studio results |
| **One-tap guided demo** — sample photo (Maya) + a real catalogue piece (LOMON Fuzzy Sherpa Fleece Vest) run to a clearly labelled **SIMULATED** result in one tap, composited entirely in the browser: no upload, no `/api/tryon` call, no Clothsy credit — in live mode too | Home Studio (`/`) |
| **Judge demo checklist** — one page walking the whole Checkpoint flow in order (guided SIMULATED demo → live-vs-demo badge → real catalogue → verified source links → SIMULATED outfit board → honest size labels → ids-only wishlist share → offline/privacy limits), each step badged SIMULATED / real data / AI-only-when-live, with tick-off progress persisted in the judge's browser only and a print view. Every count, name, price and link is derived from the real catalogue at build time (31 pieces, 6 verified original-listing links, 25 source-unavailable), so it cannot drift from the data | `/demo`, linked from the Studio guided-demo box + footer |
| **Checkpoint Before / After** — presentation page contrasting the 6 Dec 2026 baseline (commit `5b91928`, already a working storefront: Studio + Shop + Lookbook + Style Finder + Compare + Wishlist over the same 31-piece catalogue) with the Checkpoint-week build, row by row (result history, guided SIMULATED demo, verified source links, share card, outfit board, honest size labels, offline shell, catalogue images), each “After” linking to the live feature. Baseline facts are from the `5b91928` tree (9 page routes → 14 incl. this page); current counts are derived from the catalogue at build time; no performance/sales/user numbers are claimed, and what did not change (catalogue, Clothsy pipeline, demo checkout, AI-only-when-live) is stated on the page | `/before-after`, linked from footer + `/demo` |
| **Privacy-safe sharing + share card** — Web Share API with clipboard fallback for result links; plus a **Share card (PNG)** on every My Try-Ons card and in the enlarge lightbox: a 1080×1350 canvas card drawn on-device from the saved derived result thumbnail (never the original photo, never fetching the live Clothsy URL, so it still works after the 24 h link expires) with the catalogue garment name, real catalogue price/brand, the verified original-listing link where the catalogue carries one (otherwise the labelled Velvet & Thread product page, or **Source unavailable** with no invented price for custom garments), and an honest **AI-GENERATED** / **SIMULATED — NOT AI** badge + disclaimer. Delivered via Web Share with files when `navigator.canShare({ files })` allows, otherwise downloaded as PNG | Studio results, `/my-tryons` |
| **Outfit Builder (simulated board)** — pick one real catalogue **Top** (4 in catalogue) + one real catalogue **Bottom** (6 in catalogue, real `category` data) and save the pair to My Try-Ons as a clearly labelled **SIMULATED OUTFIT — NOT AI** board: a canvas composite of the two catalogue thumbnails (SIMULATED band baked into the saved thumbnail; two catalogue photos side by side if canvas is blocked), real total price (sum of both catalogue prices), and a shop row per piece — **View original listing** only where the catalogue carries a verified `shopUrl` (2 of 6 bottoms, 0 of 4 tops), otherwise **Source unavailable** next to the labelled product page. Nobody is shown wearing the outfit: no photo upload, no `/api/tryon` call, no Clothsy credit, in live mode too. Share cards stay single-garment only, so an outfit board explains that instead of making a one-piece card | `/outfit-builder`, saved boards in `/my-tryons` (card, lightbox, compare) |
| Product-page try-on with the item pre-selected | `/product/[id]` |
| Size & fit guidance (usual size adjusted by the catalogue fit label, always labelled **Low — rough estimate** with the reason; garment measurements shown only from a sourced `sizeChart` — none of the 31 catalogue pieces carries one, so every product page says **size data unavailable from source**, with the verified original listing linked for the 6 pieces that have one; no generic chest/foot/waist chart, no height/weight collected) | Product pages |
| Cart + demo checkout (add to cart, shop the whole look, demo order confirmation — no payment, no card) | Header cart, product pages, lookbook |
| **Shareable wishlist** — **Share wishlist** copies a link that encodes only real catalogue `productId`s (`/wishlist?ids=<id>,<id>`; no name, email, cart sizes/quantities, or photos). Opening it restores the shared list with **Save all to my wishlist**, a **View in shop** link per piece, and **Original listing** only where the catalogue carries a verified `shopUrl` (6 of 31 pieces; otherwise **Original listing unavailable** — same per-piece links in the cart drawer). Ids no longer in the catalogue stay visible as **Unavailable** instead of silently dropping out | `/wishlist`, header cart |
| Shoppable lookbook — complete outfits, try each piece, shop the whole look | `/lookbook` |
| **Catalogue search / filter / sort** — multi-word search over the real entry text (name, brand, category, blurb, fabric, colours, sizes, fit, its own price, verified source), category pills with real counts (All 31 · Dresses 9 · Outerwear 6 · Bottoms 6 · Tops 4 · Shoes 4 · Accessories 2), occasion/colour/brand/size filters, price buckets with computed counts (Under $50: 20 · $50–$100: 5 · Over $100: 6; catalogue list prices $3.01–$450) plus min/max fields with an inverted-range warning, and a **shop-source filter** grouped only by verified original-listing hostname (Amazon (amazon.com) 4 · Shopee (shopee.vn) 2 · Source unavailable 25 — brand/photo host is never treated as the shop). Sort by price low→high / high→low (deterministic name tie-break), rating (unrated last, none invented) or name; every active search/filter/sort lives in the URL (`/shop?q=…&category=…&source=shopee.vn&sort=price-asc`) so filtered views are shareable. Product cards show the same provenance: **Original listing · host ↗** or **Source unavailable** | `/shop` |
| **Light / dark mode + accessibility pass** — header toggle (44px, `aria-pressed`) with the choice saved on-device (`localStorage` `vt-theme`), following the OS `prefers-color-scheme` until the user chooses, applied before first paint so there is no flash of the wrong scheme; the whole site themes from the ink/cream/accent design tokens, product photos are never dimmed or recoloured. Site-wide contrast audit (computed WCAG ratios): secondary text raised from ink/35–60 (2.19–4.47:1 on cream) to ink/65 (5.26:1), accent-panel text and AI/simulated badges raised above 4.5:1, placeholder text set to a measured 65% ink, and a 2px `:focus-visible` outline floor (accent 4.85:1 light / 8.10:1 dark) that also covers form fields whose only cue was a 1px border change, with a forced-colours fallback | Header, everywhere |
| **English / Tiếng Việt main interface** — VI/EN segmented toggle in the header (44px targets, `aria-pressed`), choice saved on-device (`localStorage` `vt-lang`, synced across tabs); a Vietnamese browser language starts in Vietnamese until the user chooses, and `<html lang>` follows the choice. Translated scope (105/105 strings): skip link, header nav/badge/cart/wishlist/my-try-ons/theme/mode widgets, footer, home page sections, PWA banner and back-to-top. **Explicit fallback:** any string missing a translation renders the English source text (never blank; dev console warns once per missing key), and the footer states in both languages that untranslated pages/catalogue data stay in English — the try-on studio internals, other pages, product/occasion names, SEO metadata and share cards are not translated yet | Header, home, footer |
| **Performance pass (measured, TryOn r14)** — interaction-only UI (cart drawer + demo checkout, Quick View, comparison modal) is split out of every route's initial JS and mounted on first open (cart chunk prefetched at idle except on Save-Data/2G); image `srcset` ladder capped at 1600w (widest slot is the 576px hero / 50vw product photo in a 1152px container); Playfair Display ships only the used 600 weight. Initial JS per route fell 7.3–24.8KB raw (e.g. FAQ/about 675,029→650,272B, home 743,800→723,401B), home HTML 280,836→266,190B, font files 331,224→257,332B total. AVIF was measured and rejected: at q75 the hero was 21,850B WebP vs 31,787B AVIF (828w) with ~20x slower encode, so the optimizer stays WebP-only | Everywhere |
| **Security & privacy hardening (TryOn r15)** — `/api/tryon` only accepts the bundled sample-person / catalogue-garment image URLs (arbitrary https URLs, incl. private-IP literals, are rejected instead of being fetched by Clothsy or echoed in mock mode); uploaded photos are identified by magic bytes (not the declared MIME type) and EXIF/text metadata is stripped server-side before the mock echo or Clothsy upload, with upload filenames never forwarded; cross-site POSTs are refused, bodies over 8.5 MB are rejected before parsing, rate limiting keys on the proxy-set client IP (a spoofed first `X-Forwarded-For` entry cannot reset the budget), every API answer is `Cache-Control: no-store`, and upstream Clothsy wording/result URLs are validated and never echoed or logged verbatim. Site-wide CSP + `nosniff` / frame-deny / referrer / permissions / COOP / HSTS headers (static pages keep `'unsafe-inline'` script/style — a nonce CSP would force dynamic rendering of every route), no `X-Powered-By`; tampered `localStorage` (cart quantities, wishlist/compare/recent ids, helpful counts) is capped/deduped/validated and storage writes are quota-safe; share-link ids and shared names are stripped of bidi/control characters; the service worker no longer caches query-string navigations or the personal pages | `/api/tryon`, everywhere |
| Demo / mock mode when no API key is set — clearly labelled mock results | Everywhere (header badge + banner) |
| **Installable PWA + offline catalogue shell** — web app manifest + icons (192/512/maskable/apple-touch) and a service worker (`public/sw.js`) that caches only the static shell: pages you already visited reopen offline with text/prices, unvisited pages get an honest `/offline` fallback, and an offline banner + browser-offered install prompt appear when applicable. **AI try-on needs an internet connection** (server `/api/tryon` + Clothsy) and is never served from cache; `/api/*`, uploads, cross-origin product/result photos and the `/_next/image` optimizer are never cached, so **user photos/results never enter Cache Storage** and product photos may be missing offline | Install prompt / home screen, `/offline`, FAQ |

## How the try-on works

Live mode uses Clothsy's **async create + poll** pattern (the one the Clothsy docs recommend for
storefronts; the `/tryons/sync` endpoint is meant for scripts/batch jobs and is not used). No
request is ever held open while the image renders, so everything fits Vercel Hobby's 60 s limit.

1. The browser sends the shopper's photo (multipart form) to our **server-side** Next.js route
   `POST /api/tryon`. The Clothsy API key **never** reaches the browser.
2. The server uploads the photo to `POST /api/v1/images` (field `file`, capped at 20 s per
   upload) and gets an `img_…` id.
3. The server creates the try-on with `POST /api/v1/tryons` (person image id + the garment's
   public HTTPS URL, `title`, `consent: true`, and an `Idempotency-Key`; capped at 15 s). Clothsy
   answers straight away with `{ id, status: "pending", pollUrl }`.
4. Our route answers **`202` immediately** with
   `{ ok: true, mode: "live", pending: true, tryOnId, status: "pending" }`.
5. The studio polls `GET /api/tryon?id=<tryOnId>` every 3 s (which calls
   `GET /api/v1/tryons/{id}` once per check), showing progress steps and the elapsed time. That
   route always answers `200` with `{ status: "pending" | "success" | "failed", resultUrl, message,
   tryOnId }` — a failed try-on is still `200`, so clients check `status`, not the HTTP code.
6. On `success` the `resultUrl` (hosted by Clothsy and loaded through this app's Next.js Image
   Optimizer when viewed) is shown with an **AI-generated** label (links work for up to 24 hours
   and may expire sooner); on `failed` the shopper sees a friendly message. If the result isn't
   ready after ~150 s the studio stops polling and shows the try-on id with a manual **Check
   status** button — it never re-submits, which would spend another credit.

One finished try-on costs 1 Clothsy credit; failed try-ons are refunded automatically.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Required? | Notes |
| --- | --- | --- |
| `CLOTHSY_API_KEY` | No — but needed for real try-ons | Hackathon key (100 try-ons) emailed after the Google Form, or from the Clothsy platform → Developer API. **Server-side only. Never commit it, never put it in browser code.** |

**Without a key the app runs in demo/mock mode:** try-ons return the shopper's own photo, and the
studio composites a clearly labelled **SIMULATED PREVIEW — NOT AI** (garment image placed over the
photo as an illustration, with a before/after toggle) so the demo still shows the garment "on the
person". Nothing in mock mode pretends to be a real AI result. Add the key and restart — no code
changes needed.

**When the key arrives — test 1 real try-on immediately** (before recording any demo video):
`CLOTHSY_API_KEY` in `.env.local`, restart, run one try-on with a sample photo, and check the
server logs — the Clothsy client (`lib/clothsy.ts`) parses several response shapes defensively
(`{id}` / `{data:{id}}`, `resultUrl` / `result_url`, `success` / `completed`), but the real shape
has never been seen yet. If it differs, fix the parsers first.

**Rate limiting (in-memory, per IP):** `POST /api/tryon` allows 5 try-ons / 10 min in live mode
(each costs a credit) and 10 / 10 min in mock mode. Status polling (`GET /api/tryon?id=…`) allows
~40 checks / minute (the studio uses ~20). Over a limit the route returns `429` with `Retry-After`,
and the studio backs off accordingly. The client IP comes from the proxy-set
`x-real-ip` (or the last `x-forwarded-for` entry), never the client-claimed first entry.

## SEO, social cards & structured data

- Every main route has its own title, description, canonical URL, Open Graph
  card and Twitter card, all built by one helper (`lib/seo.ts`
  `pageMetadata`). Client-component pages (`/shop`, `/lookbook`, `/compare`,
  `/wishlist`) carry their metadata in a sibling server `layout.tsx`; shop
  and lookbook descriptions read their piece/look counts from the real
  catalogue, so the numbers cannot drift.
- Personal, `localStorage`-only pages (`/my-tryons`, `/compare`, `/wishlist`)
  and the `/offline` fallback are `noindex` and excluded from
  `sitemap.xml` — they are empty for a crawler — while their share cards
  still work. The sitemap lists every indexable route: 9 static pages plus
  one entry per catalogue product, with no `lastModified` stamp (there is
  no per-route change time to report honestly).
- Structured data stays truthful for a demo fitting room that sells
  nothing: product JSON-LD carries name, photo, description, category and
  brand only — **no `offers`/price/`InStock` claim and no
  `aggregateRating`** (catalogue ratings come from retailer listings and
  the written reviews are labelled samples, so neither is presented as
  this site's own review data). Home carries `WebSite` (with a
  `SearchAction` pointing at the real `/shop?q=` search) and
  `Organization`; `/faq` carries `FAQPage` generated verbatim from the
  questions and answers rendered on the page.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import it in Vercel (framework preset: Next.js).
3. In **Settings → Environment Variables**, add `CLOTHSY_API_KEY` (Production). Redeploy.
4. Note: the try-on route keeps `maxDuration = 60` (the Vercel Hobby cap) only as a safety net.
   Because the flow is async, no request waits for the image: the create request is at most
   2 uploads × 20 s + 15 s, and each status check is capped at 10 s.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build (type-check + build; lint is separate)
npm run start   # serve the production build
npm run lint    # eslint
```

## Privacy & responsible use

- Try-ons only run on photos of **adults who have given consent** — the UI requires a consent
  checkbox before every try-on, and `consent: true` is sent to the API.
- Original raw uploaded photos are never saved to a database or disk on this app, never persisted
  in history, and never shared. In live mode, uploaded photos are sent to Clothsy AI solely to
  generate the try-on and are deleted automatically (at most 35 days).
- **My Try-Ons** keeps up to 24 recent try-on entries on this device in browser `localStorage` (no
  account, no history database), including garment metadata and a **compact derived preview
  thumbnail** (`<=280px` JPEG of the finished result or simulated composite), with quota-safe
  fallback and one-tap **Clear all history**.
- **Live AI result images** are hosted by Clothsy for up to 24 hours (links may expire sooner;
  expired `resultUrl` links are pruned automatically from history while keeping local thumbnails)
  and are loaded through this app's server (Next.js Image Optimizer) when viewed in the browser.
- **Offline shell privacy:** the service worker caches only same-origin static assets and page HTML you visited. It never caches `/api/*`, non-GET uploads, cross-origin images (catalogue photos, live Clothsy results), `/_next/image` (which can proxy result images), navigations with a query string (shared wishlist ids, shop searches) or the personal pages (`/my-tryons`, `/wishlist`, `/compare`) — user photos, results and shared-link ids are never stored in Cache Storage. AI try-on requires a network connection.
- **Upload metadata:** EXIF/text metadata (incl. GPS) is stripped from uploaded JPEG/PNG photos on the server before the demo-mode echo or the Clothsy upload, and upload filenames are never forwarded or saved as a try-on name.
- Every try-on result is labelled on screen as **AI-generated** (live mode) or **SIMULATED — NOT
  AI** (demo mode), including in history cards, comparisons, shared messages, and share cards.
  Share cards are generated on-device from the saved derived result thumbnail only — the original
  photo is never an input to the card and is never shared.
- Try-on results are a visualization only — *"AI visualization, not a fit or size
  recommendation"* — and original-listing links are shown only where the catalogue carries a
  verified listing URL for that exact `productId`; otherwise the UI says **Source unavailable**
  rather than guessing.

## Checkpoint week (Dec 23–24, 2026, rounds r1–r16)

Sixteen closing rounds on top of the 6 Dec baseline, each documented with its own
verification table and "not yet measured" list in
[CHECKPOINT-PATCH-NOTES.md](CHECKPOINT-PATCH-NOTES.md): r1 My Try-Ons
history/compare/share · r2 compare-to-shop + guided SIMULATED demo · r3 share
card · r4 outfit builder · r5 honest size data · r6 PWA/offline shell · r7
shareable wishlist · r8 judge checklist (`/demo`) + image optimization · r9
before/after page (`/before-after`) · r10 SEO/sitemap/honest JSON-LD · r11
catalogue search/filter/sort · r12 light/dark + accessibility audit · r13
Vietnamese/English interface · r14 measured bundle/image performance · r15
security/privacy hardening · r16 docs sync + this video script. The 31-piece
catalogue, the Clothsy pipeline and demo checkout did not change; AI labelling
still appears only when a live Clothsy run produced the result.

### Demo video script (1–3 min, target ≈2:30)

Record in English UI; flip to Tiếng Việt once on camera. Never show an API key,
`.env` file, or a real shopper's original photo, and keep every **SIMULATED —
NOT AI** badge in frame.

| Time | On screen | Say |
| --- | --- | --- |
| 0:00–0:15 | Home Studio, live/demo badge | "Velvet & Thread — see a garment on you before you buy. The badge always says whether this is live AI or a simulated demo." |
| 0:15–0:40 | One-tap guided demo → SIMULATED result | "One tap runs a guided demo in the browser: no upload, no API call, no credit — labelled SIMULATED, not AI." |
| 0:40–1:05 | Real try-on **only if a live Clothsy run was verified first**; otherwise demo-mode try-on, narrated as simulated | Live: "The photo goes to our server route, Clothsy renders asynchronously, we poll — the key never reaches the browser." |
| 1:05–1:25 | `/my-tryons` history, slider compare, share card | "Results save on-device only. Compare with a slider; share a card drawn on-device — your original photo is never shared." |
| 1:25–1:45 | Source row + `/shop` filters | "Only 6 of 31 pieces have a verified original listing; the rest honestly say Source unavailable. Filters run on real prices and sources." |
| 1:45–2:05 | `/outfit-builder` + size panel | "A labelled simulated board of two real pieces with a real total. Size guidance admits Low confidence and missing source data — nothing invented." |
| 2:05–2:20 | Dark-mode + Tiếng Việt toggles, `/demo` flash | "Dark mode, Vietnamese/English interface, and a judge checklist with honest badges." |
| 2:20–2:30 | `/before-after`, closing frame | "Honest labels, real data, privacy by design. Velvet & Thread." |

### Verification status — not yet measured

- **Real iPhone / iOS Safari: not yet measured.** All Checkpoint rounds were
  verified by lint + TypeScript + production build + SSR/curl checks + unit and
  logic assertions + computed contrast ratios. Guided demo, share-sheet PNG,
  outfit-board canvas, PWA install/offline reload, wishlist sharing, dark mode,
  Vietnamese rendering and the r15 CSP/service worker still owe one visual pass
  on a physical iPhone before submission.
- **Live Clothsy: not yet measured in rounds r1–r16.** No live call was made and
  no credit spent during Checkpoint week (mock/demo mode only). Before claiming
  a live AI result in the video or submission, run one real try-on with a sample
  photo and confirm the response shape end to end (see "When the key arrives").
- Optimizer byte savings per catalogue host and live social-card/crawler
  rendering need the deployed site and are not claimed yet; no sourced size
  chart exists for any piece, and 25/31 pieces have no verified original
  listing — both stated in the UI rather than filled with invented data.

## Submission checklist (Devpost)

- [ ] Code repository URL (this repo — public, MIT licence)
- [ ] Text description (features, track, shopper/retail value)
- [ ] Screenshots of the working project
- [ ] Demo video, 1–3 minutes, public on YouTube (script above; show the Clothsy API integration only after one verified live run, otherwise narrate demo mode as SIMULATED)
- [ ] Testing link (Vercel deployment) — no login needed
- [ ] Team representative: Nguyên Trọng

## Licence

MIT — see [LICENSE](LICENSE).
