# Round 17 — Canonical domain fixed to the live deployment, satin look photo finally shows the knit

Base: local `7074f26` (round 16, 395/395 PASS). **Local commit only — NO push, NO deploy.**
Production stays on round 14B until Trọng approves the push.

## What changed

### 1. Canonical domain — fixed at root (the biggest remaining defect)

Every SEO/canonical URL in the app still pointed at the OLD Vercel
deployment `hackthefashion-tryon-nguyenvanhat.vercel.app` — the frozen
round-12 deployment. The live deployment since round 14B is
`hackthefashion-tryon-by-nguyentrongnguyen.vercel.app` (the link used
for the Arbiter/HackTheFashion submissions). That means, until this
round: the sitemap listed 39 URLs on the dead deployment, `robots.txt`
advertised a sitemap on the dead deployment, `metadataBase` made every
Open Graph / canonical URL point at the dead deployment, and the
WebSite + Organization + Product JSON-LD all named the dead deployment.
Fixed in all 5 files that hardcoded the old host:

- `app/layout.tsx` — `metadataBase`
- `app/page.tsx` — JSON-LD WebSite + Organization `BASE`
- `app/product/[id]/page.tsx` — JSON-LD Product + BreadcrumbList `BASE`
- `app/sitemap.ts` — `BASE_URL` (all 39 sitemap URLs)
- `app/robots.ts` — sitemap URL

Verified live against `next start`: sitemap serves 39 URLs on the new
domain, `robots.txt` names the new sitemap, home + product JSON-LD
name the new domain, and the old domain appears 0 times in the home
SSR HTML, sitemap, and robots.txt. New focused probe
`~/workspace/pwtest/probe-r17-urls-satin.mjs` asserts all of it
(15 checks, 0 `/api/tryon` calls).

No other file references the old host (grep over `app/`, `components/`,
`lib/` returns nothing). The probe-only files
`~/workspace/pwtest/verify-prod.mjs` and `proxy-test.mjs` still point
at the old host — they are dev scripts that check the OLD deployment
on purpose and were deliberately left alone.

### 2. Satin Midi & Knit look photo — the knit is finally in frame

The round-16 caveat was: the satin photo (Pexels 28214403) reads long
rather than midi and shows no knit sweater or boots. The coordinator
downloaded and VIEWED directly 8 new Pexels candidates
(`~/workspace/pwtest/r17-images/`) before choosing.

New image: Pexels 26831927 —
https://www.pexels.com/photo/26831927/ — "Stylish portrait of a woman
in a white sweater and satin skirt standing on a staircase", by Esra
Saltürk (Jun 30, 2024). The photo shows a CREAM/white ribbed knit
sweater with a satin skirt (clear satin sheen) — the knit, half the
look's name, is finally in frame, and its colour matches the catalogue
cream knit exactly.

Honest trade-off (not hidden): the skirt in this photo is GREEN/teal
satin, not the catalogue cream — the round-16 photo had the skirt
colour right but showed no knit at all (black top + silver flats).
Judged a net improvement: the look is named "Satin Midi & Knit", and
a photo showing the actual knit + satin pairing conveys the look
better than one showing only the skirt with the wrong top. No boots
are in frame here either, and the skirt reads midi-to-long behind the
stair railing. The description still lists the look's products.

Rejected candidates (viewed, not used):
- 26831929 / 26831930 — same shoot as 26831927 (26831930 is the
  black-and-white version); 26831927 is the best frame of the three.
- 7760231 — faceless close-up of a beige knit + grey satin skirt; no
  full outfit, no boots.
- 28214402 — same shoot as the round-16 photo (white satin long skirt
  + black top + silver flats); no improvement.
- 20337359 — a white satin pyjama/shorts set, not a skirt at all.

### 3. Suede Mini & Knit — KEPT the round-16 photo (no candidate beat it)

Four more Pexels candidates were downloaded and viewed directly; none
beats 21367282 (rust/burnt-orange matte suede mini, colour + material
both match the catalogue):

- 14803851 — black-and-white patterned knit + dark mini skirt, head
  cropped, no boots, skirt colour wrong.
- 19399684 — white turtleneck knit + knee-high boots (good) but a
  BURGUNDY VELVET skirt — colour and material both wrong.
- 9535386 — rust suede A-line button-front mini (skirt itself a good
  match) but a black one-shoulder top (further from the cream knit
  than the current white V-neck) and a bystander in the background.
- 14517583 — cream fuzzy cardigan + TAN LEATHER zip-front mini
  (shiny leather, not suede) — the same defect class round 15 fixed.

The round-16 caveat stands unchanged: the top in frame is a white
V-neck, not the cream knit, and no boots are visible. The description
still lists the look's products.

## What was NOT done / still stuck

- **N33 LOMON vest image↔SKU still NOT proven.** Per the task, not
  attempted again this round — no fabrication. The vest stays as it was.
- **9 catalogue items still dropped** (8 Shopee + N29 Akivide) —
  unchanged. Shopee was NOT retried (blocked in cloud, per the task).
- **Clothsy key still pending** — app still MOCK; Arbiter submission
  still lacks demo/screenshot/video before 2026-12-21 12:00 VN time.
- **Sandbox-only image limitation (not an app bug).** Same as rounds
  15/16: the Next.js image optimizer returns 400 for EVERY remote host
  in this sandbox (egress proxy resolves CDNs to private IPs, Next 16
  refuses those as an SSRF guard). Probes assert image URLs from
  prerendered SSR HTML; the new Pexels file was separately
  curl-downloaded (HTTP 200, valid JPEG) and viewed directly.

## How it was built

Coded by hand, per the task (FCC dead 2 rounds running; Antigravity
`agy` unauthenticated since 05/12 — neither was attempted).

## Test results

Static checks (after all code changes): `npx tsc --noEmit` exit 0,
`npx eslint .` exit 0, `npm run build` exit 0 (31 product pages
prerendered; build log `/tmp/r17-build.log`).

Verify-script expectations updated where the app intentionally changed:
`probe-r15-looks-prices.mjs` (Pexels ID list: 28214403 → 26831927;
the satin check now asserts 26831927). New focused probe
`~/workspace/pwtest/probe-r17-urls-satin.mjs` (sitemap 39 URLs on the
new domain, robots.txt sitemap line, home + product JSON-LD new
domain, zero old-domain mentions anywhere, satin 26831927 in /
28214403 out, suede 21367282 unchanged; 0 JS errors).

Probe runs (all against `next start -p 3109`):
- r17 probe run 1: **HUNG, 0 output in 6+ minutes** — root cause: a
  probe bug, not an app bug. The probe called `fetch("/sitemap.xml")`
  on an `about:blank` page (before any `goto`), which never resolves
  in the headless-shell evaluate context. Fixed at root: `goto` the
  site first, then fetch with absolute URLs. Re-ran clean.
- r17 probe run 2 (after the fix): **15 PASS / 0 FAIL**.
- r15 probe (updated): **51 PASS / 0 FAIL**.
- r16 probe: **22 PASS / 0 FAIL**.

Full suite `node ~/workspace/pwtest/verify-round.mjs`:
- Run 1 (fresh server, but a truncated run 2 minutes earlier had
  already spent 4 of the 10 mock try-on budget on the same server):
  **390 PASS / 4 FAIL** — all 4 on mobile, all downstream of one
  event: the mobile hat mock try-on never reached a result. Root
  cause: the mock rate limiter (10 try-ons / IP / 10 min). The
  truncated run + this run together made 14 submissions in ~6
  minutes, so the 11th (mobile hat) got a 429 and the look-mode
  checks that depend on a finished try-on failed with it. NOT a
  regression — the desktop hat try-on passed on the same run, and no
  round-17 change touches try-on code. Per the task rule, the server
  was restarted and the whole suite re-run.
- Run 2 (fresh server restart, single run, 8 submissions < 10 budget):
  **395 PASS / 0 FAIL** (desktop 1280×800 + mobile 390×844, 0 JS
  errors, no horizontal overflow, no regression). Same count as
  rounds 14B/15/16 — the r17 additions live in the separate 15-check
  probe, plus 1 updated check inside the r15 probe (51 PASS).

## Files changed

6 tracked files: `lib/products.ts` (satin look image 28214403 →
26831927 + comment), `app/layout.tsx`, `app/page.tsx`,
`app/product/[id]/page.tsx`, `app/sitemap.ts`, `app/robots.ts`
(canonical domain old → new). Probe files (not part of the app
commit): `~/workspace/pwtest/probe-r15-looks-prices.mjs` (updated),
`~/workspace/pwtest/probe-r17-urls-satin.mjs` (new). Untracked
`.muse-github-snapshot-sync.json` is not part of this round and was
left alone.
