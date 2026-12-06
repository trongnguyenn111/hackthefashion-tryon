# Round 14B — Restore catalogue items with verified real images

Date: 2026-12-06 (local work, NOT pushed, NOT deployed — awaiting approval).
Base: round 14 + Shopee price fix, local commit `1573586`.
Production still runs round 12 (`dpl_5bKSGbjfa3Yhrp5bDLnoUGbFejXG`).

Goal: restore the 17 items dropped in round 14 (no real exact-item image),
using real images only — every candidate image downloaded and viewed
directly by the coordinator before being used. Anything unproven stays
dropped. No invented prices, images, ratings or links anywhere in this round.

## Image verification — what the coordinator actually saw

All candidate URLs from `~/workspace/pwtest/image-candidates-r14b.md` were
downloaded with curl and viewed as images (files kept at
`~/workspace/pwtest/r14b-images/`). Verdicts:

### Restored (8)

| # | Item | Price | Image (viewed, matches audit description) |
|---|---|---|---|
| N24 | ZW Collection Sequinned Slip Dress, Zara | $105 (89,95 EUR) | Zara CDN `02609108808-a1`, w=1024 — silver sequin slip dress, spaghetti straps, midi length, on-model studio shot |
| N25 | Polka Dot Halter Midi Dress, Zara | $70 (59,95 EUR) | Zara CDN `01165169043-a1`, w=750 (the w=272 URL with w changed to 750 returns the same image at 750×1125 — verified) — navy dress, white polka dots, halter neckline, midi |
| N33 | LOMON Fuzzy Sherpa Fleece Vest | $32.99 | Amazon CDN `71-EI9mf3dL._AC_SL1300_` — light-grey sherpa vest, full zip, high collar, side pockets |
| N34 | Amazon Essentials Mid-Rise Slim Bootcut Jeans | $20.90 | Amazon CDN `81Hten6Gv9L` — dark indigo, mid-rise, slim bootcut, 5 pockets, button closure |
| N35 | BTFBM Satin Midi Skirt with Pockets | $19.99 | Amazon CDN `61ihmY2dukL._AC_SL3840_` — cream midi skirt, high waist, front flap pockets, front slit |
| N36 | Kate Kasin Suede Mini Pencil Skirt | $28.33 | Amazon CDN `81a5LHfAOfL._AC_SL1000_` (SL1000 variant downloaded and viewed — same product as the US500 candidate: rust suede mini, high waist, 2 front patch pockets, 1 button) |
| N37 | Easyfox Knee High Boots | $69.05 | Amazon CDN `61eblW8-XoL._AC_SL1000_` — camel suede, knee-high, chunky block heel, side zip |
| N38 | DREAM PAIRS Cowboy Knee High Boots | $41.98 / $59.99 | DREAM PAIRS official CDN (apexwalkdreampairs) — dark brown, embroidered western pattern, pointed toe, chunky stacked heel, side zip, pull-on tabs |

Prices: EUR items use the audit's USD estimates (89,95 EUR ≈ $105,
59,95 EUR ≈ $70 at ~1,17 — the EUR list prices are the verified ones, the
USD figures are conversions, recorded as such in code comments). Amazon
prices are the audit's live-checked prices from ROUND-14.md.

Ratings rule (same as round 14 — verified only): only **N37 keeps a
rating (4.4★ / 454 reviews)**, because the audit verified it on the Amazon
product page. N38's 4,5★ / 1.497 came from search results only — dropped.
N33's 3.791 review count has no star value in the audit — no rating kept.
All other restored items have no rating.

Shop links (`shopUrl`, shown on the product page): set only where a real
product page exists — N33 (`amazon.com/dp/B0D7HQXR99`), N34
(`amazon.com/dp/B07RMLM4MR`), N35 (`amazon.com/dp/B0F13X61LR`), N37
(`amazon.com/dp/B0F8VMRBXG`). N24/N25 (Zara category page only, no verified
product URL), N36 (no ASIN in the audit), N38 (no verified Amazon DP link)
have no `shopUrl`.

### Caveats (honest, do not hide)

- **N24 name corrected.** The audit calls it "ZW Collection Sequin Tulle
  Midi Dress", but Zara's own listing name is "ZW Collection sequinned slip
  dress" and the photo shows a slip dress with no visible tulle layer. The
  catalogue uses Zara's listing name; the audit's "Tulle" wording is not
  repeated.
- **N33 image↔SKU not proven.** The image is a LOMON sherpa vest from the
  Amazon CDN matching the audit description, but the link to ASIN
  B0D7HQXR99 was not proven by opening the DP page (Amazon blocks the
  browser). Recorded in a code comment.
- **N35 fabric reads matte.** The audit says satin; the fabric in the photo
  looks matte rather than glossy satin. The item is restored (cut, pockets,
  slit and colour all match) with this caveat recorded.
- **N37 toe reads almond/rounded.** The listing name says "Pointed Toe";
  the toe in the photo looks rounded/almond rather than sharply pointed.
  All other attributes match (knee-high, suede, camel, chunky heel, zip).
- **N38 image is from the brand's own CDN**, not the Amazon listing
  (Amazon blocked the browser; the walkwithdreampairs CDN host refused the
  VM's download with an empty reply, the apexwalkdreampairs mirror of the
  same product worked and was viewed). No Amazon DP link, no rating.
- **N36 colour "Burnt Orange" is unmapped** in `colorFamilies.ts` (no
  family claims it) — kept honest rather than forced into Brown/Red.

### Still dropped (9)

- **N29 Akivide Fair Isle Sweater — DROPPED.** Both candidates are generic
  Fair Isle crewnecks with no brand evidence: N29-a (light grey, navy/red
  yoke, orange cuffs) has a wide boat neckline, not the crewneck the audit
  describes; N29-b (cream, navy Nordic yoke) is a correct Fair Isle
  crewneck shape but nothing ties it to Akivide — the audit itself has no
  verified DP link for this item (price $29,99 from search results only).
  The catalogue already has the N28 Fair Isle set as its Fair Isle piece.
- **N22, N23, N26, N30, N31, N32, N39, N40 (all 8 Shopee items) —
  DROPPED, Shopee blocked the browser task completely** (06/12 ~11:30–12:18,
  48 min): every Shopee product page redirected to
  `shopee.vn/verify/traffic/error` (type=4, "Login Required") and the
  slide-captcha ("Verify to Continue / Please slide to complete the puzzle",
  scene=crawler_item) failed on all attempts, ending in "Verification timed
  out" twice. Reloads, the `/product/` URL form and the home page all hit
  the same wall; a route change to another browser/network was refused by
  the system twice. No image or price was seen for any of the 8 items, so
  nothing was restored and nothing was invented. They can only come back by
  opening the listings on a device/network Shopee does not flag as a
  crawler, or from a logged-in Shopee session.
- Amazon browser task was likewise blocked entirely ("Access restricted",
  refuses AI agents) and Zara was stuck on its region dialog — which is why
  this round relies on CDN images found by image search and viewed
  directly, with the SKU caveats above, instead of opened store pages.

## Code changes (vs commit 1573586)

Coded by FCC (Opus 5.5 via AnyModel → FreeLLMAPI fallback; first FCC call
failed on a missing `claude` PATH, fixed by exporting
`PATH="$HOME/.local/bin:$HOME/.npm-global/bin:$PATH"`); coordinator
reviewed the full diff, fixed 1 look-card expectation (see below) and the
shop-link label.

- `lib/products.ts` — 8 products appended (keeps featured order flygo +
  omoone first), 5 new looks, header comment updated: catalogue **31
  items**, 9 still dropped. Category counts now: Dresses 9, Outerwear 6,
  Bottoms 6, Shoes 4, Tops 4, Accessories 2.
  - New looks (each new product in ≥1 look): "Polka Dot Date Night"
    (N25 + N37), "Sherpa & Denim Weekend" (N33 + N34 + N38), "Satin Midi &
    Knit" (N35 + cream-chunky-knit-sweater + knee-high-leather-boots),
    "Silver Sequin Soirée" (N24 + dreampairs-block-heel-pumps +
    pavoi-pearl-drop-earrings), "Suede Mini & Knit" (N36 +
    cream-chunky-knit-sweater + knee-high-leather-boots). Look images reuse
    Unsplash IDs already in the file (no new IDs invented); 3 looks share
    `photo-1519235106638` — cosmetic duplication, noted for a later polish.
  - Jeans sizes: the FCC draft used XS–XL for the Amazon Essentials jeans;
    corrected to numeric `["26","28","30","32","34","36"]` to match the
    existing jeans (wide-leg-jeans). Consequence: size-M total is 23 of 31,
    not 24.
- `lib/colorFamilies.ts` — `"Navy / White"` added to both the blue and the
  white-cream families, per the file's own rule (a two-colour name belongs
  to both families). "Burnt Orange" deliberately left unmapped.
- `app/product/[id]/page.tsx` — shop-link label was hardcoded "See the
  real Shopee listing…" even for Amazon links (left over from round 14a).
  Now domain-aware: Shopee URLs keep the Shopee wording, other store URLs
  read "See the real store listing this price comes from ↗".
- `app/sitemap.ts` — checked, no change needed: it builds from PRODUCTS
  automatically (39 URLs now: 8 static + 31 products).

### Verify-script updates (coordinator, by hand where noted)

`~/workspace/pwtest/verify-round.mjs`: sitemap 31 → **39 URLs**; shop
load-more 1 click → **2 clicks (12 → 24 → 31)**; "of 23 styles" → **"of 31
styles"**; size-M 18 → **23 of 31**; colour swatches 10 → **11** (Grey
appears via Light Grey); lookbook 13 → **18 looks**; Party filter <18
(actually 8 Party looks). Style Finder matrix recomputed from the real
catalogue with the app's own logic (`~/workspace/pwtest/matrix-r14.mjs`):
Party Cold [1,false] Mild [8] Warm [7]; Work Cold [8] Mild [8] Warm [2];
Weekend Cold [8] Mild [13] Warm [7]; Cozy Winter Cold [9] Mild [8] Warm
[1]; Date Night Cold [2] Mild [5] Warm [3]. **No occasion/season combo has
0 looks any more.** Deep-link combo is now Cozy Winter+Cold (9 looks + 3
items). Other checks unchanged (compare flygo+omoone, cart $34/$119,
wishlist, trending, FAQ 11, yimoon 0-look fallback).
New: `~/workspace/pwtest/probe-r14b-catalog.mjs` — focused probe for this
round (8 new product pages, prices, JSON-LD, shopUrl present/absent,
rating only on Easyfox, sitemap, shop counts, lookbook).

### Bug found by the suite, fixed at root

Full-suite run 1: **391 PASS, 4 FAIL** — all 4 were
"silver-sequin-midi-dress has 2 look cards" (desktop + mobile) and the
matching button count. Root cause: the FCC draft (and the script update)
assumed the new "Silver Sequin Soirée" look contained the Karen Millen
`silver-sequin-midi-dress`. It does not — it contains the new Zara
`zara-sequin-midi-dress`, which is the actual silver sequin slip dress.
The Karen Millen dress is in 1 look only (Sequin Party Night). The app data
was correct; the script expectation was wrong. Fixed the script to expect
1 look card on the Karen Millen page, and added explicit checks (in the
r14b probe) that the Zara dress page shows exactly 1 look card
("Silver Sequin Soirée") and the Karen Millen page shows exactly 1
("Sequin Party Night"). No app code changed for this fix.

## Verification — final numbers (all on `next start -p 3109`)

- `npx tsc --noEmit`: **0 errors.** `npx eslint .`: **0 errors.**
  `npm run build`: **0 errors**, all 31 product pages prerendered.
- Focused probe `probe-r14b-catalog.mjs`: **90/90 PASS** (was 88/88 before
  the 2 look-card checks were added). No `/api/tryon` calls, mock budget
  untouched.
- `verify-round.mjs` (desktop 1280×800 + mobile 390×844): **395 PASS,
  0 FAIL** (run 2, clean server; run 1: 391 PASS, 4 FAIL — the look-card
  expectation bug above, fixed, no app change). 0 JS page errors, no
  horizontal overflow on either viewport.

Intermediate runs (all root-caused, none hidden):
- Run 1: 391 PASS, 4 FAIL — wrong script expectation (see bug above).
  Fixed the script; restarted the 3109 server (also clears the in-memory
  mock rate limiter, which run 1 had filled with its 10 mock try-ons);
  run 2: 395/395.
- One exec self-kill during the restart: `pkill -f "next start -p 3109"`
  matched the exec shell's own command line and SIGTERM'd it. Fixed by
  killing the server by PID instead. Lesson: never pkill by a pattern that
  appears in your own command line — use the `310[9]` bracket trick or a
  PID.

## Incidents during round 14B

- **Shopee / Amazon / Zara browser tasks all blocked** (see "Still
  dropped"). This round's images come from CDN URLs found by image search
  and viewed directly — weaker than opened store pages, hence the SKU
  caveats above. Nothing was taken from a page that was never seen.
- **FCC first call failed** (`Could not find Claude Code command: claude`)
  — PATH missing `~/.npm-global/bin`. Fixed with an explicit PATH export;
  the run then finished in ~6,5 min via the FreeLLMAPI fallback (AnyModel
  Opus 5.5 still 402 out of credit).
- **Route-count wording:** this build's route table lists 31 product paths
  (+ 13 top-level routes). Round 14's report said "55 routes" — that number
  came from a different count; it is not comparable and not a regression.
  What is verified: 31 product pages prerendered, sitemap 39 URLs.

## Not done / needs the parent

- **NOT pushed, NOT deployed** — round 13 + round 14 + price fix + this
  round (14B) wait for the user's approval tap. After deploy, the new
  Vercel slug URL (`hackthefashion-tryon-by-nguyentrongnguyen.vercel.app`)
  goes live; use it for the Arbiter/HackTheFashion submissions.
- **Clothsy key still pending** — app still in MOCK mode; mock/live logic
  untouched in this round.
- **9 items still dropped** (8 Shopee + N29) — see reasons above; they need
  a non-flagged device/network or a logged-in Shopee session to come back.
- **Cosmetic:** 3 looks share one Unsplash image (`photo-1519235106638`);
  worth distinct images in a later polish round.
- **AnyModel 402** — check before round 15 (see round 14 incidents).
