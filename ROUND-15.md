# Round 15 — Distinct look images, formatPrice everywhere, lookbook polish

Base: local `656e4cf` (round 14B). **Local commit only — NO push, NO deploy.**
Production stays on round 14B until Trọng approves the push.

## What changed

### 1. Duplicate look images — fixed at root (8 of 18 looks)

Before, 7 looks shared 4 Unsplash images that did not match their looks.
The coordinator downloaded and VIEWED directly all 4 old images and 21
Pexels candidates (`~/workspace/pwtest/r15-images/`) before choosing.

Old images, as actually seen:
- `photo-1519235106638-30cc49b5dbc5` — woman in a brown leather jacket +
  white tank + blue jeans (street style, no sequin).
- `photo-1490481651871-ab68de25d43d` — clothes hanging on a rack (generic,
  no fur, no denim).
- `photo-1544022613-e87ca75a784a` — woman in an olive utility jacket + beanie.
- `photo-1556821840-3a63f95609a7` — person in a grey hoodie flying a drone.

New assignments (all Pexels, URL pattern
`https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=900`,
new `px()` helper in `lib/products.ts` next to `u()`):

| Look | New image | Source page (Pexels) | What the photo shows |
|---|---|---|---|
| Winter Fur & Denim | Pexels 2852917 | https://www.pexels.com/photo/woman-wearing-pink-fleece-coat-2852917/ | Pink faux-fur coat + dark blue jeans, street |
| Sequin Party Night | Pexels 16550503 | https://www.pexels.com/photo/woman-in-glitter-dress-dancing-in-disco-studio-16550503/ | Sequin dress dancing before a disco sequin wall |
| Knit & Metallic | Pexels 31429775 | https://www.pexels.com/photo/elegant-portrait-of-woman-in-metallic-skirt-31429775/ | Gold metallic pleated midi skirt, seated |
| Fair Isle Weekend | Pexels 31278460 | https://www.pexels.com/photo/woman-in-cozy-sweater-and-boots-outdoors-31278460/ | Fair Isle zigzag knit + tan knee-high boots |
| Polka Dot Date Night | Pexels 12282639 | https://www.pexels.com/photo/woman-wearing-retro-dress-outside-cafe-12282639/ | NAVY polka-dot midi, retro, outside a café — matches the Zara navy dress |
| Sherpa & Denim Weekend | KEPT `photo-1519235106638-30cc49b5dbc5` | (Unsplash, pre-existing) | Brown leather jacket + jeans — not sherpa, see caveat below; now used by this look only |
| Satin Midi & Knit | Pexels 19169478 | https://www.pexels.com/photo/model-in-a-white-wool-sweater-and-a-satin-black-slit-skirt-sitting-in-front-of-a-church-19169478/ | White wool sweater + black satin slit midi skirt + boots |
| Silver Sequin Soirée | Pexels 3394252 | https://www.pexels.com/photo/woman-sitting-on-edge-of-bed-3394252/ | Silver sequin dress + black heels at a party |
| Suede Mini & Knit | Pexels 32498771 | https://www.pexels.com/photo/fashionable-woman-in-black-and-brown-outfit-walking-32498771/ | Black knit top + brown mini skirt + knee-high boots |

Result: 18 looks, 18 distinct images, 0 duplicates (verified by node
script and by probe). The 3 dropped Unsplash IDs (`1490481651871`,
`1544022613`, `1556821840`) appear in no look. The other 9 looks keep
their existing images.

Honest caveats (not hidden):
- Sherpa & Denim Weekend keeps the leather-jacket photo: it reads as a
  leather jacket, not sherpa. No fitting sherpa photo was found among the
  viewed candidates; the jacket + jeans composition is the closest match.
- Satin Midi & Knit: the skirt in the photo is BLACK satin; the catalogue
  skirt is cream. Sweater + satin midi + boots composition matches.
- Suede Mini & Knit: the skirt reads as smooth leather, not suede.
  Composition (black knit + brown mini + knee-high boots) matches.

### 2. Price formatting — fixed at root

New `lib/formatPrice.ts`: round to cents first (`Math.round(n * 100)`);
whole dollars stay bare (`$750`, `$34`, `$119`, `$233`); cents get
exactly 2 decimals (`$5.60`, `$46.99`, `$36.76`, `$7.49`); no separators,
no locale. Applied at ALL human-visible price renderings (44 sites across
13 files: `CartDrawer.tsx`, `ProductBuy.tsx`, `QuickView.tsx`,
`ProductCard.tsx`, `CartButtons.tsx`, `CompleteTheLook.tsx`,
`ProductImageZoom.tsx`, `TryOnStudio.tsx` incl. aria-label,
`app/product/[id]/page.tsx` visible price, `app/lookbook/page.tsx`,
`app/compare/page.tsx` incl. `Save ${savings}`, `app/faq/page.tsx`
`priceLine`). JSON-LD `offers.price` stays a RAW NUMBER (4.48) — probe
asserts `typeof === "number"`. Cart `$34` / `$119` strings are unchanged.

### 3. Lookbook polish (self-review pick from the live production homepage + /lookbook)

- `images.pexels.com` added to `next.config.ts` `remotePatterns` AND to
  `components/SafeImage.tsx` `OPTIMIZABLE_HOSTS` (the file says "keep in
  sync"), so the 8 new Pexels look images are served optimized (WebP +
  responsive) instead of raw unoptimized JPEGs. SafeImage already fell
  back to `unoptimized` for unknown hosts, so this is a performance fix,
  not a breakage fix.
- Grammar bug seen on production lookbook: the GAGO look (1 product)
  rendered "Look 08 · 1 pieces" — now "1 piece" (same fix in
  `components/StyleFinder.tsx`).

## What was NOT done / still stuck

- **N33 LOMON vest image↔SKU still NOT proven.** The ASIN
  `amazon.com/dp/B0D7HQXR99` was confirmed to be the LOMON sherpa vest
  listing, but an image-ID search for `71-EI9mf3dL` returned only the
  Amazon listing itself with no image linkage. Per the no-fabrication
  rule, nothing was changed; the vest stays as it was in round 14B.
- **FAQ look-name mismatch (deferred to round 16).** `app/faq/page.tsx`
  looks up look id `"saigon-heritage"` but the real look id is
  `"vietnamese-heritage"`, so it falls back to the literal
  "Sài Gòn Heritage". No crash, just a name mismatch.
- **9 catalogue items still dropped** (8 Shopee + N29 Akivide) — unchanged.
- **Clothsy key still pending** — app still MOCK; Arbiter submission still
  lacks demo/screenshot/video before 2026-12-21 12:00 VN time.
- **Sandbox-only image limitation (not an app bug).** In this sandbox the
  Next.js image optimizer returns 400 for EVERY remote host — Unsplash
  included — because the egress proxy resolves the CDNs to private IPs
  (`198.18.203.x`) and Next 16 refuses those as an SSRF guard. On Vercel
  production the optimizer serves these hosts normally. The r15 probe
  therefore asserts image URLs from the prerendered SSR HTML (the
  round-14B pattern) instead of live loads; the 8 Pexels files were
  separately curl-downloaded (HTTP 200, valid JPEG) and viewed directly.

## How it was built — deviation to report

The round was assigned to FCC (prompt in
`~/workspace/pwtest/carbon-r15-prompt.txt`). The `fcc-claude` run started
2026-12-06 ~08:27 UTC with the correct PATH/NO_PROXY and ran ~19 minutes
writing ZERO files (git status clean) while FCC logs showed repeated
AnyModel errors plus fallback inference successes — the fallback model
was churning, not producing. The run was killed (SIGTERM, processes
verified gone, tree clean) and the code was implemented by hand to the
exact spec in the prompt file, per the standing rule (fix at root, don't
retry blindly). AnyModel Opus 5.5 remains broken (last fallback trace
2026-12-06 05:34 UTC, 529 overloaded, before that 402 out-of-credit).

## Test results

Static checks (after all code changes): `npx tsc --noEmit` exit 0,
`npx eslint .` exit 0, `npm run build` exit 0 (31 product pages
prerendered; build log `/tmp/r15-build.log`).

Verify-script expectations updated where the app intentionally changed:
`verify-round.mjs` (`"$4.48$5.6"` → `"$4.48$5.60"`),
`probe-r14a-prices.mjs` (`"$4.48$5.6"` → `"$4.48$5.60"`,
`"$4.48 (was $5.6)"` → `"$4.48 (was $5.60)"`),
`probe-r14b-catalog.mjs` (`"$20.9"` → `"$20.90"`).

New focused probe `~/workspace/pwtest/probe-r15-looks-prices.mjs`
(no `/api/tryon` calls): 18 distinct look images, all 8 Pexels URLs in
the SSR HTML, 3 dropped Unsplash IDs gone, leather image used by exactly
1 look, all 18 whole-look totals formatted, no single-decimal price
(`/\$\d+\.\d(?!\d)/`) on `/`, `/shop` (31 items), `/lookbook`, `/faq`,
áo-dài page exactly `"$4.48$5.60"`, JSON-LD price numeric 4.48,
"1 piece" on lookbook + StyleFinder (Work+Warm deep link, the combo that
contains the GAGO look), 0 JS errors.

Probe runs (all against `next start -p 3109`):
- Run 1: **45 PASS / 5 FAIL** — root causes: (a) probe counted raw HTML
  occurrences of the leather image, but next/image srcset repeats the URL
  ~10× (probe bug, not app bug); (b) the optimizer checks failed for
  Pexels AND Unsplash alike — the sandbox private-IP SSRF block above
  (environment limitation, not app bug); (c) look 01's hero had already
  errored to the fallback image in the sandbox before the probe read the
  DOM; (d) StyleFinder deep link used Work+Cold, a combo the GAGO look
  does not fit (Dresses = base layer; Warm only).
- Run 2: **40 PASS / 8 FAIL** — the SSR-HTML check searched for the
  literal URL, but the SSR HTML carries it URL-encoded inside
  `/_next/image?url=…` (`%2F` instead of `/`). Probe bug again.
- Run 3 (after fixing the probe to match the encoded form, use lookData
  for the leather count, drop the optimizer checks, and deep-link
  Work+Warm): **48 PASS / 0 FAIL**.

Full suite `node ~/workspace/pwtest/verify-round.mjs` (fresh server
restart first, clean mock rate-limiter budget): **395 PASS / 0 FAIL**
(desktop 1280×800 + mobile 390×844, 0 JS errors, no horizontal overflow,
no regression). Same count as round 14B — the r15 additions live in the
separate 48-check probe.

## Files changed

16 tracked files + 1 new file (`lib/formatPrice.ts`): `lib/products.ts`
(8 look images + `px()` helper), `next.config.ts`,
`components/SafeImage.tsx`, `app/lookbook/page.tsx`,
`components/StyleFinder.tsx`, and the 11 price-rendering files listed
under item 2. Untracked `.muse-github-snapshot-sync.json` is not part of
this round and was left alone.
