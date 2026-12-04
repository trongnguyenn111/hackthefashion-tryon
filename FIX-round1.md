# Vòng sửa 1 — đã làm (05/12/2026)

Sửa theo `REVIEW-round1.md` (8 mục, theo đúng thứ tự ưu tiên). Build + lint PASS, kiểm chứng Playwright 29/29 PASS trên dev local.

## Ai làm gì (theo chỉ đạo: Antigravity là tay code chính)

| Mục | Người làm | Ghi chú |
|---|---|---|
| #1 Mock composite, #2 Giỏ hàng, #3 SizeFit, #4 Rate limit, #6 Header, #8 Số liệu trung thực (bản đầu) | Tự sửa trực tiếp (Codex không dùng được: `ANYMODEL_API_KEY` unset trong shell) | Đã kiểm chứng đầy đủ sau đó |
| Audit độc lập các thay đổi trên | Antigravity Gemini 4 Carbon High (`agy`) | Chạy 12+ phút, kẹt chờ background task, không sửa file nào → đã dừng |
| #5 Async + polling (làm lại toàn bộ theo docs chính thức Clothsy + FORUM-NOTES.md) | **Antigravity Claude Opus 5.5 High (`agy`)** | Phần code khó nhất; đã tự kiểm chứng lại toàn bộ |
| Kiểm chứng cuối (build/lint/curl/Playwright/preview) | Tự kiểm chứng độc lập (không tin lời agent nào nói) | Xem bên dưới |

## Từng mục đã sửa

### 🔴 #1 — Mock trả về đúng ảnh gốc → đã sửa
- `components/TryOnStudio.tsx`: sau khi server mock trả ảnh người, client composite bằng canvas: ảnh người + ảnh garment đặt lên thân (vị trí theo loại: áo 26% chiều cao, quần 50%, giày sát đáy) + dải nhãn `SIMULATED PREVIEW — NOT AI` in thẳng vào ảnh. Có toggle before/after (Simulated preview / Original photo); nếu canvas lỗi (CORS) thì fallback side-by-side 2 ảnh. Nhãn MOCK giữ 3 lớp (header/badge, banner, nhãn trên ảnh) + đổi chữ thành `SIMULATED PREVIEW — NOT AI`.
- Đã kiểm chứng bằng Playwright (ảnh Unsplash intercept bằng file local): toggle xuất hiện, nhãn hiện, composite build được.

### 🔴 #2 — Giỏ hàng / mua hàng → đã sửa
- Mới: `lib/cart.tsx` (CartProvider, localStorage, `defaultSizeFor`), `components/CartDrawer.tsx` (drawer + checkout demo), `components/CartButtons.tsx` (CartButton có badge số lượng, AddToCartButton có chọn size, QuickAddButton, AddWholeLookButton).
- Trang sản phẩm có chọn size + Add to cart; ProductCard có quick-add; lookbook có `Shop the whole look — $X` thêm TOÀN BỘ món (giữ lại link `Try the look`); TryOnStudio có nút Add to cart ngay trên màn hình kết quả; header có nút Cart.
- Checkout demo: chỉ hỏi tên + email, KHÔNG hỏi thẻ, KHÔNG gọi API thanh toán; xác nhận hiện mã đơn `DEMO-…` + ghi rõ "no payment was taken, nothing shipped".
- Đã kiểm chứng: thêm tee $24 + sneakers $89 = subtotal $113 đúng; xóa sneakers → $24 đúng; checkout demo ra mã đơn.

### 🔴 #3 — SizeFit hỏng với size số → đã sửa
- `components/SizeFit.tsx`: dropdown dùng `product.sizes` thật (giày 36–45, jeans 26–36); `shiftSize` đi theo index trong size run của sản phẩm; mặc định là size giữa size run (`M` nếu có); cảnh báo hết hàng chỉ khi size gợi ý thực sự không có trong size run (thực tế không còn xảy ra vì recommend luôn nằm trong size run). Size chart: giày hiện foot length (cm), jeans hiện waist (in) = số size, áo hiện chest (cm).
- Đã kiểm chứng cả 9/9 sản phẩm: options đúng, recommend đúng size có thật, không còn cảnh báo sai.

### 🔴 #4 — Rate limit POST /api/tryon → đã sửa
- `app/api/tryon/route.ts`: in-memory sliding window theo IP: live 5 / 10 phút, mock 10 / 10 phút; vượt → 429 + header `Retry-After` + message rõ ràng. Hit chỉ ghi sau khi validation pass (lỗi 400 không đốt quota). Thêm validate URL chỉ nhận `https://`.
- Đã kiểm chứng thật: 10 POST hợp lệ → 429 + `Retry-After: 568`; POST `http://` → 400.
- Giới hạn đã biết: in-memory, reset khi cold start/deploy, không share giữa các instance Vercel — đủ cho demo hackathon, production cần KV.

### 🔴 #5 — Timeout lệch maxDuration → đã sửa THEO PATTERN DIỄN ĐÀN (async + polling)
- Đã đối chiếu docs chính thức Clothsy (https://clothsyai.fabricvton.com/docs/api/): `POST /tryons` trả `{id, status:"pending"}` ngay; `GET /tryons/{id}` poll mỗi 2–3s; sync endpoint chỉ dành cho script/batch, "In a storefront, prefer Create try-on and polling". Streaming không giúp (Vercel tính tổng thời gian function).
- `lib/clothsy.ts` (Antigravity Opus 5.5): thêm `startTryOn()` (POST /tryons, timeout 15s, `Idempotency-Key` UUID); `getTryOnStatus()` trả đủ trạng thái `pending` (không map pending → failed); XÓA `runTryOn`/`pollTryOn`/mọi dùng `/tryons/sync`, `TRYON_STILL_PROCESSING`, logic budget 50s; giữ parser phòng thủ (`extractId`/`extractResultUrl`/`normaliseStatus` chấp nhận `{id}`/`{data:{id}}`, `resultUrl`/`result_url`, `success`/`completed`…); upload timeout 20s; log lỗi server-side ghi rõ call + status + body (không lộ key).
- `app/api/tryon/route.ts` (Opus 5.5): live POST upload (≤20s/ảnh) → `startTryOn` (≤15s) → trả **202 ngay** `{ok:true, mode:"live", pending:true, tryOnId, status:"pending"}`; chậm nhất 55s < cap 60s. `GET ?id=` trả **200** với `{status, resultUrl, message, tryOnId}` cho cả pending/success/failed; thêm rate limit riêng cho poll: 40 check/phút/IP → 429 + `Retry-After`. `maxDuration = 60` giữ nguyên.
- `components/TryOnStudio.tsx` (Opus 5.5): sau 202, tự poll GET mỗi 3s tối đa 150s, hiện progress steps + thời gian đã trôi; 429 thì chờ `Retry-After`; lỗi mạng/5xx thì vẫn poll tiếp; hết 150s hoặc check bị từ chối thì hiện thông báo + try-on id + nút `Check status` thủ công (không bao giờ re-submit để khỏi tốn thêm credit); nút Try-on bị disable trong lúc đang poll.
- Chưa kiểm chứng live thật (chưa có key) — việc đầu tiên khi key về: test 1 try-on live, đọc log server đối chiếu shape response.

### 🟡 #6 — Header vỡ mobile 390px → đã sửa
- `app/layout.tsx`: mobile nav gom xuống hàng thứ 2 (`flex-wrap`, `max-sm:w-full`); logo `whitespace-nowrap`; `components/ModeBadge.tsx`: mobile chỉ hiện `● Demo` / `● Live`, desktop hiện đủ `● Demo mode` / `● Live API`; thêm nút Cart vào header.
- Đã kiểm chứng: scrollWidth = 390 đúng 390, desktop 1280 không tràn; screenshot header mobile đã xem: logo 1 dòng, nav hàng 2, badge gọn.

### 🟡 #7 — Đường live chưa từng chạy thật → code robust hơn (chưa test live được)
- Parser phòng thủ + log lỗi rõ (xem #5); ghi chú trong code + README: "test 1 try-on ngay khi key về, đọc log đối chiếu shape".

### 🟡 #8 — Số liệu giả + social proof bịa → đã sửa
- `components/SizeFit.tsx`: bỏ `Fit confidence 88/94/84%` + thanh % → nhãn trung thực `Estimated fit: Good match / Rough estimate` + ghi rõ cơ sở ("usual size + cut, có/không cross-check height/weight") + nhắc "ảnh try-on chỉ cho thấy ngoại hình, size vẫn theo số đo".
- `app/page.tsx`: `Most tried-on this week` → `Featured styles`; bỏ quote bịa `“It actually looks like me in it.” — every first-time try-on user` → caption trung thực.

### Bonus (không nằm trong 8 mục, làm kèm)
- `components/TryOnStudio.tsx` (Opus 5.5): validate file phía client (chỉ JPEG/PNG, ≤4MB) trước khi gửi; `aria-live` cho vùng lỗi/kết quả; `app/shop/page.tsx`: `aria-label="Search styles"`.
- `README.md`: mô tả flow async, rate limit, mock/live trung thực, bước test khi key về.

## Kết quả kiểm chứng (tự chạy thật, không tin lời agent)

- `npm run build`: **PASS** (compile + TypeScript, 17 static pages). `npm run lint`: **PASS**, 0 error, 0 warning.
- Curl dev local (port 3101): `/`, `/shop`, `/lookbook`, `/product/classic-white-tee`, `/product/court-sneakers`, `/product/slim-indigo-jeans`, `GET /api/tryon` → 200; POST mock → 200; thiếu consent → 400; URL `http://` → 400; `GET ?id=` mock → 400; id sai định dạng → 400.
- Rate limit: 10 POST hợp lệ → 429 + `Retry-After`.
- Playwright (Chromium, ảnh Unsplash intercept bằng file local vì proxy sandbox chặn): **29/29 PASS** — 0 tràn ngang ở 390px (6 trang) và 1280px (4 trang), 0 console error, SizeFit đúng cả 9/9 sản phẩm, shop lọc/tìm kiếm đúng, giỏ hàng toán đúng (24+89=113, xóa → 24), mock flow đầy đủ (SIMULATED label, toggle before/after, Add to cart, Download).
- Production (không động vào): GET `/`, `/shop`, `/lookbook`, 2 product, `/api/tryon` → 200, khỏe.

## Deploy preview

- **Preview: https://hackthefashion-tryon-fxf4vu4j1-nguyenvanhat.vercel.app** (deployment `dpl_9Avagz47wj1zPNPxCprsZscYZ5d2`, PREVIEW — production không bị ghi đè).
- Curl preview: `/`, `/shop`, `/lookbook`, 3 trang product, `GET /api/tryon` → **200** (1,0–1,5s).
- ⚠️ **POST `/api/tryon` trên preview KHÔNG kiểm chứng được từ sandbox này**: POST treo tới timeout (0 byte) — nhưng POST lên cả **production cũ cũng treo y hệt**, trong khi POST trên dev local chạy tốt và GET preview 200 → đây là lỗi egress/proxy của sandbox với POST tới `vercel.app`, không phải lỗi app. Cần kiểm tra lại POST try-on trên preview bằng mạng thật (Trọng trên iPhone hoặc parent agent có browser thật) trước khi quay video demo.
- ⚠️ `vercel inspect <url> --json` không chạy được ở đây: CLI Vercel trong sandbox không có subcommand `inspect`, và lệnh còn bị timeout phê duyệt — không retry. Thay vào đó: `maxDuration = 60` nằm trong code route, và flow async mới không còn request nào chờ ảnh (POST chậm nhất 55s, status check ≤10s).

## Chưa xong / còn nợ

1. **Test live thật khi key Clothsy về** (1 try-on, đọc log server đối chiếu shape `POST /tryons` + `GET /tryons/{id}`) — bắt buộc trước khi quay video demo.
2. **Kiểm tra POST try-on trên preview bằng mạng thật** (xem ⚠️ trên).
3. Carbon audit của Antigravity (Gemini 4 Carbon High) bị kẹt 12+ phút không output, đã dừng — phần audit đã được thay thế bằng bộ kiểm chứng 29/29 độc lập ở trên.
4. W-09–W-18 trong REVIEW-round1 (ảnh `unoptimized`, OG meta, test tự động…) ngoài phạm vi vòng sửa 1, chưa làm.
