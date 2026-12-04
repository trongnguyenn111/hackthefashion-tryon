# RE-REVIEW Round 3 (FINAL) — TryOn AI (Velvet & Thread) — Kiểm chứng độc lập vòng sửa 2

**Ngày review:** 05/12/2026 · **Người review:** agent kiểm chứng độc lập vòng 3 (chỉ đọc, không sửa file app)
**Đối tượng:** `~/workspace/hackthefashion-tryon` — Next.js 16.5 + TS + React 19 + Tailwind v4
**Đối chiếu:** `RE-REVIEW-round2.md` (kết luận vòng 2 + 3 điểm sửa) ↔ `FIX-round2.md` (báo cáo vòng sửa 2)
**Preview sau sửa 2:** https://hackthefashion-tryon-m1uexscun-nguyenvanhat.vercel.app (deployment `dpl_A44trBcWdpeZhY7D8Y9CnwzEdUdn`)
**Production (không bị ghi đè):** https://hackthefashion-tryon-nguyenvanhat.vercel.app
**Trạng thái:** MOCK MODE (chưa có key Clothsy; đường live nối sẵn qua `CLOTHSY_API_KEY`).

---

## 0. KẾT LUẬN CUỐI — đọc trước

**2/2 mục vòng sửa 2 đều ĐẠT, kiểm chứng bằng chạy thật — không còn điểm nào sửa được bằng code mà còn đáng kể.**

- `npm run build`: **PASS** (19 static pages, TypeScript PASS). `npm run lint`: **PASS, 0 error, 0 warning**.
- Playwright dev local (Chromium thật, ảnh intercept bằng file local): **68/68 PASS** — 0 tràn ngang 390px/1280px, 0 console error, ảnh tải đủ 15/15 trang chủ mobile, hero ≠ look City Weekend, fallback onError chạy thật, mock flow + SizeFit spot-check + giỏ hàng + lookbook + shop đều đúng số thật.
- Preview (curl, mạng thật): 9/9 GET **200** (0,47–1,03s); sitemap 12 URL; robots đúng; 404 custom; OG đầy đủ; **optimizer chạy thật: hero 200, JPEG 53.445 byte; bản WebP 200, 11.612 byte** (trình duyệt nhận WebP, nhẹ hơn JPEG ~4,6× ở cùng ảnh tee w=640).
- Hồi quy 8 mục vòng 1: **8/8 còn đúng** — vòng sửa 2 không làm hỏng gì. Rate limit kiểm chứng lại sạch: đúng **10×200 → 429** + `Retry-After` header + mã `RATE_LIMITED_LOCAL`.
- Production GET `/` → **200** (không bị ghi đè).

**Kết luận về "KIỆT TÁC": ĐÃ ĐẠT chuẩn kiệt tác ở tầng code / demo / commerce — mức cao nhất có thể đạt được khi chưa có key Clothsy.** App đã sạch ở mọi hạng mục đo được bằng code và demo: build/lint/TS sạch, UI không tràn/không lỗi console, ảnh qua optimizer + fallback, SEO/404/sitemap/robots đủ, giỏ hàng + SizeFit + lookbook đúng số thật, nhãn trung thực 3 lớp, rate-limit + async/polling đúng thiết kế. Không còn điểm yếu nào ở tầng code/demo/commerce để sửa thêm mà còn tạo ra khác biệt đáng kể cho giám khảo.

**Điểm chặn duy nhất còn lại — ngoài code, không sửa được bằng code: chưa có lần nào gọi Clothsy live thật.** Track HackTheFashion chấm LATENCY + ACCURACY trên AI thật; mock composite (hình "dán") không đại diện được cho accuracy. App đã sẵn sàng về mặt kỹ thuật để gắn key và chạy live — việc còn lại là: (1) test live thật ngay khi key về (1 try-on, đọc log server đối chiếu shape `POST /tryons` + `GET /tryons/{id}`), (2) kiểm tra POST try-on trên preview bằng mạng thật, (3) quay video demo 1–3 phút bằng live API thật. Cả 3 việc đều cần key/mạng thật, không phải code nữa.

**Cải tiến thêm bằng code đã không còn đáng kể.** Những gì còn nợ đều là hạng mục nhỏ, ngoài phạm vi vòng 2 và không ảnh hưởng tới giải: `loading.tsx` chưa có, double-fetch `GET /api/tryon` (ModeBadge + TryOnStudio), state chết `lastAddedAt` trong `lib/cart.tsx`, chưa có test tự động trong repo. Nếu còn thời gian rảnh thì dọn cho sạch, nhưng không việc nào trong số đó đổi được kết quả chấm.

---

## 1. Bảng xác nhận 2 mục vòng sửa 2

### 1.1. Ảnh `unoptimized` (15 chỗ) → `SafeImage` + optimizer — ✅ ĐẠT

| Kiểm tra | Kết quả |
|---|---|
| `unoptimized` còn trong repo | **1 kết quả duy nhất** — `components/SafeImage.tsx:100`, có điều kiện (`unoptimized={skipOptimization}`, chỉ khi `data:`/`blob:` hoặc host ngoài `remotePatterns`) |
| Số chỗ dùng `<SafeImage>` | **15/15** — `app/page.tsx` 2, `app/product/[id]/page.tsx` 1, `app/lookbook/page.tsx` 2, `components/ProductCard.tsx` 1, `components/TryOnStudio.tsx` 8, `components/CartDrawer.tsx` 1 |
| Import `next/image` thô còn lại | **Chỉ 1** — chính `components/SafeImage.tsx:3`. Mọi ảnh trong app đều đi qua SafeImage |
| `remotePatterns` trong `next.config.ts` | `images.unsplash.com` + `api.clothsyai.fabricvton.com` — khớp với host ảnh đang dùng |
| Logic `skipOptimization` (đọc code) | `data:`/`blob:` (upload, canvas composite) và host ngoài pattern → `unoptimized`; còn lại qua optimizer. `onError`: original → fallback (ảnh tee `photo-1521572163474`) → div `bg-cream` + alt text; không lặp vô hạn. `placeholder="blur"` + shimmer SVG; `key={src}` reset state khi ảnh đổi |
| Optimizer trên preview (curl, mạng thật) | Hero `/_next/image?url=…&w=1080&q=75` → **200, `image/jpeg`, 53.445 byte, `Cache-Control: public, max-age=31536000`** — khớp đúng con số FIX-round2 báo (53 KB). Tee w=640 với `Accept: image/webp` → **200, `image/webp`, 11.612 byte** (WebP hoạt động). Sneakers w=640 → **200, JPEG 44.627 byte** |
| Ảnh hiển thị (Playwright dev, intercept local) | Trang chủ mobile 390px sau khi scroll hết trang: **15/15 ảnh tải được** (`naturalWidth > 0`, 0 ảnh vỡ). `/shop` 9/9, `/lookbook` 12/12, 3 product 4–5/5 mỗi trang |
| Fallback onError (Playwright, chặn 404 đúng tầng `/_next/image` cho ảnh sneakers `photo-1549298916`) | **PASS** — src đổi sang ảnh fallback tee (`photo-1521572163474`, `naturalWidth=400`), 0 pageerror. (4 dòng console "Failed to load resource: 404" là hệ quả cố tình của test — ảnh bị chặn chủ đích — không phải lỗi app) |
| Optimizer trong sandbox dev | Trả **400 `"url" parameter is not allowed`** — đúng như FIX-round2 giải thích: SSRF guard của Next 16 (Unsplash resolve về IP private của egress proxy sandbox). `dangerouslyAllowLocalIP` **không** được bật (grep `next.config.ts` không có) — quyết định đúng, không làm yếu bảo vệ SSRF ở production. Trên mạng thật (Vercel preview) optimizer chạy bình thường — đã chứng minh bằng 200 ở trên |

### 1.2. SEO + 404 + hero trùng — ✅ ĐẠT

| Kiểm tra | Kết quả |
|---|---|
| `app/layout.tsx` | `metadataBase: https://hackthefashion-tryon-nguyenvanhat.vercel.app` + `openGraph` (type `website`, siteName `Velvet & Thread`, image 1200×900) + `twitter` (`summary_large_image`) — đủ, kiểm chứng trong HTML thật (xem §3) |
| `app/sitemap.ts` / `app/robots.ts` / `app/not-found.tsx` | Cả 3 file đều tồn tại. Sitemap **12 URL** (`/`, `/shop`, `/lookbook` + 9 `/product/[id]`), canonical về production, có `lastmod`/`changefreq`/`priority`. Robots: `Allow: /`, `Disallow: /api/`, trỏ sitemap production |
| 404 custom | `GET /does-not-exist-xyz` và `/product/does-not-exist` → **404 + heading `This look doesn't exist (yet)`** (cả dev lẫn preview, cả curl lẫn Playwright). Playwright xác nhận đủ 3 link Home/Shop/Lookbook (`Back to Home` / `Browse Shop` / `Explore Lookbook`) |
| Hero trùng look "City Weekend" | Hero `app/page.tsx:62` = **`photo-1483985988355-763728e1935b`**; `photo-1490481651871` còn **1 kết quả duy nhất** trong repo — `lib/products.ts:197` (look City Weekend). Playwright: hero `currentSrc` chứa `photo-1483985988355`, teaser City Weekend chứa `photo-1490481651871`, hai ảnh khác nhau — **PASS** |
| OG image = hero mới, alt đồng bộ | `og:image` = `photo-1483985988355…w=1200`, `og:image:alt` = `A shopper carrying fashion shopping bags` (khớp alt hero). `photo-1483985988355` xuất hiện 2 chỗ (hero + OG) — đúng thiết kế |

---

## 2. Build / lint (chạy thật)

| Lệnh | Kết quả |
|---|---|
| `npm run build` | **PASS** — compiled 10,4s, TypeScript PASS, **19 static pages** (`/`, `/_not-found`, `/lookbook`, `/shop`, 9 `/product/[id]`, `/robots.txt`, `/sitemap.xml`, `ƒ /api/tryon`), exit 0 |
| `npm run lint` | **PASS — 0 error, 0 warning**, exit 0 |

So với vòng 2 (17 trang): +2 trang (`/_not-found`, `/robots.txt` + `/sitemap.xml` đã có dạng route tĩnh) — đúng với file mới thêm.

## 3. Smoke-test curl — dev local (port 3101, server chạy sẵn pid 5730)

| Request | Kết quả |
|---|---|
| `GET /`, `/shop`, `/lookbook` | 200 |
| `GET /product/classic-white-tee`, `/product/court-sneakers`, `/product/slim-indigo-jeans` | 200 |
| `GET /sitemap.xml` | 200 — **12 `<loc>`** |
| `GET /robots.txt` | 200 — `User-Agent: * / Allow: / / Disallow: /api/` + Sitemap production |
| `GET /api/tryon` | 200 — `{"mode":"mock","hasKey":false}` |
| `GET /does-not-exist-xyz`, `/product/does-not-exist` | **404** + trang 404 custom |
| OG meta trong HTML trang chủ | Đủ: `og:title`, `og:description`, `og:site_name`, `og:image` (hero mới 1200×900 + `og:image:width=1200` + `og:image:height=900` + `og:image:alt` đồng bộ), `og:type=website`, `twitter:card=summary_large_image` + title/description/image |
| Ảnh trong HTML | Đi qua `/_next/image?url=…` (optimizer), không còn URL Unsplash trực tiếp. Đếm trên trang chủ: `photo-1483985988355` 1 dòng HTML (hero + OG), `photo-1490481651871` 1 dòng (teaser lookbook) |
| `POST /api/tryon` mock hợp lệ (sample + garment URL + consent) | **200, 3,60s** — `{"ok":true,"mode":"mock","resultUrl":"<ảnh người mẫu>","garmentImageUrl":"<ảnh áo>","message":"Demo mode: this is a simulated preview, not a real AI try-on…"}` |
| POST thiếu consent | **400** — "Please confirm the consent checkbox…" |
| POST URL `http://` | **400** — "Person photo URL must be an https:// link." |
| `GET /api/tryon?id=abc123` (mock) | **400** — "No live try-on to check in demo mode." |
| `GET /_next/image?url=<hero Unsplash>&w=1080&q=75` (dev sandbox) | **400** `"url" parameter is not allowed` — SSRF guard, đúng như FIX-round2 mô tả; không phải lỗi app (§1.1) |

## 4. Preview mới + Production (curl, mạng thật)

| Kiểm tra | Kết quả |
|---|---|
| Preview GET `/`, `/shop`, `/lookbook`, 3 product, `/sitemap.xml`, `/robots.txt`, `/api/tryon` | **9/9 → 200** (0,47–1,03s) |
| Preview `/sitemap.xml` | 200 — **12 URL**, đủ 9 product + 3 trang, canonical production |
| Preview 2 URL không tồn tại | **404** + heading 404 custom |
| Preview OG meta | Đủ (`og:image` hero mới 1200×900, `twitter:card`) |
| Preview optimizer hero | **200, JPEG 53.445 byte** (§1.1); WebP **200, 11.612 byte**; sneakers **200, 44.627 byte** |
| Production GET `/` | **200, 0,73s** — không bị ghi đè |
| Preview POST `/api/tryon` (timeout 15s) | **000, timeout 15s — treo** (xem §7, giới hạn sandbox, không phải lỗi app) |

⚠️ **Lưu ý về phê duyệt:** trong lúc kiểm tra POST preview, một yêu cầu phê duyệt cho thao tác này đã hết thời gian chờ mà không được trả lời, nên tôi **không thử lại POST preview**. Việc này vốn đã nằm trong danh sách "cần mạng thật" (§8) — Trọng (hoặc parent agent có browser thật) thử 1 lần trên iPhone là đủ, không cần thử lại từ sandbox.

## 5. Playwright (Chromium thật, dev local) — **68/68 PASS**

Chạy bằng Playwright 1.55.2 + chromium-headless-shell; ảnh Unsplash + `/_next/image` intercept bằng file local (proxy sandbox chặn ảnh thật — layout/console/flow vẫn đánh giá đầy đủ; ảnh thật trên trình duyệt ngoài sandbox đã được chứng minh ở tầng curl optimizer §1.1/§4). Script: `/tmp/rereview3/pw-test.js`.

| Nhóm test | Số lượng | Kết quả |
|---|---|---|
| Mobile 390px: tràn ngang + ảnh sau scroll hết trang + console (6 trang `/`, `/shop`, `/lookbook`, 3 product) | 18 | **18/18 PASS** — `scrollWidth=390` đúng bằng `innerWidth`; ảnh đủ 15/9/12/4/5/5; 0 console error |
| Mobile 390px: header (logo 1 dòng / nav hàng 2 / badge `● Demo`) | 3 | **3/3 PASS** — logo cao 24px, `logoTop=10`, `navTop=38`, header cao 81px |
| Desktop 1280px: tràn ngang + console (4 trang) | 8 | **8/8 PASS** |
| Desktop: OG meta đầy đủ + hero mới + hero ≠ City Weekend + ảnh qua `/_next/image` | 4 | **4/4 PASS** |
| 404 custom (status + heading + 3 link) | 3 | **3/3 PASS** |
| onError fallback (chặn 404 ảnh sneakers → đổi sang ảnh tee, 0 pageerror) | 2 | **2/2 PASS** |
| Mock try-on flow (sample Alex → tee → consent → kết quả) | 8 | **8/8 PASS**: nhãn SIMULATED hiện; toggle before/after đủ + chuyển được (Original photo hiện `img[alt="Your original photo"]`); composite build thành công (không fallback side-by-side); Download; Add to cart từ màn hình kết quả → drawer đúng món, subtotal **$24**; 0 console error |
| SizeFit spot-check 3 sản phẩm × 4 check (options / recommend / không cảnh báo sai / Estimated fit) | 12 | **12/12 PASS** — tee: options XS–XL, recommend **M**; sneakers: 36–45, recommend **41**; jeans: 26–36, recommend **32** |
| Giỏ hàng: tee $24 + sneakers $89 → **$113**; xóa sneakers → **$24**; checkout demo → mã **`DEMO-MX9H2URH-733`** + "no payment was taken" | 5 | **5/5 PASS** |
| Lookbook: nút "Shop the whole look — $301" + thêm đủ 4 món + subtotal **$301** | 3 | **3/3 PASS** |
| Shop: lọc Shoes chỉ còn sneakers; tìm "blazer" ra blazer | 2 | **2/2 PASS** |

**Tổng: 68/68 PASS, 0 FAIL.**

### Rate limit — kiểm chứng lại sạch (curl, dev local)
- Lần 1 (cửa sổ đang bẩn — server dev dùng chung): 7×200 rồi POST thứ 8 trả **429** (`code: RATE_LIMITED_LOCAL`, `retryAfterSec: 149`). Chênh 1 so với vòng 2 (10×200) — lúc đó cửa sổ đã chứa 2 POST hợp lệ trước đó (1 smoke + 1 UI Playwright) + khả năng 1 POST từ traffic khác trên server dùng chung; không quy được cho app.
- **Kiểm chứng lại sau khi cửa sổ sạch (~10 phút sau): đúng 10×200 → POST thứ 11 trả 429** + body `code: RATE_LIMITED_LOCAL` + header **`Retry-After: 565`** + message "Limit: 10 try-ons per 10 minutes." — **đúng spec tuyệt đối**, khớp vòng 2. Đọc code đối chiếu: `route.ts:45` `RATE_LIMIT_MOCK = 10`, `slidingWindowCheck` chặn khi `hits.length >= limit`, hit chỉ ghi sau khi validation pass (400 không đốt quota — đã chứng minh: 2 POST 400 trước đó không ảnh hưởng tới 10 lần 200 sau đó).

### Preview bằng Playwright — KHÔNG làm được từ sandbox (giới hạn đã biết, không phải lỗi app)
- Chromium trong sandbox không mở được bất kỳ site ngoài nào qua egress proxy: `page.goto(preview)` → `net::ERR_TUNNEL_CONNECTION_FAILED` — thử cả khi truyền proxy (server `hatch-egress-proxy:3128` + auth) vào `chromium.launch`, và thử với `example.com` cũng lỗi y hệt. Trong khi curl tới cùng URL qua cùng proxy trả 200. Đây là giới hạn của Chromium trong sandbox, không phải lỗi preview. Phần preview bằng trình duyệt thật (ảnh render, mock flow trên preview) vẫn cần iPhone/browser thật — xem §8. Bằng chứng thay thế ở tầng curl đã đủ mạnh: optimizer trả đúng byte ảnh thật (JPEG/WebP, §1.1), HTML chứa đúng URL ảnh qua optimizer.

## 6. Hồi quy 8 mục vòng 1 — **8/8 còn đúng** (vòng sửa 2 không làm hỏng gì)

| # | Mục vòng 1 | Kết luận | Bằng chứng vòng 3 |
|---|---|---|---|
| 1 | Mock thấy đồ lên người + nhãn SIMULATED | ✅ Đạt | Playwright §5: nhãn hiện, toggle đủ, composite build thành công, không fallback |
| 2 | Giỏ hàng + checkout demo + lookbook whole-look | ✅ Đạt | §5: $24+$89=$113, xóa→$24, `DEMO-MX9H2URH-733`, whole-look 4 món $301 |
| 3 | SizeFit 9/9 | ✅ Đạt (spot-check 3/9) | §5: 12/12 PASS (tee/giày/jeans — đủ 3 loại size). 6 sản phẩm còn lại không đổi code từ vòng 2 (SizeFit không nằm trong phạm vi sửa 2; vòng 2 đã 36/36) |
| 4 | Rate limit 10 mock/10 phút + chỉ `https://` | ✅ Đạt | §5: clean retest 10×200 → 429 + `Retry-After` header; POST `http://` → 400 |
| 5 | Async + polling (live POST 202, poll 3s/150s, không còn `/tryons/sync`) | ✅ Đạt (mức code, như vòng 2) | Grep: `/tryons/sync` chỉ còn trong 1 comment giải thích "không dùng" (`lib/clothsy.ts:16`); `maxDuration = 60`; 202 ở `route.ts:257`; `POLL_INTERVAL_MS = 3_000`, `MAX_POLL_MS = 150_000` trong `TryOnStudio.tsx`. Nhánh live vẫn chưa chạy thật lần nào (chưa có key) |
| 6 | Header mobile + không tràn ngang | ✅ Đạt | §5: 390px 6 trang + 1280px 4 trang, `scrollWidth` đúng bằng `innerWidth`; header đo thật như vòng 2 |
| 7 | Live robust (parser phòng thủ, log rõ) | ⚠️ Đạt một phần — chỉ code | Như vòng 2: chưa có key nên chưa test live thật. Parser/log đã đọc ở vòng 2, code không đổi ở vòng sửa 2 |
| 8 | Trung thực (bỏ `Fit confidence %`, `Most tried`, quote bịa) | ✅ Đạt | Grep toàn repo: **0 kết quả** cho `Fit confidence`, `Most tried`, `"It actually looks like me in it."` |

## 7. Đối chiếu checklist KIỆT TÁC cuối

| Hạng mục | Đánh giá |
|---|---|
| **UI** | ✅ Header hoàn hảo 390px + 1280px (đo thật). Product card nhất quán. Màn hình kết quả có before/after + nhãn SIMULATED + nút Download. Loading có tiến trình + đồng hồ đếm giây. **0 console error, 0 tràn ngang, 0 ảnh vỡ mọi trang đã test.** Ảnh qua optimizer (WebP + resize + cache 1 năm) + placeholder blur shimmer + fallback 2 tầng. Hero khác look City Weekend. OG/Twitter/sitemap/robots/404 đầy đủ. |
| **UX** | ✅ Flow try-on 3 bước rõ, sample photo 1 chạm, lỗi bằng lời thân thiện (thiếu consent/thiếu ảnh/file sai đều có message rõ). Giỏ hàng thêm/xóa/tổng tiền/checkout đúng số thật. SizeFit đúng (spot-check 3/3 loại size). |
| **Tính năng** | ✅ 9/9 sản phẩm try-on được (mock); shop lọc + tìm kiếm đúng; lookbook thêm toàn bộ món; mock thấy đồ lên người + nhãn trung thực; rate-limit + async/polling đúng ở mức code. ⚠️ Nhánh live chưa chạy thật lần nào — ngoài code. |
| **Code** | ✅ Build + lint PASS 0 lỗi 0 warning; TypeScript strict PASS; 19 static pages; key chỉ server-side; `unoptimized` còn đúng 1 chỗ có điều kiện; `next/image` thô chỉ còn trong SafeImage; README mô tả trung thực mock/live. ⚠️ Nhỏ, không ảnh hưởng giải: chưa có `loading.tsx`, double-fetch `GET /api/tryon` (ModeBadge + TryOnStudio), state chết `lastAddedAt` (`lib/cart.tsx:69`, set nhưng không component nào đọc — vẫn còn, đã xác nhận bằng grep), không có test tự động trong repo (bộ Playwright vòng này ở `/tmp/rereview3/pw-test.js`). |
| **Trình bày** | ✅ Mọi màn hình đã test đều screenshot-ready; link preview mở được không cần login (GET 200 hết); OG đầy đủ nên link chia sẻ Devpost hiển thị đẹp. ⚠️ Video demo chưa quay được bằng live (chưa có key); quay bằng mock sẽ lộ composite "dán" — xem §8. |

## 8. Đối chiếu rubric (không đổi so với vòng 2, trừ Presentation đã hết điểm trừ sửa được)

### Arbiter Hacks — track General (Technical 35% / Innovation 25% / Completeness 25% / Presentation 15%)
- **Technical (35%) — MẠNH.** Build/lint/TS sạch, validation API tốt, rate limit đúng spec tuyệt đối, async + polling đúng pattern docs, key server-side, 0 console error, ảnh tối ưu (WebP/resize/cache/fallback). Điểm trừ còn lại chỉ là vụn vặt: double-fetch, state chết, thiếu test tự động.
- **Innovation (25%) — KHÁ.** Mock composite là giải pháp sáng tạo cho "demo khi chưa có key", nhưng bản chất vẫn là minh họa — innovation thật nằm ở live AI, chưa được chứng minh.
- **Completeness (25%) — MẠNH.** Giỏ hàng + checkout demo + SizeFit + lookbook whole-look đều chạy đúng số thật.
- **Presentation (15%) — MẠNH.** Đã hết các điểm trừ sửa được ở vòng 2 (OG/sitemap/robots/404/hero trùng đều xong). Điểm trừ còn lại duy nhất: video demo chưa có bản live.
- **Nhận định:** đủ sức được xét nghiêm túc và cạnh tranh giải ở track General; không còn điểm yếu nào ở tầng demo/code.

### HackTheFashion — track Try-On Commerce (LATENCY + ACCURACY, giám khảo gồm CEO ClothsyAI)
- **LATENCY — CHƯA KIỂM CHỨNG ĐƯỢC.** Thiết kế async đúng (POST ≤55s, poll 3s/150s), nhưng latency thật của Clothsy chưa đo được lần nào — cần key.
- **ACCURACY — CHƯA KIỂM CHỨNG ĐƯỢC, và mock KHÔNG đại diện được.** Mock composite là hình dán, không phải AI blend — giám khảo chấm accuracy sẽ phân biệt ngay. Chỉ có video + test live thật mới trả lời được tiêu chí này.
- **Trải nghiệm commerce — MẠNH.** Giỏ hàng/checkout demo/SizeFit/lookbook đều tốt, đúng tinh thần "Try-On Commerce".
- **Nhận định:** app đã sẵn sàng về mặt kỹ thuật để gắn key và chạy live; nhưng **chưa đủ sức có giải ở track này cho tới khi test live thành công**. Đây là việc của key + mạng thật, không phải của code nữa.

## 9. Còn nợ — chỉ còn việc cần key/mạng thật

1. **Test live Clothsy thật khi key về** (1 try-on, đọc log server đối chiếu shape `POST /tryons` + `GET /tryons/{id}`) — điểm chặn quyết định duy nhất cho giải HackTheFashion (LATENCY + ACCURACY), không sửa được bằng code lúc này.
2. **Kiểm tra POST try-on trên preview bằng mạng thật** (iPhone của Trọng hoặc browser thật) — từ sandbox POST ra ngoài bị egress proxy chặn (đã chứng minh lại vòng này: POST preview treo 15s, HTTP 000; vòng 2 đã chứng minh POST tới cả httpbin.org cũng treo). Cần xác nhận 1 lần trước khi quay video.
3. **Quay video demo 1–3 phút bằng live API thật** — sau khi (1) thành công. Quay bằng mock sẽ lộ composite "dán" trước giám khảo chấm accuracy.
4. **Kiểm tra ảnh + mock flow trên preview bằng trình duyệt thật** — Chromium trong sandbox không mở được site ngoài qua proxy (ERR_TUNNEL_CONNECTION_FAILED cả với example.com); curl đã chứng minh optimizer + HTML đúng, nhưng mắt người trên iPhone/Safari vẫn là bước xác nhận cuối.
5. (Không bắt buộc, không ảnh hưởng giải) Dọn vụn vặt nếu rảnh: thêm `loading.tsx`, gộp double-fetch `GET /api/tryon`, xóa state chết `lastAddedAt`, đưa 1 bản smoke-test Playwright gọn vào repo.

## 10. Phạm vi chưa kiểm chứng được trong vòng này
- Đường live Clothsy (chưa có key) — parser, latency, accuracy thật.
- POST try-on trên preview/production từ mạng thật (POST từ sandbox bị egress proxy chặn — đã chứng minh lại).
- Ảnh Unsplash + mock flow trên trình duyệt thật / iPhone / Safari (Chromium sandbox không ra được mạng ngoài; đã thay bằng curl optimizer + Playwright dev local có intercept).
- Video demo (chưa quay — phụ thuộc key + mạng thật).

---

*Hết báo cáo round 3 (final). File này chỉ là review — không file app nào bị sửa. Dev server local (pid 5730, chạy sẵn từ trước) không bị dừng. Script Playwright vòng này: `/tmp/rereview3/pw-test.js` (dev, 68 check) và `/tmp/rereview3/pw-preview.js` (preview — không chạy được do proxy sandbox, xem §5).*
