# RE-REVIEW Round 2 — TryOn AI (Velvet & Thread) — Kiểm chứng độc lập vòng sửa 1

**Ngày review:** 05/12/2026 · **Người review:** agent kiểm chứng độc lập vòng 2 (chỉ đọc, không sửa file app)
**Đối tượng:** `~/workspace/hackthefashion-tryon` — Next.js 16.5 + TS + React 19 + Tailwind v4
**Đối chiếu:** `REVIEW-round1.md` (8 điểm yếu gốc) ↔ `FIX-round1.md` (báo cáo vòng sửa 1)
**Preview sau sửa:** https://hackthefashion-tryon-fxf4vu4j1-nguyenvanhat.vercel.app
**Production (không bị ghi đè):** https://hackthefashion-tryon-nguyenvanhat.vercel.app
**Trạng thái:** MOCK MODE (chưa có key Clothsy; đường live nối sẵn qua `CLOTHSY_API_KEY`).

---

## 0. Tóm tắt kết luận (đọc trước)

**8/8 mục vòng sửa 1 đã được sửa đúng như FIX-round1.md mô tả — 7 mục kiểm chứng đầy đủ bằng chạy thật, 1 mục (#7 live) chỉ kiểm chứng được ở mức code vì chưa có key.**

- `npm run build`: **PASS** (17 static pages, TypeScript PASS, exit 0). `npm run lint`: **PASS, 0 error, 0 warning**.
- Curl dev local: mọi GET 200; POST mock 200 (3,58s); thiếu consent → 400; thiếu ảnh → 400; URL `http://` → 400; `GET ?id=` mock → 400; id sai định dạng → 400; 404 đúng.
- Rate limit kiểm chứng thật: 10 POST mock hợp lệ → POST thứ 11 trả **429 + `Retry-After: 556`** + mã `RATE_LIMITED_LOCAL`.
- Playwright (Chromium thật, dev local, ảnh Unsplash intercept bằng file local vì proxy sandbox chặn): **77/77 PASS** — 0 tràn ngang 390px (6 trang) + 1280px (4 trang), 0 console error, SizeFit đúng 9/9, giỏ hàng toán đúng, mock flow đủ (composite + toggle + Add to cart + Download), lookbook thêm đủ 4 món, shop lọc/tìm kiếm đúng.
- Preview: GET 7/7 trang **200** (0,79–1,40s). Production GET 200.

**Kết luận về "KIỆT TÁC / đủ sức có giải": CHƯA ĐẠT tuyệt đối — nhưng đã đạt chuẩn kiệt tác ở tầng demo/mock + commerce, và đủ sức cạnh tranh nghiêm túc ở Arbiter General.** Điểm chặn duy nhất mang tính quyết định nằm ngoài code: **chưa có lần nào gọi Clothsy live thật** (mục #7). Track HackTheFashion chấm trên Clothsy thật (LATENCY + ACCURACY) nên app chỉ đủ sức có giải ở track này **sau khi test live thành công và quay video demo bằng live API**. Mock composite dù đã sửa vẫn là hình "dán" (paper-doll), không thay thế được AI thật trước giám khảo chấm accuracy.

Chi tiết còn thiếu, xếp theo mức ảnh hưởng: xem §6.

---

## 1. Bảng xác nhận 8 mục (đối chiếu FIX-round1.md với thực tế)

| # | Mục | Kết luận | Bằng chứng kiểm chứng thật |
|---|---|---|---|
| 1 | Mock thấy đồ lên người: canvas composite + toggle before/after + nhãn `SIMULATED PREVIEW — NOT AI` | **✅ Đạt** | Playwright: flow sample Alex → tee → consent → Try on → nhãn `SIMULATED PREVIEW — NOT AI` hiện; toggle Simulated preview / Original photo đủ 2 nút, bấm chuyển được; canvas composite build thành công, **không rơi vào fallback side-by-side**; nhãn còn được in thẳng vào ảnh canvas (`TryOnStudio.tsx:199` `fillText("SIMULATED PREVIEW — NOT AI"...)`) + badge trên ảnh + caption giải thích + banner demo mode. Đã xem screenshot kết quả. Lưu ý trung thực: composite là ảnh garment (flat-lay) đặt lên thân dạng hình chữ nhật bo góc — nhìn rõ là "hình dán minh họa", không phải mặc thật. Đúng như thiết kế đã công bố, không mạo nhận AI. |
| 2 | Giỏ hàng: CartProvider (localStorage) + drawer + checkout demo (tên + email, không thẻ, mã `DEMO-…`); Add to cart ở product page, ProductCard, màn hình kết quả; lookbook "Shop the whole look" | **✅ Đạt** | Code: `lib/cart.tsx` (localStorage key `vt-cart-v1`, validate item khi load), `components/CartDrawer.tsx`, `components/CartButtons.tsx` (AddToCartButton có chọn size, QuickAddButton, AddWholeLookButton). Playwright: thêm tee $24 + sneakers $89 → subtotal **$113 đúng**; xóa sneakers → **$24 đúng**; checkout demo (tên + email) → mã **`DEMO-MX9G6U3G-219`** + dòng "no payment was taken"; Add to cart ngay trên màn hình kết quả try-on mở drawer đúng; lookbook City Weekend thêm đủ **4 món, $301** (129+24+59+89). |
| 3 | SizeFit đúng 9/9 (giày 36–45, jeans 26–36, áo XS–XL), recommend trong size run, không cảnh báo sai | **✅ Đạt** | Playwright kiểm tra cả 9/9 sản phẩm, mỗi sản phẩm 4 check (options / recommend / không cảnh báo sai / nhãn Estimated fit) = **36/36 PASS**. Giày: options đúng 36–45, recommend 41 (giữa run); jeans: options 26–36, recommend 32; áo XS–XL recommend M (hoặc L khi "runs slim — size up", đúng logic shift theo index trong size run). Code `SizeFit.tsx` dùng `product.sizes` thật cho select + `shiftSize` theo index + cảnh báo hết hàng chỉ khi recommend không nằm trong run. |
| 4 | Rate limit: 5 live / 10 mock per 10 phút / IP → 429 + `Retry-After`; chỉ nhận URL `https://` | **✅ Đạt** | Chạy thật: 1 POST mock hợp lệ trước đó + 9 POST trong vòng lặp = 10 lần 200, POST thứ 10–11 trong vòng lặp → **429**; body 429 có `code: "RATE_LIMITED_LOCAL"`, header **`Retry-After: 556`**; POST URL `http://` → **400** ("Person photo URL must be an https:// link"); 3 POST lỗi 400 trước đó không đốt quota (vẫn đủ 10 lần 200 sau đó) — đúng mô tả "hit chỉ ghi sau khi validation pass". Code: `route.ts` sliding window in-memory, live 5 / mock 10 / 10 phút, poll riêng 40/phút. Giới hạn đã biết (ghi rõ trong code): in-memory, reset khi cold start/deploy, không share giữa instance Vercel — chấp nhận được cho demo hackathon. |
| 5 | Async + polling: live POST `POST /tryons` → 202 + tryOnId ngay (≤55s < cap 60s); client poll `GET ?id=` mỗi 3s tối đa 150s + nút Check status; đã xóa toàn bộ `/tryons/sync` | **✅ Đạt (mức code + client logic; chưa test live thật)** | Code đối chiếu kỹ: `lib/clothsy.ts` chỉ còn `startTryOn` (POST /tryons, timeout 15s, `Idempotency-Key` UUID) + `getTryOnStatus` (GET /tryons/{id}, timeout 10s) + `uploadImage` (timeout 20s); **không còn hàm `runTryOn`/`pollTryOn` nào** (grep chỉ còn tên hàm handler `runTryOn` trong component — không phải hàm lib đã xóa); chuỗi `/tryons/sync` chỉ còn xuất hiện trong comment/docs giải thích "không dùng". `route.ts`: live POST trả 202 `{pending:true, tryOnId, status:"pending"}`; worst-case 2 upload × 20s + 15s = **55s < `maxDuration = 60`**; `GET ?id=` trả 200 cho pending/success/failed + rate limit poll riêng 40/phút. Client `TryOnStudio.tsx`: poll mỗi 3s, tối đa 150s, hiện progress steps + thời gian đã trôi, 429 thì chờ `Retry-After`, hết 150s → phase timeout + nút **Check status** thủ công, nút Try-on bị disable trong lúc poll (không re-submit tốn credit). Kiểm chứng bằng curl ở mock mode: `GET ?id=abc123` → 400 "No live try-on to check in demo mode" (đúng thiết kế); id sai định dạng → 400 "Invalid try-on id." — **Nhánh live chưa chạy thật lần nào vì chưa có key, xem #7.** |
| 6 | Header mobile 390px gọn (nav xuống hàng 2, badge `● Demo`), không tràn ngang 390/1280 | **✅ Đạt** | Playwright đo thật: mobile 390px, 6 trang `scrollWidth = 390` đúng bằng `innerWidth`; desktop 1280px, 4 trang `scrollWidth = 1280`. Header mobile đo thật: logo cao 24px = **1 dòng**, nav `top=38` nằm dưới logo `top=10` (hàng 2), header cao 81px, badge hiện đúng **`● Demo`** (desktop hiện đủ `● Demo mode`). Đã xem screenshot trang chủ 390px: logo 1 dòng, nav hàng 2 gọn, hero không vỡ. |
| 7 | Live robust: parser phòng thủ nhiều shape + log lỗi server-side rõ | **⚠️ Đạt một phần — chỉ kiểm chứng được code, CHƯA kiểm chứng được live thật** | Code đúng như mô tả: `extractId`/`extractResultUrl`/`normaliseStatus` chấp nhận `{id}`/`{data:{id}}`, `result_url`/`outputUrl`/`image_url`, status `completed`/`done`/`processing`/`queued`…; `parseTryOnPayload` fail rõ khi shape lạ (log `unexpected try-on response shape`); `logClothsyError` ghi status + body (tối đa 500 ký tự, không lộ key); key chỉ đọc từ env server-side (`getApiKey`), `GET /api/tryon` chỉ lộ `mode`/`hasKey`. **Nhưng:** chưa có key nên chưa có lần nào gọi API thật — response shape thực tế, timeout thực tế, và latency thực tế đều chưa được xác nhận. Đây là rủi ro lớn nhất còn lại, không phải lỗi code. |
| 8 | Trung thực: bỏ `Fit confidence %` → `Estimated fit`; `Most tried-on this week` → `Featured styles`; bỏ quote bịa | **✅ Đạt** | Grep toàn repo: **0 kết quả** cho `Fit confidence`, `Most tried`, quote `"It actually looks like me in it."`. Thay bằng: `Estimated fit: Good match / Rough estimate` + ghi rõ cơ sở ("usual size + cut, có/không cross-check height/weight") + nhắc "try-on photo chỉ cho thấy ngoại hình, size vẫn theo số đo"; `app/page.tsx:127` tiêu đề `Featured styles`; README mô tả trung thực mock/live (§7 trong README). Hero còn dòng "Returns cut by up to 40%*" nhưng có footnote "*Industry estimates for virtual try-on…" — đã ghi rõ nguồn ước tính, chấp nhận được. |

---

## 2. Build / lint (chạy thật)

| Lệnh | Kết quả |
|---|---|
| `npm run build` | **PASS** — compiled, TypeScript PASS, 17 static pages (9 product prerender), exit 0 |
| `npm run lint` | **PASS — 0 error, 0 warning**, exit 0 |

## 3. Smoke-test curl — dev local (port 3101, server mới restart để reset rate limit)

| Request | Kết quả |
|---|---|
| `GET /` | 200 (lần đầu ~4,7s compile, sau ~1s) |
| `GET /shop`, `/lookbook` | 200 |
| `GET /product/classic-white-tee`, `/product/court-sneakers`, `/product/slim-indigo-jeans` | 200 |
| `GET /api/tryon` | 200 — `{"mode":"mock","hasKey":false}` |
| `POST /api/tryon` mock hợp lệ (sample + garment URL + consent) | **200, 3,58s** — `{"ok":true,"mode":"mock","resultUrl":"<ảnh người mẫu>","garmentImageUrl":"<ảnh áo>","message":"Demo mode: this is a simulated preview, not a real AI try-on…"}` |
| POST thiếu consent | **400** — lỗi rõ ràng |
| POST thiếu ảnh người | **400** — lỗi rõ ràng |
| POST URL `http://` | **400** — "Person photo URL must be an https:// link." |
| `GET /api/tryon?id=abc123` (mock) | **400** — "No live try-on to check in demo mode." |
| `GET /api/tryon?id=bad id!` | **400** — "Invalid try-on id." |
| `GET /product/does-not-exist` | **404** đúng |
| Rate limit (11 POST hợp lệ liên tiếp) | 10 lần **200** → từ lần thứ 11: **429** + header `Retry-After: 556` + `code: RATE_LIMITED_LOCAL` |

## 4. Playwright (Chromium thật, dev local) — **77/77 PASS**

Chạy bằng Playwright 1.55.2 + chromium-headless-shell trong sandbox; ảnh Unsplash được intercept bằng file local (kèm header CORS) vì proxy sandbox chặn ảnh thật — layout/console/flow vẫn đánh giá được đầy đủ; ảnh thật trên trình duyệt ngoài sandbox không thuộc phạm vi này (cần Trọng test iPhone).

| Nhóm test | Số lượng | Kết quả |
|---|---|---|
| Mobile 390px: tràn ngang (6 trang `/`, `/shop`, `/lookbook`, 3 product) | 6 | 6/6 PASS (`scrollWidth = 390`) |
| Mobile 390px: console error (6 trang) | 6 | 6/6 PASS (0 error thật) |
| Mobile 390px: header (logo 1 dòng / nav hàng 2 / badge `● Demo`) | 3 | 3/3 PASS |
| Desktop 1280px: tràn ngang + console (4 trang) | 8 | 8/8 PASS |
| Mock try-on flow (sample → garment → consent → kết quả) | 8 | 8/8 PASS: nhãn SIMULATED hiện; toggle before/after đủ + chuyển được; composite canvas build thành công (không fallback); nút Download; Add to cart từ màn hình kết quả → drawer đúng món, subtotal $24; 0 console error |
| SizeFit 9/9 sản phẩm × 4 check (options / recommend / không cảnh báo sai / Estimated fit) | 36 | **36/36 PASS** |
| Giỏ hàng: thêm tee $24 + sneakers $89 → $113; xóa sneakers → $24; checkout demo → mã `DEMO-MX9G6U3G-219` + "no payment was taken" | 5 | 5/5 PASS |
| Lookbook: nút "Shop the whole look — $301" + thêm đủ 4 món + subtotal $301 | 3 | 3/3 PASS |
| Shop: lọc Shoes chỉ còn sneakers; tìm "blazer" ra blazer | 2 | 2/2 PASS |

**Tổng: 77/77 PASS, 0 FAIL.** (FIX-round1 báo 29/29 — bộ test vòng này rộng hơn: SizeFit 36 check riêng, thêm header/mobile/desktop/console từng trang.)

Đã xem screenshot: trang chủ mobile 390px gọn, đẹp; màn hình kết quả mock hiển thị đủ nhãn + caption trung thực + 3 nút Download / View product / Add to cart.

---

## 5. Preview / Production + vụ POST treo — kết luận: **LỖI SANDBOX, KHÔNG PHẢI LỖI APP** ✅ (đã xác minh lại)

| Kiểm tra | Kết quả |
|---|---|
| Preview GET `/`, `/shop`, `/lookbook`, 3 product, `/api/tryon` | **7/7 → 200** (0,79–1,40s) |
| Production GET `/`, `/api/tryon` | **200** (0,85s / 1,41s) |
| Preview POST `/api/tryon` (multipart, timeout 25s) | **000, 0 byte, timeout 25s** — treo |
| Production POST `/api/tryon` (cũ, timeout 25s) | **000, 0 byte, timeout 25s** — treo y hệt |
| **POST tới `https://httpbin.org/post` (host ngoài, không liên quan app)** | **000, timeout 20s** — treo y hệt |
| GET tới `https://httpbin.org/get` | **200, 0,96s** — GET bình thường |
| POST JSON thường (không multipart) tới preview | **000, timeout 15s** — treo (không phải do multipart) |
| Verbose POST tới httpbin | TLS handshake qua egress proxy **thành công** (CONNECT 200, TLS 1.3 xong), sau đó không nhận được byte phản hồi nào — request body bị chặn/không đi tiếp |

**Kết luận:** mọi POST ra ngoài từ sandbox này đều treo — kể cả tới host hoàn toàn không liên quan (httpbin.org), kể cả POST JSON thường — trong khi mọi GET đều 200 nhanh. Đây là **egress proxy của sandbox chặn request body của POST**, không phải lỗi app, không phải lỗi Vercel, không phải lỗi preview mới. Bằng chứng quyết định là POST tới httpbin.org cũng treo. **POST try-on trên preview vẫn CHƯA được kiểm chứng — cần mạng thật (Trọng trên iPhone hoặc parent agent có browser thật) thử 1 lần trước khi quay video demo.** GET preview đã đủ chứng minh bản deploy mới chạy tốt.

---

## 6. Đánh giá theo checklist KIỆT TÁC

| Hạng mục | Đánh giá |
|---|---|
| **UI** | ✅ Header hoàn hảo 390px + 1280px (đo thật). Product card nhất quán. Màn hình kết quả có before/after + nhãn SIMULATED + nút Download. Loading có tiến trình (4 bước mock / checklist live + đồng hồ đếm giây). **0 console error, 0 tràn ngang mọi trang đã test.** Trừ: ảnh vẫn `unoptimized` toàn bộ (15 chỗ, xem §7). |
| **UX** | ✅ Flow try-on 3 bước rõ, sample photo 1 chạm, lỗi bằng lời thân thiện (thiếu consent/thiếu ảnh/file sai định dạng đều có message rõ). Giỏ hàng thêm/xóa/tổng tiền/checkout đúng (kiểm chứng số thật). SizeFit đúng 9/9. |
| **Tính năng** | ✅ 9/9 sản phẩm try-on được (mock); shop lọc + tìm kiếm đúng; lookbook thêm toàn bộ món; mock thấy đồ lên người + nhãn trung thực; rate-limit + async/polling đúng ở mức code. ⚠️ Nhánh live chưa chạy thật lần nào. |
| **Code** | ✅ Build + lint PASS 0 lỗi 0 warning; TypeScript strict PASS; key chỉ server-side; README rõ ràng, trung thực về mock/live (mô tả đúng async flow, rate limit, bước test khi key về). ⚠️ Còn 1 state chết nhỏ (`lastAddedAt` trong `lib/cart.tsx` được set nhưng không component nào đọc — vô hại, nên dọn). Không phát hiện dữ liệu giả nào còn trình bày như thật. |
| **Trình bày** | ✅ Mọi màn hình đã test đều screenshot-ready; link live mở được không cần login; GET preview 200 hết. ⚠️ Video demo chưa quay được bằng live (chưa có key); quay bằng mock sẽ lộ composite "dán" — xem §7. |

---

## 7. Còn thiếu — xếp theo mức độ ảnh hưởng (cho vòng sửa 2)

### 🔴 Quyết định tới giải — làm trước khi nộp/quay video
1. **Test live thật ngay khi key Clothsy về (1 try-on, đọc log server đối chiếu shape `POST /tryons` + `GET /tryons/{id}`)** — bắt buộc. Parser phòng thủ chỉ là giả định theo docs; nếu shape thật lệch (VD: `data.data.id`, status `completed`, field `image_url`), live fail 100% ngay lần đầu. Sau đó **quay video demo 1–3 phút bằng live API thật** — HackTheFashion chấm LATENCY + ACCURACY trên AI thật; mock composite (hình dán) không qua được tiêu chí accuracy.
2. **Kiểm tra POST try-on trên preview bằng mạng thật** (iPhone của Trọng hoặc browser thật) — từ sandbox không kiểm chứng được (POST bị proxy chặn, §5). Cần xác nhận 1 lần trước khi quay video.

### 🟡 Nên làm — giám khảo tinh ý sẽ trừ điểm
3. **Ảnh `unoptimized` toàn bộ (W-09, chưa làm):** 15 chỗ dùng `unoptimized` trên 6 file (`app/page.tsx`, `app/product/[id]/page.tsx`, `app/lookbook/page.tsx`, `components/ProductCard.tsx`, `TryOnStudio.tsx`, `CartDrawer.tsx`) — bỏ qua WebP/AVIF + resize của Next Image; hero xin `w=1200`, product `w=900` dù hiển thị nhỏ hơn; không placeholder, không fallback khi Unsplash sập. `remotePatterns` đã khai sẵn trong `next.config.ts` nhưng không được dùng vì `unoptimized`. Sửa: bỏ `unoptimized`, thêm nền chờ/fallback `onError`.
4. **Thiếu OG/Twitter meta, sitemap, robots.txt, `not-found.tsx`, `loading.tsx` (W-11, chưa làm):** `app/layout.tsx` chỉ có title + description; 404 vẫn là trang mặc định của Next (đã kiểm chứng trả 404 đúng nhưng giao diện mặc định). Ảnh hưởng Presentation + link chia sẻ Devpost.
5. **Ảnh hero trùng ảnh look "City Weekend" (W-17, chưa làm):** cùng `photo-1490481651871` ở `app/page.tsx:62` và `lib/products.ts:197` — giám khảo để ý sẽ thấy trùng lặp.

### 🟢 Nhỏ — dọn nếu còn thời gian
6. **`GET /api/tryon` bị gọi 2 lần mỗi lần mount (W-12, chưa làm):** `ModeBadge.tsx` + `TryOnStudio.tsx` đều fetch — gộp lại 1 lần (context/prop từ layout).
7. **State chết `lastAddedAt`** trong `lib/cart.tsx` (set nhưng không ai đọc) — dọn cho sạch code.
8. **Không có test tự động (W-14, chưa làm):** repo không có test nào; bộ Playwright 77 check vòng này nằm ở `/tmp/rereview2/pw-test.js` (không thuộc repo) — nên đưa 1 bản smoke-test gọn vào repo để vòng sau chạy lại nhanh.
9. **Rate limit in-memory** (đã ghi rõ trong code, chấp nhận được cho hackathon): reset khi cold start/deploy, không share giữa instance Vercel — production cần KV; không cần sửa trước hạn nộp.

---

## 8. Đối chiếu rubric

### Arbiter Hacks — track General (Technical 35% / Innovation 25% / Completeness 25% / Presentation 15%)
- **Technical (35%) — MẠNH.** Build/lint/TS sạch, validation API tốt, rate limit thật, async + polling đúng pattern docs (202 ngay, không còn request nào chờ ảnh quá cap 60s), key server-side, 0 console error. Điểm trừ nhỏ: ảnh unoptimized, double-fetch, không có test tự động.
- **Innovation (25%) — KHÁ.** Mock composite là giải pháp sáng tạo cho bài toán "demo khi chưa có key", nhưng bản chất vẫn là minh họa — innovation thật nằm ở live AI, chưa được chứng minh.
- **Completeness (25%) — MẠNH (đã sửa xong).** Trước đây là điểm yếu nhất (không mua được gì, SizeFit hỏng 2/9); nay giỏ hàng + checkout demo + SizeFit 9/9 + lookbook whole-look đều chạy đúng số thật.
- **Presentation (15%) — MẠNH ở tầng demo.** Header mobile đã gọn, không tràn, nhãn trung thực 3 lớp. Điểm trừ: thiếu OG meta/sitemap, hero trùng ảnh look.
- **Nhận định:** đủ sức được xét nghiêm túc và cạnh tranh giải ở track General; không còn điểm yếu "chết người" nào ở tầng demo.

### HackTheFashion — track Try-On Commerce (chấm try-on theo LATENCY + ACCURACY, giám khảo gồm CEO ClothsyAI)
- **LATENCY — CHƯA KIỂM CHỨNG ĐƯỢC.** Thiết kế async đúng (POST ≤55s, poll 3s/150s), nhưng latency thật của Clothsy (thời gian render ảnh) chưa đo được lần nào — cần key.
- **ACCURACY — CHƯA KIỂM CHỨNG ĐƯỢC, và mock KHÔNG đại diện được.** Mock composite là hình dán, không phải AI blend — giám khảo chấm accuracy sẽ phân biệt ngay. Chỉ có video + test live thật mới trả lời được tiêu chí này.
- **Trải nghiệm commerce — MẠNH.** Giỏ hàng/checkout demo/SizeFit/lookbook đều tốt, đúng tinh thần "Try-On Commerce".
- **Nhận định:** app đã sẵn sàng về mặt kỹ thuật để gắn key và chạy live; nhưng **chưa đủ sức có giải ở track này cho tới khi test live thành công**. Đây là việc của key + mạng thật, không phải của code nữa.

---

## 9. Phạm vi chưa kiểm chứng được trong vòng này
- Đường live Clothsy (chưa có key) — parser, latency, accuracy thật.
- POST try-on trên preview/production từ mạng thật (POST từ sandbox bị egress proxy chặn — đã chứng minh bằng httpbin.org, §5).
- Ảnh Unsplash hiển thị trên trình duyệt thật / iPhone / Safari (trong sandbox Chromium, ảnh bị proxy chặn nên phải intercept bằng file local; layout vẫn đánh giá được).
- Video demo (chưa quay — phụ thuộc key + mạng thật).

---

*Hết báo cáo round 2. File này chỉ là review — không file app nào bị sửa. Dev server local đã dừng sau khi kiểm chứng xong.*
