# Round 18 — Heritage ratings go live, FAQ stops calling real data "demo"

Base: local `18560f1` (round 17, 395/395 PASS). **Local commit only — NO push, NO deploy.**
Production stays on round 14B until Trọng approves the batch push (rounds 15–19).

## What changed

### 1. Heritage ratings — real data that was already in the comments

Both heritage pieces had a verified Shopee rating recorded in the code
comments (read live from the listing JSON-LD during the round-14 price
fix) but no `rating`/`reviews` field, so their product pages showed no
rating at all:

| Product | Rating now shown | Source (already documented) |
|---|---|---|
| Nón Lá Việt Nam | **5.0★ / 34 ratings** | Shopee listing 1106204374/24258964356, JSON-LD read 2026-12-06 |
| Áo Dài Việt Nam | **4.85★ / 34 ratings** | Shopee listing 337678144/14601017019, JSON-LD read 2026-12-06 |

Added as `rating`/`reviews` fields in `lib/products.ts` with source
comments. Side effect, honest and expected: the homepage "Featured
styles" (top 4 by rating, then review count) now leads with the Nón Lá
(5.0★/34) and includes the Áo Dài (4.85★/34). The catalogue now has
**8 products with real verified ratings** (was 6).

### 2. Honesty labels — the app was calling its own real data "demo"

The `ProductReviews` section only renders when a verified rating
exists, yet every label called it demo data — and the FAQ said the same:

- `components/ProductReviews.tsx` header: "Sample reviews from our
  demo catalogue · 454 reviews · ★ 4.4" → now **"★ 4.4 · 454 real
  ratings · the written reviews below are samples"**. The distribution
  note changed from "Deterministic distribution from this demo item's
  rating" → **"Illustrative breakdown derived from the real rating and
  count above."** The component JSDoc now records the honest split:
  rating + count are real; written reviews are samples; distribution
  and fit bars are illustrations derived from the real rating.
- `app/faq/page.tsx` — "Are the ratings and reviews real?": was
  "No. Ratings, review counts and review texts are sample data…".
  Now: **"Partly. The star rating and review count are real — taken
  from the actual retail listing (e.g. the Nón Lá's 5.0★ from 34
  ratings and the Áo Dài's 4.85★ from 34 ratings come from their
  Shopee listings, linked on the product pages). Products without a
  verified rating show no rating at all. The written review texts, the
  star-breakdown chart and the fit bars are illustrations built from
  that real rating."** (FAQPage JSON-LD updates automatically — it is
  generated from the same answers.)
- `app/faq/page.tsx` — "Can I actually buy something here?": was
  "Prices are demo prices in USD, not real listings." That became false
  in rounds 14/14B: every price was checked against a real retail page
  (see `CATALOG-TRUTH-AUDIT.md` verdict table: KEEP 11 already matched
  real pages, FIX PRICE 20 corrected to real pages, 14B restores priced
  from Zara/Amazon). Now: **"Prices in USD are checked against real
  retail pages (the product's own listing where one is linked on the
  product page, otherwise a market reference for the same kind of item)
  and converted where the page is in another currency — not invented
  numbers — but nothing here is actually for sale."** The demo-store /
  demo-checkout / no-payment part of the answer is unchanged and still
  true.

### 3. Look photos — hunted again, KEPT both (no candidate beat them)

Six new Pexels candidates were downloaded and VIEWED directly
(`~/workspace/pwtest/r18-images/`) before deciding:

**Satin Midi & Knit (current 26831927: cream knit + green satin skirt)**
- 29815835 — white cable-knit + white/black STUDDED mini skirt
  (not satin, not midi). Reject.
- 9814503 — beige cable-knit polo + BROWN pleated skirt, head
  cropped, no full outfit. Reject.
- 19097370 — black-and-white, white ribbed knit + BLACK midi skirt
  (not cream satin). Reject.

**Suede Mini & Knit (current 21367282: rust matte suede mini + white V-neck)**
- 16171068 — black-and-white, BLACK mini skirt + leather jacket,
  no knit. Reject.
- 32498771 — brown LEATHER mini (shiny — the exact defect round 16
  fixed), black top, black knee-high boots. Reject; viewing it
  confirms why round 16 replaced it.
- 24345871 — navy vest + striped shirt + BEIGE pleated mini, tan
  work boots (not suede, not rust). Reject.

Both photos stay, with the round-18 hunt recorded in the look comments
in `lib/products.ts`. The caveats stand unchanged: satin skirt is green
(not cream), suede top is a white V-neck (not the cream knit), no boots
in either frame.

## What was NOT done / still stuck

- **N33 LOMON vest image↔SKU still NOT proven.** Per the task, not
  attempted again this round — no fabrication. The vest stays as it was.
- **9 catalogue items still dropped** (8 Shopee + N29 Akivide) —
  unchanged. Shopee was NOT retried (blocked in cloud, per the task).
- **Clothsy key still pending** — app still MOCK; Arbiter submission
  still lacks demo/screenshot/video before 2026-12-21 12:00 VN time.
- **Sandbox-only image limitation (not an app bug).** Same as rounds
  15/16/17: the Next.js image optimizer returns 400 for EVERY remote
  host in this sandbox (egress proxy resolves CDNs to private IPs, Next
  16 refuses those as an SSRF guard). Probes assert image URLs from
  prerendered SSR HTML; the 6 new Pexels files were separately
  curl-downloaded (HTTP 200, valid JPEG) and viewed directly.

## How it was built

Coded by hand, per the task (FCC dead 3 rounds running; AnyModel
402/529; Antigravity `agy` unauthenticated since 05/12 — none was
attempted).

## Test results

Static checks (after all code changes): `npx tsc --noEmit` exit 0,
`npx eslint .` exit 0, `npm run build` exit 0 (31 product pages
prerendered; build log `/tmp/r18-build.log`).

New focused probe `~/workspace/pwtest/probe-r18-heritage-faq.mjs`
(0 `/api/tryon` calls): **21 PASS / 0 FAIL** on the first run —
heritage ratings + "real ratings" labels on both product pages, old
"Sample reviews from our demo catalogue" wording gone, FAQ answers +
FAQPage JSON-LD updated, homepage Featured now includes the Nón Lá
(still 4 cards), lookbook still carries 26831927 + 21367282, 0 JS
errors.

Prior probes (same server, no regression):
- r15 probe: **51 PASS / 0 FAIL**.
- r16 probe: **22 PASS / 0 FAIL**.
- r17 probe: **15 PASS / 0 FAIL**.

Full suite `node ~/workspace/pwtest/verify-round.mjs` (fresh server
restart first, clean mock rate-limiter budget): **395 PASS / 0 FAIL**
(desktop 1280×800 + mobile 390×844, 0 JS errors, no horizontal
overflow, no regression). Same count as rounds 14B/15/16/17 — the r18
additions live in the separate 21-check probe.

## Files changed

4 tracked files: `lib/products.ts` (2 heritage ratings + 2 look
comments), `components/ProductReviews.tsx` (honesty labels),
`app/faq/page.tsx` (2 answers). Probe file (not part of the app
commit): `~/workspace/pwtest/probe-r18-heritage-faq.mjs` (new).
Untracked `.muse-github-snapshot-sync.json` is not part of this round
and was left alone.
