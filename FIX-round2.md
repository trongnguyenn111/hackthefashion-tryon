# Vòng sửa 2 — đã làm (05/12/2026)

Sửa theo `RE-REVIEW-round2.md` §7: 2 điểm yếu sửa được bằng code (ảnh `unoptimized` toàn bộ + thiếu OG/sitemap/robots/404 + hero trùng look "City Weekend"). Build + lint PASS, kiểm chứng Playwright 37/37 PASS trên dev local, preview mới đã deploy.

## Ai làm gì

| Mục | Người làm | Ghi chú |
|---|---|---|
| Toàn bộ code vòng 2 (SafeImage, SEO, sitemap, robots, 404, hero) | **Antigravity Gemini 4 Carbon High (`agy`)** | Chạy ~8 phút, tự chạy lint + build + grep. Đã đọc guide Next 16 trong `node_modules/next/dist/docs/` trước khi viết code (image, sitemap, robots, not-found, cacheComponents). |
| Antigravity Claude Opus 5.5 High | **KHÔNG chạy được** | `agy --model claude-opus-5-5-high` trả 429 `RESOURCE_EXHAUSTED: Third-party quota reached… Resets in 3h41m` — quota Opus bên Antigravity hết, phải đổi sang Carbon High theo đúng chỉ đạo dự phòng trong task. |
| Sửa nhỏ: đồng bộ alt OG = alt hero | Tự sửa trực tiếp (1 dòng `app/layout.tsx`) | Carbon để alt OG là "A curated fashion look" trong khi alt hero là "A shopper carrying fashion shopping bags" — sửa cho nhất quán, build lại sau đó. |
| Kiểm chứng cuối (build/lint/curl/Playwright/preview) | Tự kiểm chứng độc lập (không tin lời agent nào nói) | Xem bên dưới — phát hiện 2 FAIL Playwright ban đầu chỉ là lỗi test, đã kiểm chứng lại 4/4 PASS. |

## 1. Ảnh `unoptimized` toàn bộ (15 chỗ) — đã sửa

- **Mới: `components/SafeImage.tsx`** ("use client", wrapper quanh `next/image`):
  - Ảnh remote trên host đã khai trong `remotePatterns` (`images.unsplash.com`, `api.clothsyai.fabricvton.com`) đi qua Next Image Optimization (WebP + resize theo `sizes`) — KHÔNG `unoptimized`.
  - `data:` / `blob:` (ảnh user upload, canvas composite `simulatedUrl` trong TryOnStudio) và host ngoài `remotePatterns` thì `unoptimized` — đây là chỗ duy nhất còn `unoptimized` trong repo (1 dòng, có điều kiện).
  - Placeholder: `placeholder="blur"` + shimmer SVG `blurDataURL` nhỏ (10×10, cream); container đã có nền `bg-cream`/`bg-white` làm màu nền chờ.
  - Fallback khi lỗi: `onError` đổi src 1 lần sang ảnh dự phòng (Classic White Tee `photo-1521572163474-6864f9cf17ab`, đã biết tốt); nếu fallback cũng lỗi thì render div `bg-cream` + alt text — không bao giờ lặp vô hạn.
  - `priority` được map sang `preload` (Next 16 đã deprecate `priority`); state lỗi/fallback reset theo `key={src}` khi ảnh đổi.
- **15/15 chỗ đã chuyển sang `<SafeImage>`**, giữ nguyên layout/sizes/priority/className/alt: `app/page.tsx` (2: hero + teaser lookbook), `app/product/[id]/page.tsx` (1), `app/lookbook/page.tsx` (2), `components/ProductCard.tsx` (1), `components/TryOnStudio.tsx` (8), `components/CartDrawer.tsx` (1).
- Grep kiểm chứng: `unoptimized` còn **1 kết quả duy nhất** — `components/SafeImage.tsx:100` (`unoptimized={skipOptimization}`).
- **Bằng chứng optimizer chạy thật:** trên preview (mạng thật), `GET /_next/image?url=<hero Unsplash>&w=1080&q=75` → **200, JPEG 1080×720, 53 KB** (curl không gửi `Accept: image/webp` nên nhận JPEG; trình duyệt sẽ nhận WebP).

### ⚠️ Lưu ý trung thực: optimizer trả 400 trong sandbox dev — KHÔNG phải lỗi app
- Trên dev local (sandbox), `GET /_next/image?url=<Unsplash>` trả **400 `"url" parameter is not allowed`**. Đã đọc source Next 16 (`node_modules/next/dist/server/image-optimizer.js:698` + log `.next/dev/logs/next-development.log`): đây là SSRF guard của Next — `images.unsplash.com` trong sandbox resolve thành IP private `198.18.189.226` (egress proxy của sandbox), Next từ chối fetch upstream image resolve về private IP trừ khi bật `images.dangerouslyAllowLocalIP`.
- **Không bật `dangerouslyAllowLocalIP`** — làm yếu bảo vệ SSRF ở production mà không có lợi ích gì. Trên mạng thật (Vercel preview, iPhone) Unsplash resolve IP public nên optimizer chạy bình thường — đã chứng minh bằng kết quả 200 ở trên. Đây là cùng một giới hạn sandbox đã ghi trong RE-REVIEW-round2 §5 (proxy chặn Unsplash/POST).

## 2. OG meta, sitemap, robots, `not-found.tsx` + hero trùng — đã sửa

- **`app/layout.tsx`**: thêm `metadataBase: https://hackthefashion-tryon-nguyenvanhat.vercel.app` (production canonical), `openGraph` (type `website`, siteName `Velvet & Thread`, title + description cũ giữ nguyên, images 1200×900), `twitter` (card `summary_large_image`, cùng title/description/image). Ảnh OG = ảnh hero mới.
- **`app/sitemap.ts`** (mới): `MetadataRoute.Sitemap`, `"use cache"` + `cacheLife("max")` (vì `cacheComponents: true`), liệt kê `/`, `/shop`, `/lookbook` + 9 `/product/[id]` lấy từ `PRODUCTS` trong `lib/products.ts` (12 URL).
- **`app/robots.ts`** (mới): cho phép tất cả crawler trên `/`, `disallow: /api/`, trỏ sitemap về production `/sitemap.xml`.
- **`app/not-found.tsx`** (mới): trang 404 theo đúng design app (nền cream, chữ ink/accent), tiêu đề `This look doesn't exist (yet)`, link về Home `/`, Shop `/shop`, Lookbook `/lookbook`. Không tạo `global-not-found.tsx` (không cần — root layout duy nhất).
- **Hero trùng look "City Weekend"**: `app/page.tsx` hero đổi từ `photo-1490481651871-ab68de25d43d` sang **`photo-1483985988355-763728e1935b`** (ảnh người mua sắm thời trang, đã kiểm tra `curl -I` trả **200**, không dùng ở đâu khác trong repo), alt mới `A shopper carrying fashion shopping bags`, giữ `w=1200`, `priority`, tỉ lệ 4/3. Ảnh look "City Weekend" trong `lib/products.ts:197` giữ nguyên. Grep: `photo-1490481651871` còn **1 kết quả duy nhất** (look City Weekend); `photo-1483985988355` xuất hiện 2 chỗ (hero + OG image).
- Không làm `loading.tsx` (RE-REVIEW §7 nhắc kèm nhưng task vòng 2 không yêu cầu — ngoài phạm vi).

## Kết quả kiểm chứng (tự chạy thật, không tin lời agent)

### Build / lint
- `npm run lint`: **PASS, 0 error, 0 warning**.
- `npm run build`: **PASS** — compiled 9,2s, TypeScript PASS, **19 static pages** (gồm `/`, `/_not-found`, `/lookbook`, `/shop`, 9 `/product/[id]`, `/robots.txt`, `/sitemap.xml`).

### Curl dev local (port 3101)
- Lưu ý: cổng 3101 đã có sẵn 1 dev server chạy từ trước task (pid 5730, cùng thư mục repo, dev mode biên dịch lại theo file trên đĩa — HTML trả về đã chứa hero mới + OG meta nên smoke test trên đó là hợp lệ; đã thử mở server riêng thì Next chặn vì "Another next dev server is already running").
- `GET /`, `/shop`, `/lookbook`, `/product/classic-white-tee`, `/product/court-sneakers` → **200**; `/sitemap.xml` → **200** (12 `<loc>`); `/robots.txt` → **200** (`Allow: /`, `Disallow: /api/`, đúng Sitemap); `GET /api/tryon` → **200** (`{"mode":"mock","hasKey":false}`).
- `GET /does-not-exist-xyz`, `/product/does-not-exist` → **404** + trang 404 custom (`This look doesn't exist (yet)`).
- OG meta trong HTML trang chủ: `og:title`, `og:description`, `og:site_name`, `og:image` (ảnh hero mới 1200×900), `og:type=website`, `twitter:card=summary_large_image` — đủ.
- `POST /api/tryon` mock (sample Alex + Classic White Tee + consent) → **200, 3,56s**, đúng `resultUrl` + `garmentImageUrl`.
- Ảnh trong HTML đi qua `/_next/image?url=…` (optimizer) thay vì URL Unsplash trực tiếp như trước.

### Playwright (Chromium thật, dev local, Unsplash + `/_next/image` intercept bằng file local vì proxy sandbox chặn)
- Lần 1 (`/tmp/fixround2/pw-test.js`): **33/35 PASS**. 2 FAIL ban đầu đã điều tra kỹ và chứng minh là **lỗi test, không phải lỗi app**:
  1. `mobile390 images /` báo teaser "City Weekend" vỡ — thực ra ảnh lazy-load nằm dưới fold, chưa kịp tải sau 1,5s (chưa scroll tới).
  2. `onError fallback` không đổi src — test chặn 404 ở tầng Unsplash trực tiếp, nhưng trình duyệt giờ request qua `/_next/image` nên ảnh không bao giờ lỗi.
- Kiểm chứng lại (`/tmp/fixround2/pw-retest.js`): **4/4 PASS** — scroll hết trang mobile rồi kiểm tra: 15/15 ảnh tải được, teaser City Weekend `naturalWidth=243`; chặn 404 đúng tầng `/_next/image` cho ảnh sneakers → src đổi sang ảnh fallback tee (`photo-1521572163474`, `naturalWidth=400`), 0 pageerror.
- **Tổng: 37/37 check PASS** — 0 tràn ngang 390px (6 trang) + 1280px, 0 console error, OG meta đủ, hero ≠ look City Weekend, ảnh qua optimizer, fallback onError chạy thật, mock flow hồi quy đủ (SIMULATED label + toggle before/after, 0 console error).

## Deploy preview

- **Preview mới: https://hackthefashion-tryon-m1uexscun-nguyenvanhat.vercel.app** (deployment `dpl_A44trBcWdpeZhY7D8Y9CnwzEdUdn`, PREVIEW — `target: null`, production không bị ghi đè; đã kiểm tra production GET `/` → 200 bình thường).
- File refs `/tmp/htf-vercel-file-refs.json` đã mất nên chạy lại `upload-vercel.py` (35 file, gồm 4 file mới) rồi `create-preview-deploy.py`. Lúc đầu preview trả trang "Deployment is building" (200) cho mọi route — phải chờ build xong rồi kiểm tra lại.
- Curl preview sau khi build xong: `/`, `/shop`, `/lookbook`, 3 product, `/sitemap.xml` (12 URL), `/robots.txt`, `GET /api/tryon` → **200**; 2 URL không tồn tại → **404** + heading 404 custom; OG meta đủ trong HTML; optimizer hero → **200, JPEG 1080×720, 53 KB**.
- ⚠️ **POST `/api/tryon` trên preview KHÔNG kiểm chứng được từ sandbox** (giới hạn đã biết từ vòng 1+2: egress proxy chặn POST ra ngoài — POST tới cả httpbin.org cũng treo; cần mạng thật/iPhone thử 1 lần).

## Chưa xong / còn nợ

1. **Test live Clothsy thật khi key về** (1 try-on, đọc log server đối chiếu shape) — điểm chặn quyết định duy nhất còn lại cho giải HackTheFashion (LATENCY + ACCURACY), không sửa được bằng code lúc này.
2. **Kiểm tra POST try-on trên preview bằng mạng thật** (xem ⚠️ trên).
3. Opus 5.5 qua Antigravity hết quota (reset sau ~3h41m lúc gọi) — vòng này Carbon High làm chính, kết quả đã kiểm chứng độc lập đầy đủ.
4. Ngoài phạm vi vòng 2, chưa làm: `loading.tsx`, gộp double-fetch `GET /api/tryon` (ModeBadge + TryOnStudio), dọn state chết `lastAddedAt`, đưa test Playwright vào repo (test nằm ở `/tmp/fixround2/pw-test.js` và `/tmp/fixround2/pw-retest.js`).
