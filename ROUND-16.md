# Round 16 — FAQ heritage id, real sherpa/satin/suede look photos, singular/plural grammar

Base: local `97a2d8b` (round 15, 395/395 PASS). **Local commit only — NO push, NO deploy.**
Production stays on round 14B until Trọng approves the push.

## What changed

### 1. FAQ heritage look id — fixed

`app/faq/page.tsx` looked up look id `"saigon-heritage"`, but the real
look id is `"vietnamese-heritage"`, so the answer fell back to the literal
"Sài Gòn Heritage" and the "See the heritage look" link pointed at the
non-existent anchor `#saigon-heritage`. Both now use
`"vietnamese-heritage"` / `/lookbook#vietnamese-heritage`, and the FAQ
answer now names the look "Vietnamese Heritage". Verified by the new
r16 probe (link target anchor exists on /lookbook).

### 2. The three round-15 caveat photos — fixed at root with real photos

The coordinator downloaded and VIEWED directly 16 Pexels candidates
(`~/workspace/pwtest/r16-images/`) before choosing. All three new
images are Pexels, served through the existing `px()` helper.

| Look | New image | Source page (Pexels) | What the photo shows |
|---|---|---|---|
| Sherpa & Denim Weekend | Pexels 6895759 | https://www.pexels.com/photo/6895759/ | Woman in a LIGHT GREY fuzzy sherpa fleece vest (full zip, patch pockets) over a black top, outdoors in winter — reads as sherpa fleece, not leather, and matches the LOMON vest's Light Grey colour. Photo by Sinitta Leunen. |
| Satin Midi & Knit | Pexels 28214403 | https://www.pexels.com/photo/a-woman-in-a-white-skirt-and-black-shirt-28214403/ | Woman in a WHITE satin long skirt (clear satin sheen) with a black top and silver flats, full-body indoors. Skirt colour + satin now match the catalogue cream skirt. Photo by Nhi Lâm. |
| Suede Mini & Knit | Pexels 21367282 | https://www.pexels.com/photo/woman-in-v-neckline-sweatshirt-and-skirt-21367282/ | Studio shot of a rust/burnt-orange SUEDE mini skirt with a lace-up side and a white V-neck top; visibly matte suede (soft nap, no leather shine), colour matches the catalogue's Burnt Orange. Pexels itself captions the photo "suede skirt". Photo by Andrea Musto. |

The old brown-leather-jacket Unsplash image (`photo-1519235106638-30cc49b5dbc5`)
is now used by NO look and is gone from the lookbook SSR HTML. All 18
look images remain distinct.

Honest caveats (not hidden):
- Satin Midi & Knit: the skirt in the new photo reads long rather than
  midi, and no knit sweater or boots are in frame — the description still
  lists the look's products (cream satin midi + cream chunky knit +
  knee-high boots). The named defect (black skirt vs cream catalogue) is
  fixed; the length/knit mismatch is a style-photo limitation, same as
  other looks (e.g. Winter Fur & Denim's photo is a pink coat, not the
  exact products).
- Suede Mini & Knit: the top in frame is a white V-neck, not the cream
  knit, and no boots are visible. The named defect (skirt reading as
  smooth leather) is fixed: the skirt is unmistakably matte suede in the
  catalogue's Burnt Orange.
- Sherpa & Denim Weekend: no jeans or cowboy boots are visible in frame;
  the vest — the named defect — is now genuinely sherpa fleece.

Rejected candidates (viewed, not used): 32291380 (utility/fishing vest
with a badge, not sherpa), 10653039 (brown fuzzy hooded fleece COAT in
snow, not a vest, no jeans), 35922753 (brown fluffy fur vest + tan
skirt), 29851401 (dark burgundy satin, cropped, no face), 19119547
(white knit + black matte skirt, not satin), 16913404 (flame-print
puffer + mini skirt + patent boots, not suede/knit), 2036530 (yellow
suede co-ord, no skirt/knit/boots), 4427110 (dark green satin, crop
top), 5879410 / 20103948 (fleece coat/sweatshirt, not a vest),
23506620 (white satin maxi, dramatic leg-up pose — 28214403 is the
cleaner full-body shot), 9814513 (beige cable-knit + brown pleated
mini — skirt material ambiguous, not a pencil mini).

### 3. Singular/plural grammar — self-review pick from the live production homepage

The production homepage (round 14B) showed "1 colours" on every
single-colour product card and "★ 5 (1 reviews)" for the sequin
minidress — the same bug class round 15 fixed for "1 pieces". Fixed at
every site that renders a count + noun:

- `components/ProductCard.tsx` — `1 colour` / `N colours`,
  `1 review` / `N reviews`.
- `components/QuickView.tsx` — `1 review` / `N reviews`.
- `app/product/[id]/page.tsx` — visible rating line AND the metadata
  description (`ratingPart`) both pluralize.
- `components/ProductReviews.tsx` — `1 review`, `1 total rating`.
- `components/CompleteTheLook.tsx` — the badge for the 1-product GAGO
  look read "1 pieces"; now `1 piece`. (Round 15 fixed the lookbook +
  StyleFinder copies but missed this one.)
- `components/StyleFinder.tsx` — the results summary line
  (`{items.length} pieces`) now pluralizes too.

Checked and deliberately left alone: `app/page.tsx` "Trending on
TikTok · {reviews} reviews" (the values are strings like "1.1K" /
"450+", never singular "1") and `app/compare/page.tsx` (bare count in
parentheses, no noun).

## What was NOT done / still stuck

- **N33 LOMON vest image↔SKU still NOT proven.** Per the task, not
  attempted again this round — no fabrication. The vest stays as it was.
- **9 catalogue items still dropped** (8 Shopee + N29 Akivide) —
  unchanged. Shopee was NOT retried (blocked in cloud, per the task).
- **Clothsy key still pending** — app still MOCK; Arbiter submission
  still lacks demo/screenshot/video before 2026-12-21 12:00 VN time.
- **Sandbox-only image limitation (not an app bug).** Same as round 15:
  the Next.js image optimizer returns 400 for EVERY remote host in this
  sandbox (egress proxy resolves CDNs to private IPs, Next 16 refuses
  those as an SSRF guard). Probes assert image URLs from prerendered
  SSR HTML; the 3 new Pexels files were separately curl-downloaded
  (HTTP 200, valid JPEG) and viewed directly.

## How it was built

Coded by hand, per the task (FCC dead 2 rounds running; Antigravity
`agy` unauthenticated since 05/12 — neither was attempted).

## Test results

Static checks (after all code changes): `npx tsc --noEmit` exit 0,
`npx eslint .` exit 0, `npm run build` exit 0 (31 product pages
prerendered; build log `/tmp/r16-build2.log`).

Verify-script expectations updated where the app intentionally changed:
`probe-r15-looks-prices.mjs` (Pexels ID list: 19169478 → 28214403,
32498771 → 21367282, + 6895759; leather Unsplash image added to the
dropped list; the two "sherpa keeps the leather image" checks replaced
with checks for the three new images). New focused probe
`~/workspace/pwtest/probe-r16-faq-grammar.mjs` (FAQ name + anchor,
"1 colour"/"1 review" on /, /shop, sequin + GAGO product pages,
StyleFinder; 0 JS errors).

Probe runs (all against `next start -p 3109`):
- r16 probe run 1: **20 PASS / 2 FAIL** — root causes: (a) the FAQ
  answers live inside closed `<details>` elements, which `innerText`
  skips — probe bug, fixed by reading `textContent` for the name
  checks; (b) a REAL missed site: the product page's own visible
  rating line (`app/product/[id]/page.tsx:144`, `★ 5 · 1 reviews`)
  had not been fixed — only the metadata string had. Fixed at root,
  then the whole suite was re-run.
- r16 probe run 2 (after the fix, fresh server restart): **22 PASS / 0 FAIL**.
- r15 probe (updated): **51 PASS / 0 FAIL** (was 48 — the 3 new
  image checks replace the 2 old leather checks, plus the dropped
  leather image adds one).

Full suite `node ~/workspace/pwtest/verify-round.mjs` (fresh server
restart first, clean mock rate-limiter budget): **395 PASS / 0 FAIL**
(desktop 1280×800 + mobile 390×844, 0 JS errors, no horizontal overflow,
no regression). Same count as rounds 14B/15 — the r16 additions live in
the separate 22-check probe, plus 3 new checks inside the updated r15
probe (51 PASS).

## Files changed

9 tracked files: `lib/products.ts` (3 look images), `app/faq/page.tsx`
(heritage id + anchor), `components/ProductCard.tsx`,
`components/QuickView.tsx`, `app/product/[id]/page.tsx`,
`components/ProductReviews.tsx`, `components/CompleteTheLook.tsx`,
`components/StyleFinder.tsx` (grammar). Probe files (not part of the
app commit): `~/workspace/pwtest/probe-r15-looks-prices.mjs` (updated),
`~/workspace/pwtest/probe-r16-faq-grammar.mjs` (new). Untracked
`.muse-github-snapshot-sync.json` is not part of this round and was
left alone.
