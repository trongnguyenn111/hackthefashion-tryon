# Round 14 — Polish, 2-box try-on UI & honest catalogue

Date: 2026-12-05 (local work, NOT pushed, NOT deployed — awaiting approval).
Base: round 13 commit `77aa2f4` (local). Production still runs round 12
(`dpl_5bKSGbjfa3Yhrp5bDLnoUGbFejXG`).

Goal (user, 21:31 05/12): "Làm cho hoàn thiện chỉnh chu và như các app web lớn".
Plus two later orders, in priority order:
1. Redesign the TryOn Studio into 2 clear photo-upload boxes.
2. Apply `CATALOG-TRUTH-AUDIT.md` — rewrite the catalogue from verified real
   store prices/images only; drop anything without a real exact-item image.

## What was reviewed

- Live production homepage (fetched + read) and local round-13 code:
  `components/TryOnStudio.tsx` (1,289 lines, read fully), `SafeImage.tsx`,
  `BeforeAfter.tsx`, `app/layout.tsx`, `lib/cart.tsx`, `components/CartDrawer.tsx`,
  shop empty state, sticky buy bar, product-page breadcrumb (missing).
- Benchmarks actually read (text fetch, not invented): theaitools.tech
  (Google Shopping try-on), renderedfits.com (38 brands using generative AI
  try-on), unstore.io (Zeekit/Walmart "Be Your Own Model", ASOS Style Match).
- The audit file `CATALOG-TRUTH-AUDIT.md` (355 lines, read fully).

## Batch 1 — persistence, accessibility, breadcrumb (DONE, verified)

Prompt: `~/workspace/pwtest/carbon-r14-prompt.txt`. Coded by FCC (Opus 5.5
via AnyModel) — see "Incidents" for the 402 that killed that agent.

- **Sample photo persists across pages.** New `lib/personPhoto.ts`
  (sessionStorage key `vt-sample-photo-v1`, validated against
  `SAMPLE_PEOPLE` URLs). Picking a sample on home/shop now keeps it when
  opening a product page, and vice versa. "Start over" clears it.
- **Accessibility.** Skip link "Skip to main content" (`#main`) as the first
  element in `app/layout.tsx`; `<main id="main" tabIndex={-1}>`; focus moves
  to the result heading after a try-on finishes/errors/times out
  (`resultHeadingRef`, `tabIndex={-1}`); `prefers-reduced-motion: reduce`
  disables `.animate-spin` in `app/globals.css`.
- **Breadcrumb on product pages.** Home / Shop / Category / Product with
  `aria-current="page"` + `BreadcrumbList` JSON-LD; replaced the
  "← Back to shop" link.

Verification (coordinator, production server `next start -p 3109`):
probe `~/workspace/pwtest/probe-r14.mjs` **9/9 PASS** (stored sample after
pick; Maya `aria-pressed` on product page; "Đổi ảnh" shown when a sample is
applied; "Start over" appears and clears storage to null; first Tab focuses
the skip link; Enter lands on `#main`; breadcrumb 4 items + `aria-current` +
`BreadcrumbList` JSON-LD). tsc 0 errors, eslint 0 errors, build 0 errors
(55 routes).

## Batch 2 — 2-box try-on UI (DONE, verified)

Prompt: `~/workspace/pwtest/carbon-r14-ui-prompt.txt`. Coded by FCC.
`components/TryOnStudio.tsx` +470/−235 (now 1,367 lines).

- Two cards in `grid gap-4 grid-cols-1 sm:grid-cols-2`:
  - **Card 1 "Ảnh của bạn" + "Bắt buộc" badge** — big button
    "Tải ảnh của bạn lên" (becomes "Đổi ảnh" once a photo is set), sample
    pills below it.
  - **Card 2 "Ảnh món đồ" + "Tùy chọn" badge** — big button
    "Tải ảnh món đồ lên".
- Below the cards: "Hoặc chọn đồ trong catalogue" + the unchanged
  40-product grid (at the time; now 23 — see catalogue).
- Preselected mode (product page): garment summary in Card 2, no garment
  upload button. Look mode keeps the piece list. Step 3 + result column
  untouched; `#own-garment` id + `scroll-mt-28` kept.
- Try-on logic, Clothsy/mock switching, consent checkbox, result frame and
  size picker: **unchanged**.

Verification (coordinator): probe `~/workspace/pwtest/probe-r14-ui.mjs`
**11/11 PASS** (desktop cards side by side at the same y; badges; big upload
buttons; catalogue grid; sample Maya applies; mobile cards stacked, 0px
horizontal overflow; product page shows Card 1 and NO garment upload button
in preselected mode). tsc/eslint/build 0 errors.

## Catalogue rewrite — 23 honest items (DONE, verified)

Prompt: `~/workspace/pwtest/carbon-r14-catalog-prompt.txt`. Coded by FCC
(two runs — see "Incidents"); coordinator finished the verify-script updates
and all verification directly.

### What changed in `lib/products.ts`

- **23 products** (was 40): Part 4A 20 items + N21, N27, N28. Category counts:
  Outerwear 5, Dresses 7, Tops 4, Bottoms 3, Shoes 2, Accessories 2.
- Every price is a real store price from the audit (or re-verified live on
  2026-12-05): e.g. Nón Lá $24 → **$6/$9**, Áo Dài $99 → **$19/$29**,
  PLT sequin gown $46.80/$156 re-confirmed live, Jones Emerald Velvet Maxi
  $94 (12th Tribe, 4.9★, 17 reviews), Blondie Nites Sequin Minidress $129
  (Nordstrom, 5.0★, 1 review), MDU satin dress $27.04 (fresh price;
  audit said $28.81).
- **Ratings rule (hard):** `rating`/`reviews` are now OPTIONAL on `Product`.
  Only 5 items keep verified ratings — N02 4.1/1100, N03 4.6/450,
  N04 4.4/150, N08 4.9/17, N09 5.0/1. All other ratings were demo-invented
  and are gone. Guards everywhere ratings are read: shop Top-rated sort
  (unrated sorts last), product-page ★ line + JSON-LD `aggregateRating`
  omitted when absent, compare page (`highestRating` from defined ratings
  only), `ProductCard` (shows "—" when unrated), `QuickView`,
  `ProductReviews` (whole section hidden when unrated — no fabricated sample
  reviews shown as real), `styleFinder` sorts (`?? 0`).
- `sampleReviews()` returns `[]` and `ratingDistribution()` returns zeros
  when a product has no rating. `topRated()` filters to rated-only.
- **LOOKS rebuilt:** 13 looks, all from the new 23 IDs only (2–4 items each,
  real outfits). Homepage already uses dynamic `{PRODUCTS.length}` /
  `{LOOKS.length}` counts — no hardcoded "40" in visible copy.
- `lib/colorFamilies.ts`: families rebuilt from the new catalogue's real
  `colors` (Leopard → brown, Periwinkle → blue, Gold → yellow, …).
- New product IDs (kept where the item is identical): `flygo-faux-fur-cropped-jacket`,
  `omoone-leopard-faux-fur-coat`, `yimoon-faux-fur-lapel-jacket`,
  `madden-nyc-faux-fur-jacket`, `brown-suede-barn-jacket`,
  `silver-sequin-midi-dress`, `brown-sequin-backless-gown`,
  `jones-emerald-velvet-maxi-dress`, `blondie-nites-sequin-minidress`,
  `ao-dai-vietnam`, `cream-chunky-knit-sweater`, `red-turtleneck-sweater`,
  `navy-off-shoulder-striped-sweater`, `allegra-k-metallic-pleated-midi-skirt`,
  `wide-leg-jeans`, `santiny-faux-leather-leggings`,
  `dreampairs-block-heel-pumps`, `knee-high-leather-boots`,
  `pavoi-pearl-drop-earrings`, `non-la-vietnam`, `gago-ao-dai-yem-set`,
  `mdu-satin-midi-dress`, `fair-isle-knit-set`.

### Caveats (honest, do not hide)

- **N09 image↔SKU identity NOT proven via text fetch.** The Nordstrom image
  URL (`n.nordstrommedia.com/it/bc00b3dc-…jpeg`) was downloaded and viewed:
  it shows a periwinkle sequin mini dress with thin straps and a flared
  A-line — matching the audit description — but the text fetch could not
  prove that image belongs to the Blondie Nites SKU on the product page.
- **TRENDING "likes" reuse verified review counts.** The 4 trending badges
  now read "1.1K / 450+ / 150+ / 17+ likes", but those numbers are the
  products' verified *review* counts (N02/N03/N04/N08), relabelled as
  "likes". The numbers are real; the label is a stretch. TODO: relabel as
  reviews or drop the section.
- **N28 brand is the house label.** The Fair Isle set's shop has no brand
  name in the audit ("shop Shopee"), so it is branded "Velvet & Thread"
  (the file's convention for unbranded items) — not a claimed brand.
- **Nón Lá blurb has no "hot" label** — it is heritage only, per the audit.

### Dropped: 17 items (no real exact-item image — never use placeholders)

N22, N23, N24, N25, N26, N29, N30, N31, N32, N33, N34, N35, N36, N37, N38,
N39, N40. Text fetch could not extract a usable product photo for any of
them (Shopee meta pages, Zara placeholder-only category pages, tiny 123×160
thumbnail for N33, bot-blocked pages, review pages showing the wrong
variant). **These need a real browser opening the store pages to extract
product photos; if they stay unobtainable, they stay dropped and the
catalogue ships at 23 items.** Their prices were re-confirmed live where
possible (N31 759,000₫/$29.19, N32 259,600₫/≈$9.98, N39 185,000₫/$7.12,
N40 158,548₫/$6.10, N26 255,960₫/$9.84, N24 89.95 EUR, N25 59.95 EUR)
and are recorded here for the browser follow-up, not in the catalogue.

### Verify-script updates (coordinator, by hand)

`~/workspace/pwtest/verify-round.mjs`: 40→23 items, sitemap 48→31 URLs,
load-more 12→23 in one click (24/36 steps removed), size-M total 18 of 23,
brand "Velvet & Thread (4)" (4, not 3 — Nón Lá is also house brand),
Nordstrom search = 1, colour families 12→10 rendered (pink + grey have no
products; `COLOR_FAMILIES` filters `count > 0` by design), Black = 2 of 23,
Black+Yellow = 3 of 23, Red+Dresses = 2, image checks rewritten to the new
store URLs, compare expects Flygo + Omoone (featured order), look card
"Sequin Party Night", 0-look fallback product is now
`yimoon-faux-fur-lapel-jacket` (rated, so the reviews section still applies),
product JSON-LD check now expects 2 blocks (Product + BreadcrumbList),
wishlist shared view uses `ao-dai-vietnam`, look progress "1/3 pieces tried",
cart "away" state uses the $34 red turtleneck ($41 to go, 45%, total $42),
cart "unlocked" state uses the $119 silver-sequin dress, trending badges
1.1K/450+/150+/17+, og:title expects "Textured Sequin Sleeveless Midi
Dress", colour swatches ≥1 (silver-sequin has exactly 1 colour).
Style Finder matrix recomputed from the real catalogue with the app's own
logic (`~/workspace/pwtest/matrix-r14.mjs`): Party Cold [0,true] Mild [5]
Warm [5]; Work Cold [5] Mild [5] Warm [2]; Weekend Cold [5] Mild [9] Warm
[6]; Cozy Winter Cold [6] Mild [4] Warm [0,true]; Date Night Cold [1] Mild
[3] Warm [2]. Deep-link combo changed Party+Cold → Cozy Winter+Cold
(6 looks + 3 items; Party+Cold now has 0 looks — all Party pieces are base
layer). `~/workspace/pwtest/probe-r14.mjs` updated to
`/product/silver-sequin-midi-dress` + "Đổi ảnh" label (batch 2 renamed the
button from "Change photo").

## Verification — final numbers (all on `next start -p 3109`)

- `npx tsc --noEmit`: **0 errors.** `npx eslint .`: **0 errors.**
  `npm run build`: **0 errors, 55 routes** (23 product pages).
- `probe-r14.mjs`: **9/9 PASS.** `probe-r14-ui.mjs`: **11/11 PASS.**
- `verify-round.mjs` (desktop 1280×800 + mobile 390×844):
  **385 PASS, 0 FAIL** (run 5, clean server). 0 JS page errors, no horizontal
  overflow on either viewport.

Intermediate runs (all root-caused, none hidden):
- Run 2: 377 PASS, 8 FAIL — all 8 were stale test expectations (old product
  names/IDs, old counts), fixed in the script; the app was correct in 7 of
  them (the 8th, colour families 12→10, is correct app behaviour — empty
  families are filtered by design).
- Run 3: script CRASHED at the look-mode "Next piece:" click (unguarded
  click on a button that never appeared) — hardened with a guard that
  records a FAIL instead of aborting the suite.
- Run 4: 380 PASS, 4 FAIL — all desktop mock try-ons 429'd. Root cause:
  the in-memory mock rate limiter (10 try-ons / IP / 10 min) was already
  full from runs 2–3 + diagnostic probes sharing one IP (localhost).
  Confirmed live: a diagnostic probe's `/api/tryon` POST returned
  **429 Too Many Requests**. This is correct app behaviour (the limiter
  protects the Clothsy key; mock mode just happens to share the budget) —
  not a bug. Fix was procedural: restart the 3109 server (clears the
  in-memory limiter) and run the suite once, cleanly — run 5: 385/385.

## Incidents during round 14

- **AnyModel 402 (Opus 5.5 out of credits).** ~15:17 UTC 05/12 the FCC
  batch-1 agent died on `POST https://anymodel.org/v1/chat/completions`
  402 Payment Required (159× in `~/.fcc/logs/server.log`, fresh 402s still
  at 15:32–15:33 UTC). FCC kept working via its FreeLLMAPI fallback
  (trivial test "FCC-OK" in ~15 s). Batch 2 + catalogue runs used the
  fallback. **AnyModel status must be checked before round 15**; if still
  402, the coder falls back to FreeLLMAPI (weaker) or FreeModel
  gpt-6.2-astra (FreeLLMAPI keyId 12).
- **VM restarted twice mid-run** (~16:03 and ~17:55 UTC 05/12, ~2 h cycle).
  Restart 1 killed the first catalogue run after ~10 min (no file changes
  lost — it had not written anything yet). Restart 2 killed the second
  catalogue run after ~110 min — but the code was already written, so the
  coordinator finished the remaining work (verify-script updates +
  verification) directly instead of launching a third FCC run.
- **`next dev` does not hydrate in the sandbox headless-shell browser.**
  Clicks reached the DOM but React state never updated (HMR websocket
  handshake fails — likely the sandbox egress proxy breaks dev websockets).
  Same clicks worked immediately on `next start`. **Rule: always verify
  against `next start -p 3109`, never `next dev`.**
- **Rate limiter vs test suite (see above).** The suite makes exactly 10
  mock try-on calls per full run (5 desktop + 5 mobile) — exactly the mock
  budget. Any probe or repeat run inside the same 10-minute window trips
  429s. Lesson: restart the 3109 server (or wait out the window) before a
  clean full-suite run; never run probes between the restart and the suite.

## Files changed (vs round 13 commit 77aa2f4)

- `lib/products.ts` — catalogue rewritten: 23 items, optional ratings,
  13 looks rebuilt (1,095 lines changed).
- `components/TryOnStudio.tsx` — 2-box UI (+470/−235), batch-1
  persistence/focus changes.
- `lib/personPhoto.ts` — NEW: sessionStorage sample-photo helpers.
- `app/layout.tsx` — skip link + `<main id="main">` (plus provider
  re-indentation by the batch-1 agent, cosmetic).
- `app/product/[id]/page.tsx` — breadcrumb + BreadcrumbList JSON-LD,
  conditional ★ line / JSON-LD `aggregateRating` / meta description.
- `app/globals.css` — `prefers-reduced-motion` disables `.animate-spin`.
- `app/compare/page.tsx`, `app/shop/page.tsx`, `components/ProductCard.tsx`,
  `components/ProductReviews.tsx`, `components/QuickView.tsx`,
  `lib/colorFamilies.ts`, `lib/styleFinder.ts` — rating-optional guards
  and colour-family rebuild.
- `CATALOG-TRUTH-AUDIT.md` — untracked reference (audit source, keep).
- Test tooling (not shipped): `~/workspace/pwtest/verify-round.mjs`
  (23-item expectations), `probe-r14.mjs`, `probe-r14-ui.mjs`,
  `matrix-r14.mjs` (Style Finder matrix calculator).

## Addendum — Shopee market prices (2026-12-06, local, NOT pushed)

User's order: the round-14 prices (Nón Lá $6/$9, Áo Dài $19/$29) were STILL
too expensive — use real Shopee market prices, anchored to one exact listing
each. Both listings were opened live and read from their JSON-LD offers
(crawled 2026-12-05 18:26 UTC). Exchange rate used: **25.000₫/USD** (stated
on every price below).

| Item | Old (r14) | New | Anchor listing (Shopee, opened live) |
|---|---|---|---|
| Nón Lá Việt Nam | $6 / $9 | **$3.01, no compareAt** | "Nón lá trắng, Nón Huế giá rẻ, dày dặn, 16 vành, 40 cm…" — **75.330₫** single price, 5.00★ (34 ratings). 75.330/25.000 = $3.01. No compareAt: the listing shows no original price. https://shopee.vn/product/1106204374/24258964356 |
| Áo Dài Việt Nam | $19 / $29 | **$4.48 / $5.60** | "Áo dài trắng truyền thống 4 tà may sẵn vải lụa cao cấp 2 lớp…" — **112.000₫** sale / **140.000₫** gốc (-20%), 4.85★ (34 ratings). 112.000/25.000 = $4.48; 140.000/25.000 = $5.60. The listing's price is a variant range (112.000–256.000₫); the displayed "from" price is used. https://shopee.vn/product/337678144/14601017019 |

Why the r14 proposals were still high: the audit anchored Nón Lá to the same
75.330₫ listing but proposed $6 (≈156.000₫, ~2× the listing); Áo Dài's $19
(≈475.000₫) sat above the anchor listing's whole range (112.000–256.000₫).
The user was right both times — the fix takes each listing's own price.

### Code changes (this addendum only)

- `lib/products.ts`: `ao-dai-vietnam` price 19→4.48, compareAt 29→5.6;
  `non-la-vietnam` price 6→3.01, compareAt removed. New optional field
  `Product.shopUrl` holds the anchor listing URL for both items (with a
  comment per item recording the VND price, rate and listing name).
  `TRENDING` field `likes` renamed `reviews` (data unchanged).
- `app/product/[id]/page.tsx`: when `shopUrl` exists, shows "See the real
  Shopee listing this price comes from ↗" under the price (external link,
  only on these two pages today).
- `app/page.tsx`: trending badge now reads "Trending on TikTok · {n}
  reviews" (the numbers were always the verified review counts — the old
  "likes" label was a stretch, see caveats above; fixed, not just noted).
- Everything else that shows these prices (FAQ heritage answer, lookbook
  "Sài Gòn Heritage" total now **$7.49** = 4.48+3.01, shop, compare, cart,
  product JSON-LD `offers.price`, OG meta title) reads `PRODUCTS`
  dynamically — no other file needed a price edit.
- Try-on/mock/live logic, Clothsy integration and key: **untouched**.

### Verification (all on `next start -p 3109`)

- `npx tsc --noEmit`: **0 errors.** `npx eslint .`: **0 errors.**
  `npm run build`: **0 errors, 55 routes.**
- Focused probe `~/workspace/pwtest/probe-r14a-prices.mjs` (no try-on calls,
  keeps the mock budget intact): **16/16 PASS** (exact price paragraphs,
  JSON-LD prices, Shopee links, trending "reviews" badges, FAQ new prices,
  shop prices, heritage look total $7.49). Two probe fixes were probe bugs,
  not app bugs: FAQ answers sit in closed `<details>` (innerText hides
  them — switched to textContent) and the shop loads 12 products first
  (click "Load more" before checking $3.01).
- `verify-round.mjs` (desktop 1280×800 + mobile 390×844): **393 PASS,
  0 FAIL** (run 2, clean server; 385 r14 checks + 8 new r14a checks).
  Run 1: 389 PASS, 4 FAIL — all 4 were a script-order bug I introduced
  (my r14a block navigated to the áo dài page, then the r8 non-la
  "no size recommender / no size chart" checks ran against the áo dài
  page, which correctly HAS a recommender). Fixed by navigating back to
  the non-la page; the app was correct. No app code changed between runs.

## Not done / needs the parent

- **17 dropped catalogue items** need a real browser to open store pages
  and extract exact product photos (see list above). Text fetch failed for
  all of them.
- **NOT pushed, NOT deployed** — round 13 + round 14 wait for the user's
  approval tap (same as before). After deploy, the new Vercel slug URL
  (`hackthefashion-tryon-by-nguyentrongnguyen.vercel.app`) goes live; use it
  for the Arbiter/HackTheFashion submissions.
- **Clothsy key still pending** (expected ~01:08 06/12) — app still in MOCK
  mode; mock/live logic untouched in this round.
- **TRENDING "likes" label** (see caveats) — numbers are real review counts
  relabelled; worth fixing to "reviews" in a later round.
- **AnyModel 402** — check before round 15 (see incidents).
