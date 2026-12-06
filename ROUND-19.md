# Round 19 — Studio speaks one language, sample photos finally match the guidance

Base: local `7fbe41a` (round 18, 395/395 PASS). **Local commit only — NO push, NO deploy.**
Production stays on round 14B until Trọng approves the batch push (rounds 15–19).

## What changed

### 1. Try-on Studio language — unified to English (was mixed VI/EN)

The whole app is English except the try-on studio — the flow judges use
first — whose step headings and upload buttons were Vietnamese. Fixed
all 10 UI strings in `components/TryOnStudio.tsx` (Vietnamese product
names Nón Lá / Áo Dài stay as-is — they are proper nouns):

| Before (VI) | After (EN) |
|---|---|
| Ảnh của bạn | Your photo |
| Bắt buộc | Required |
| Đổi ảnh / Tải ảnh của bạn lên | Change photo / Upload your photo |
| JPEG hoặc PNG, tối đa 4 MB | JPEG or PNG, max 4 MB |
| Không có ảnh? Dùng ảnh mẫu: | No photo? Use a sample: |
| Ảnh món đồ | Garment photo |
| Tùy chọn | Optional |
| Tải ảnh món đồ lên | Upload a garment photo |
| Đồ bạn có sẵn ở nhà — JPEG hoặc PNG, tối đa 4 MB | A garment you already own — JPEG or PNG, max 4 MB |
| Hoặc chọn đồ trong catalogue | Or pick from the catalogue |

### 2. Sample portraits — full-length, front-facing, as the studio asks

The studio's own guidance says "One adult, full-length, facing the
camera, good light" — but both sample portraits violated it. Viewed
directly by the coordinator before choosing:

| Sample | Before | After (Pexels, viewed directly) |
|---|---|---|
| Alex | Unsplash photo-1519085360753 — man in a suit, **waist-up**, dark background | **8217535** — man in a white tee, black jeans and red sneakers, smiling, **full-length, front-facing**, plain light studio |
| Maya | Unsplash photo-1524504388940 — woman in a black sheer top, **head-and-shoulders, side profile**, dark background | **40529589** — woman in a white shirt and black mini skirt, smiling, **full-length, front-facing**, white background |

Why it matters beyond looks: the mock composite places garments by
height fraction (tops at 24% of photo height, bottoms at 48%, shoes at
the bottom) — fractions tuned for a head-to-toe photo. On the old
half-body portraits those fractions landed on the wrong body parts.
Full-length samples make the mock placement land on the chest / waist /
feet. The live Clothsy API likewise wants full-body front-facing input.
Labels "Sample — Alex" / "Sample — Maya" are unchanged (the test suite
clicks them by label). Pexels `images.pexels.com` sends
`Access-Control-Allow-Origin: *` (verified by curl), so the mock canvas
`loadImage` (`crossOrigin = "anonymous"`) still works.

Rejected candidates (viewed, not used): 7561443 (barefoot, wide
framing), 31046827 (arms behind head), 32325987 (dark floral dress,
angled pose), 13568592 (bare midriff).

### 3. Stale probe fixed (pre-existing, NOT caused by rounds 18/19)

`~/workspace/pwtest/probe-r14b.mjs` section (c) visited
`/product/cropped-faux-fur-jacket`, which 404s — that product slug has
not existed since at least round 14B (verified: absent from
`lib/products.ts` at 8ea1de20, 97a2d8b and 18560f1; the catalogue
rewrite replaced it with `flygo-faux-fur-cropped-jacket`). Pointed the
probe at the existing product. The probe now passes fully (breadcrumb,
BreadcrumbList JSON-LD, reduced-motion rule). Probe files are not part
of the app commit.

Also updated the round-14 probes for the round-19 renames:
`probe-r14-ui.mjs` (Vietnamese selectors → English) and `probe-r14.mjs`
(Maya sessionStorage URL + "Change photo" label).

## What was verified, not assumed

- The About page's Zalando claim ("avoiding roughly 8% of size-related
  returns in 2025") was CHECKED against Zalando's own corporate page
  before touching anything: it is real — "In 2025, these solutions
  prevented 8% of size-related returns overall."
  (https://corporate.zalando.com/en/technology/how-zalando-uses-technology-help-customers-find-right-size).
  No change needed; the homepage footnote already states it correctly.
- The Nón Lá / Áo Dài rating data added in round 18 already flows into
  Product JSON-LD `aggregateRating` automatically (no extra work).

## What was NOT done / still stuck

- **N33 LOMON vest image↔SKU still NOT proven.** Per the task, not
  attempted again — no fabrication. The vest stays as it was.
- **9 catalogue items still dropped** (8 Shopee + N29 Akivide) —
  unchanged. Shopee was NOT retried (blocked in cloud, per the task).
- **Clothsy key: ARRIVED 17:49 on 2026-12-06** (per MEMORY.md, updated
  while this round was running — email from hackthefashion@fabricvton.com,
  100 try-on credits). This round's work does not depend on it, and the
  key handling (Vercel env + redeploy + 1 live try-on test) is outside
  this round's scope — flagged to the parent agent separately. App is
  still MOCK until the key is wired into Vercel.
- **Sandbox-only image limitation (not an app bug).** Same as rounds
  15–18: the Next.js image optimizer returns 400 for EVERY remote host
  in this sandbox (egress proxy resolves CDNs to private IPs, Next 16
  refuses those as an SSRF guard). Probes assert image URLs from
  prerendered SSR HTML; the 6 new Pexels files were separately
  curl-downloaded (HTTP 200, valid JPEG) and viewed directly.

## How it was built

Coded by hand, per the task (FCC dead 3 rounds running; AnyModel
402/529; Antigravity `agy` unauthenticated since 05/12 — none was
attempted).

## Test results

Static checks (after all code changes): `npx tsc --noEmit` exit 0,
`npx eslint .` exit 0, `npm run build` exit 0 (31 product pages
prerendered; build log `/tmp/r19-build.log`).

New focused probe `~/workspace/pwtest/probe-r19-studio-en-samples.mjs`
(0 `/api/tryon` calls): **21 PASS / 0 FAIL** on the first run —
English headings/badges/buttons, zero Vietnamese strings in the studio,
both sample buttons present, picking Maya/Alex stores the new Pexels
URLs in sessionStorage, 0 JS errors.

Updated older probes (same server):
- `probe-r14-ui.mjs` (English selectors): **ALL PASS**.
- `probe-r14.mjs`: **ALL PASS** — first run had 1 FAIL on the
  "Đổi ảnh" label check (probe bug: the label is now "Change photo"),
  fixed at root in the probe, re-ran clean.
- `probe-r14b.mjs` (stale slug fixed): **ALL PASS** (breadcrumb,
  JSON-LD, reduced-motion).
- `probe-r14c.mjs`: exit 0, focus lands on h3 "Your try-on" as expected.
- r15 probe: **51 PASS / 0 FAIL**.
- r16 probe: **22 PASS / 0 FAIL**.
- r17 probe: **15 PASS / 0 FAIL**.
- r18 probe: **21 PASS / 0 FAIL**.

Full suite `node ~/workspace/pwtest/verify-round.mjs` (fresh server
restart first, clean mock rate-limiter budget): **395 PASS / 0 FAIL**
(desktop 1280×800 + mobile 390×844, 0 JS errors, no horizontal
overflow, no regression). Same count as rounds 14B/15/16/17/18 — the r19
additions live in the separate 21-check probe.

## Files changed

3 tracked files: `lib/products.ts` (SAMPLE_PEOPLE URLs + comment),
`components/TryOnStudio.tsx` (10 English labels),
`ROUND-19.md` (this report). Probe files (not part of the app commit):
`~/workspace/pwtest/probe-r19-studio-en-samples.mjs` (new),
`probe-r14-ui.mjs`, `probe-r14.mjs`, `probe-r14b.mjs` (updated).
Untracked `.muse-github-snapshot-sync.json` is not part of this round
and was left alone.
