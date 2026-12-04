# REVIEW Round 1 — TryOn AI (Velvet & Thread) — Audit độc lập

**Ngày review:** 05/12/2026 · **Người review:** agent kiểm chứng độc lập (chỉ đọc, không sửa file app)
**Đối tượng:** `~/workspace/hackthefashion-tryon` — Next.js 16.5 + TS + React 19 + Tailwind v4
**Live:** https://hackthefashion-tryon-nguyenvanhat.vercel.app
**Mục tiêu kép:** Arbiter Hacks (hạn 21/12/2026, track General) + HackTheFashion (hạn 31/12/2026, track Try-On Commerce)
**Trạng thái app lúc review:** MOCK MODE (chưa có key Clothsy — key sẽ về email trong 24h; đường live đã nối sẵn qua `CLOTHSY_API_KEY`).

---

## 1. Phương pháp kiểm chứng

| Hạng mục | Cách làm | Kết quả |
|---|---|---|
| Đọc source | Toàn bộ `app/`, `components/`, `lib/`, `README.md`, `next.config.ts`, `package.json`, `tsconfig.json`, `.env.example` | Đã đọc hết (17 file source) |
| `npm run build` | Chạy thật trong `~/workspace/hackthefashion-tryon` | **PASS** — compiled 2.7s, TypeScript PASS, 17 static pages, exit 0 |
| `npm run lint` | ESLint (Next core-web-vitals + typescript) | **PASS** — 0 error, 0 warning, exit 0 |
| Dev server local (port 3101) + curl | `GET /`, `/shop`, `/lookbook`, `/product/classic-white-tee`, `GET /api/tryon`, `POST /api/tryon` (mock), POST thiếu consent, POST thiếu ảnh, `GET /product/does-not-exist` | Tất cả đúng như kỳ vọng (xem §2) |
| Live site + curl | `GET /`, `/shop`, `/lookbook`, 2 trang product, `GET /api/tryon` | Tất cả **HTTP 200**, 0.9–1.7s |
| Playwright (Chromium headless) | Mobile 390px + desktop 1280px: `/`, `/shop`, `/lookbook`, `/product/classic-white-tee`, `/product/court-sneakers`, `/product/slim-indigo-jeans` + chạy trọn flow try-on (sample → garment → consent → run) | Chạy được trên **dev local** (xem lưu ý proxy bên dưới); không tràn ngang; flow try-on hoàn tất, badge MOCK hiện |
| Kiểm chứng bug SizeFit | DOM thật trên `/product/court-sneakers` và `/product/slim-indigo-jeans` | **Bug xác nhận** (xem W-03) |

> **Lưu ý về Playwright:** Chromium trong sandbox này không dùng được egress proxy của VM (proxy IPv6 + auth; curl dùng được, Chromium báo `ERR_TUNNEL_CONNECTION_FAILED` / `ERR_PROXY_CONNECTION_FAILED` dù đã thử proxy có auth và host-resolver-rules). Vì vậy: (a) **không kiểm chứng được live site bằng trình duyệt thật** — live chỉ kiểm chứng bằng curl; (b) kiểm chứng trình duyệt chạy trên **dev local (cùng code với bản deploy)**; (c) mọi ảnh Unsplash đều "load fail" trong Chromium sandbox — **đây là lỗi của sandbox, không phải lỗi app** (curl tới `images.unsplash.com` trả **200, 0.87s**). Screenshot vì thế hiển thị khung ảnh trống; phần layout/chữ vẫn đánh giá được. Cần Trọng (hoặc parent agent có browser thật) mở live site trên iPhone/Safari để xác nhận ảnh hiển thị bình thường.

---

## 2. Kết quả smoke-test (số liệu thật)

### 2.1 Dev local (port 3101)

| Request | Kết quả |
|---|---|
| `GET /` | 200, 9.1s (lần đầu compile), các lần sau ~1s |
| `GET /shop` | 200, 0.81s |
| `GET /lookbook` | 200, 0.90s |
| `GET /product/classic-white-tee` | 200, 1.63s |
| `GET /api/tryon` | 200 — `{"mode":"mock","hasKey":false}` |
| `POST /api/tryon` (sample person + garment URL + consent) | **200, 3.8s** — `{"ok":true,"mode":"mock","resultUrl":"<ảnh người mẫu gốc>","message":"Demo mode: this is a mock result (your own photo)..."}` |
| `POST /api/tryon` (thiếu consent) | **400** — lỗi rõ ràng |
| `POST /api/tryon` (thiếu ảnh người) | **400** — lỗi rõ ràng |
| `GET /product/does-not-exist` | **404** đúng |

### 2.2 Live site (Vercel)

| Request | Kết quả |
|---|---|
| `GET /` | 200, 0.89s, 51.9 KB |
| `GET /shop` | 200, 1.08s |
| `GET /lookbook` | 200, 1.35s |
| `GET /product/classic-white-tee` | 200, 1.12s |
| `GET /product/court-sneakers` | 200, 1.12s |
| `GET /api/tryon` | 200 — `{"mode":"mock","hasKey":false}` |

### 2.3 Playwright (dev local, Chromium thật)

| Trang / viewport | Tràn ngang | Console error thật* | Ghi chú |
|---|---|---|---|
| `/` mobile 390px | Không | 0 | Header bị vỡ (xem W-06) |
| `/` desktop 1280px | Không | 0 | Flow try-on chạy trọn, badge MOCK hiện |
| `/product/classic-white-tee` mobile | Không | 0 | — |
| `/shop` desktop | Không | 0 | — |
| `/lookbook` mobile | Không | 0 | — |

\* Các "Failed to load resource: ERR_TUNNEL_CONNECTION_FAILED" trong log đều là ảnh Unsplash bị proxy sandbox chặn — không phải lỗi app.

**Bundle:** `.next/static` 904 KB; chunk lớn nhất 229 KB (React + Next runtime) — mức bình thường, không phải vấn đề.

---

## 3. Đánh giá riêng về Mock Mode (theo yêu cầu)

### (a) Trải nghiệm demo ở mock mode có đủ thuyết phục giám khảo không? — **KHÔNG.**
Đây là điểm yếu lớn nhất của app (xem W-01). Giám khảo bấm "Try on" và nhận lại **đúng tấm ảnh gốc của mình, không có món đồ nào xuất hiện trên người**. Không có before/after, không có thay đổi thị giác nào — toàn bộ "wow factor" của try-on biến mất. Một giám khảo thử 30 giây sẽ kết luận "app chưa chạy được AI", dù code live đã sẵn sàng.

### (b) Nhãn MOCK/DEMO có rõ ràng và trung thực không? — **CÓ, rất tốt.**
Nhãn xuất hiện ở 3 nơi: badge "● Demo mode" ở header mọi trang (`components/ModeBadge.tsx`), banner vàng giải thích trong studio (`components/TryOnStudio.tsx:139-147`), và badge "MOCK RESULT — DEMO ONLY" đè lên ảnh kết quả + dòng message giải thích (`TryOnStudio.tsx:296-306`). Không có chỗ nào mạo nhận mock là AI thật. Đây là điểm mạnh về trung thực — giữ nguyên khi sửa W-01.

### (c) Sẵn sàng chuyển sang live ngay khi có key không? — **GẦN NHƯ, nhưng chưa từng test thật.**
Đường live nối đúng theo docs Clothsy: key chỉ đọc từ env server-side, không bao giờ ra browser (`lib/clothsy.ts:9-15`); upload ảnh → `POST /tryons/sync` + `Idempotency-Key` + `consent: true` → fallback 202 sang polling (`lib/clothsy.ts:55-130`); lỗi map sang message thân thiện (`friendlyErrorMessage`). Thêm key + redeploy là chạy, không cần sửa code. **Nhưng:** chưa có lần nào gọi API thật, nên response shape thực tế (`{id}`, `{status, resultUrl}`) chưa được xác nhận — và có 1 lỗi timeout chờ sẵn (xem W-05). **Việc đầu tiên khi key về: test 1 try-on live thật ngay, đừng đợi tới lúc quay video.**

---

## 4. Bảng xếp hạng điểm yếu (theo mức độ ảnh hưởng tới giải)

### 🔴 MỨC CAO — sửa trước hạn nộp, ảnh hưởng trực tiếp tới giải

| # | Điểm yếu | Rubric ảnh hưởng | File / dòng | Gợi ý sửa |
|---|---|---|---|---|
| **W-01** | **Mock mode trả về đúng ảnh gốc — giám khảo không thấy garment "lên người" lần nào.** Kết quả try-on = ảnh người mẫu y nguyên, chỉ khác cái nhãn. Toàn bộ giá trị demo của track Try-On Commerce nằm ở khoảnh khắc "thấy đồ trên người mình" — mock hiện tại không có khoảnh khắc đó. | Arbiter: Presentation 15%, Innovation 25% · HackTheFashion: toàn bộ tiêu chí try-on | `app/api/tryon/route.ts:60-73` (nhánh mock), `components/TryOnStudio.tsx:296-306` | Làm mock "giả lập có hình": composite đơn giản — hiển thị ảnh người + overlay ảnh garment (căn giữa thân, opacity/ blend) kèm nhãn "SIMULATED PREVIEW — not AI"; hoặc ít nhất layout before/after 2 cột (ảnh gốc | ảnh gốc + garment thumbnail lớn + mũi tên) để giám khảo *thấy* món đồ được "mặc thử" ở mức minh họa. Giữ nhãn MOCK rõ ràng. Nếu không làm được composite, quay video demo bằng **live API thật** là bắt buộc (không dùng mock để quay). |
| **W-02** | **Không có giỏ hàng / mua hàng — "commerce" mà không mua được gì.** Không có add-to-cart, checkout, hay nút mua ở bất kỳ đâu; footer tự nhận "no real orders are taken". Lookbook quảng cáo "shop the whole outfit in one go" nhưng nút "Try the look" chỉ mở trang của **1** sản phẩm đầu tiên. | Arbiter: Completeness 25% · HackTheFashion: tiêu chí "trải nghiệm try-on thương mại" | `app/lookbook/page.tsx:84-93`, `app/product/[id]/page.tsx` (không có CTA mua), `app/layout.tsx:143` (footer) | Thêm giỏ hàng tối thiểu: nút "Add to cart" ở product + lookbook ("Add whole look — $X"), cart drawer/page lưu localStorage, nút checkout giả lập (form + trang xác nhận "demo order"). Không cần thanh toán thật — nhưng phải có luồng mua hoàn chỉnh để chấm "commerce". |
| **W-03** | **SizeFit HỎNG với size số — đã kiểm chứng bằng trình duyệt thật.** Với giày (size 36–45) và jeans (26–36), dropdown "Your usual size" **rỗng hoàn toàn** (0 option) vì code chỉ lọc `["XS".."XXL"]`; bấm "Recommend my size" trả về size **"M" — size không tồn tại** — kèm cảnh báo sai "(out of stock in this size — nearest available: 36, 37, …)". 2/9 sản phẩm (22%) bị hỏng tính năng ngay trước mặt giám khảo. | Arbiter: Completeness 25%, Technical Execution 35% · HackTheFashion: "gợi ý size" | `components/SizeFit.tsx:6` (`SIZES` cứng), `:88-98` (select lọc theo SIZES), `:33-36` (`shiftSize` trả "M"), `lib/products.ts` (size giày/quần là số) | SizeFit phải dùng `product.sizes` thật làm danh sách select (giày: 36–45, jeans: 26–36), `shiftSize` đi theo index trong `product.sizes` thay vì bảng XS–XXL, và chỉ hiện cảnh báo out-of-stock khi size gợi ý thực sự không có trong `product.sizes`. Test lại trên cả 9 sản phẩm. |
| **W-04** | **Không có rate limiting trên `POST /api/tryon` — live mode có thể bị đốt sạch 100 credit.** Route public, không giới hạn theo IP, không CAPTCHA. Ai cũng có thể spam try-on live (mỗi lần = 1 credit) cho tới khi key hết credit ngay trước giờ demo/nộp bài. | Arbiter: Technical Execution 35% · HackTheFashion: rủi ro vận hành khi demo live | `app/api/tryon/route.ts` (toàn route, không có limit nào) | Thêm rate limit tối thiểu (VD: 5 try-on / IP / giờ bằng in-memory map hoặc Vercel KV/Upstash), trả 429 + message rõ ràng. Đồng thời validate `personImageUrl`/`garmentImageUrl` chỉ nhận `https://` (hiện nhận mọi scheme — có thể đưa URL lạ cho Clothsy fetch). |
| **W-05** | **Timeout không khớp `maxDuration` — try-on chậm sẽ bị kill giữa chừng, có thể mất credit mà không có kết quả.** `maxDuration = 60` (Vercel Hobby cap) nhưng `runTryOn` fetch sync timeout **75s** và `pollTryOn` timeout **90s** — function sẽ bị platform kill ở giây 60 trước khi fetch kịp abort; try-on phía Clothsy có thể vẫn hoàn thành và trừ credit trong khi user chỉ thấy lỗi chung chung. | Arbiter: Technical Execution 35% · HackTheFashion: độ tin cậy demo live | `app/api/tryon/route.ts:10`, `lib/clothsy.ts:71` (poll 90s), `lib/clothsy.ts:108-130` (sync 75s) | Đặt sync timeout ≤ 50s và poll timeout ≤ 50s (dưới maxDuration 60s), hoặc chuyển sang mô hình async: trả `tryOnId` ngay sau 202 rồi cho client poll `GET /api/tryon?id=...` — cách này còn tránh Vercel timeout hoàn toàn. |

### 🟡 MỨC TRUNG BÌNH — nên sửa, giám khảo tinh ý sẽ trừ điểm

| # | Điểm yếu | Rubric ảnh hưởng | File / dòng | Gợi ý sửa |
|---|---|---|---|---|
| **W-06** | **Header vỡ trên mobile 390px (đã chụp screenshot).** Logo "Velvet & Thread" gãy thành 3 dòng ("Velvet / & / Thread"), badge "Demo mode" gãy 2 dòng ("Demo / mode"), nav Studio/Shop/Lookbook chen chật. Trang chủ mobile là màn hình giám khảo mở đầu tiên. | Arbiter: Presentation 15% · HackTheFashion: trải nghiệm mobile | `app/layout.tsx:31-48` | Thu gọn header mobile: logo ngắn ("V&T" hoặc 1 dòng, `whitespace-nowrap`, `text-base`), badge chỉ hiện chấm + chữ "Demo" (`hidden sm:inline` phần còn lại), hoặc gom nav vào hàng thứ 2. |
| **W-07** | **Đường live chưa từng chạy thật — response shape của Clothsy chỉ là giả định theo docs.** `uploadImage` lấy `data.id`, `runTryOn` lấy `data.resultUrl`/`data.status`, `pollTryOn` chờ `"success"/"failed"`. Nếu API thật trả khác (VD: `data.data.id`, status `"completed"`, field `image_url`), live mode sẽ fail 100% ngay lần đầu gắn key. | HackTheFashion: "dùng Clothsy API thật đúng cách" (tiêu chí lõi) · Arbiter: Technical Execution | `lib/clothsy.ts:55-70`, `:108-130` | Khi key về: test 1 try-on live, log raw JSON response, sửa mapping nếu lệch; thêm log lỗi server-side ghi rõ status + body Clothsy (không lộ key). |
| **W-08** | **"Fit confidence 88/94/84%" là số giả khoa học.** Height/weight gần như không ảnh hưởng gợi ý size (chỉ shift ±1 theo `fit`); confidence chỉ đổi theo BMI có nằm 18.5–27 không — rồi hiển thị như phần trăm chính xác với thanh tiến trình. Giám khảo kỹ tính sẽ hỏi "94% tính từ đâu?". | Arbiter: Presentation 15%, Completeness 25% | `components/SizeFit.tsx:38-55` | Hoặc bỏ số % và chỉ nói "High/Medium confidence + lý do", hoặc ghi rõ công thức ("dựa trên usual size + độ ôm của mẫu; chiều cao/cân nặng chỉ kiểm tra sơ bộ"). Đừng hiển thị % 2 chữ số như đo lường thật. |
| **W-09** | **Mọi ảnh đều `unoptimized` + không placeholder + phụ thuộc 100% Unsplash.** Bỏ qua tối ưu của Next Image (WebP/AVIF, resize theo viewport); hero xin `w=1200`, product `w=900` dù hiển thị nhỏ hơn nhiều; không có `blurDataURL`/màu nền chờ — mạng yếu sẽ thấy khung trống lâu; nếu Unsplash chặn/sập, toàn bộ shop mất ảnh, không có fallback. | Arbiter: Technical Execution 35% (hiệu năng) | `app/page.tsx`, `components/ProductCard.tsx`, `components/TryOnStudio.tsx`, `app/product/[id]/page.tsx`, `app/lookbook/page.tsx` (tất cả `unoptimized`), `next.config.ts` (đã khai `remotePatterns` nhưng không dùng tới vì unoptimized) | Bỏ `unoptimized` để Next Image tối ưu + cache (remotePatterns đã có sẵn cho Unsplash + Clothsy), thêm `placeholder="blur"` hoặc nền màu, và `onError` fallback sang ảnh tại chỗ. Kiểm tra lại kích thước `w=` theo khung hiển thị thật. |
| **W-10** | **Số liệu "xã hội" bịa: "Most tried-on this week" + quote giả.** Featured chỉ là `PRODUCTS.slice(0, 4)` — không có dữ liệu try-on nào; quote hero "It actually looks like me in it." ký tên "— every first-time try-on user" là lời bịa, không phải testimonial thật. | Arbiter: Presentation 15% (trung thực) | `app/page.tsx:150` (`slice(0,4)`), `:58-61` (quote) | Đổi tiêu đề thành "Featured styles" / "Start with these", bỏ quote bịa hoặc thay bằng mô tả tính năng. Nhỏ nhưng giám khảo soi là mất điểm tin cậy. |

### 🟢 MỨC THẤP — sửa nếu còn thời gian

| # | Điểm yếu | File / dòng | Gợi ý sửa |
|---|---|---|---|
| W-11 | Không có Open Graph/Twitter meta, sitemap, robots.txt; không có `not-found.tsx` / `loading.tsx` / error boundary (404 hiện trang mặc định của Next). | `app/layout.tsx:18-23` (chỉ title + description) | Thêm `openGraph` + `twitter` metadata, `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx` đơn giản. |
| W-12 | `GET /api/tryon` bị gọi 2 lần mỗi lần mount (ModeBadge + TryOnStudio đều fetch). | `components/ModeBadge.tsx:11-16`, `components/TryOnStudio.tsx:39-44` | Dùng 1 context/prop truyền mode từ layout, hoặc cache kết quả. |
| W-13 | Accessibility cơ bản thiếu: không có `aria-live` cho kết quả/lỗi try-on (người dùng screen reader không biết khi nào xong), ô search không có label, nút chọn garment chỉ có `title` (không có `aria-label`/`aria-pressed`). | `components/TryOnStudio.tsx`, `app/shop/page.tsx:36-43`, `components/TryOnStudio.tsx:196-213` | Thêm `aria-live="polite"` vùng kết quả + lỗi, `aria-label="Search styles"`, `aria-pressed` cho garment đang chọn. |
| W-14 | Không có test tự động nào (unit/integration/e2e). | Toàn repo (không có thư mục test) | Ít nhất 1 test cho `friendlyErrorMessage` + 1 test route mock (vitest) và giữ script Playwright smoke-test. |
| W-15 | Lãng phí nhỏ: ở live mode vẫn tính `personDataUrl` base64 (tới 4 MB) dù không dùng, và `arrayBuffer()` của file người được đọc 2 lần. | `app/api/tryon/route.ts:36-42` (validation) + `:84-88` (live upload) | Chỉ tính `personDataUrl` trong nhánh mock; đọc file 1 lần rồi tái dùng `bytes`. |
| W-16 | `personImageUrl`/`garmentImageUrl` không kiểm tra scheme/host — server tin hoàn toàn URL do client gửi. | `app/api/tryon/route.ts:27-28` | Chỉ chấp nhận `https://` (và nên allowlist `images.unsplash.com` + domain Clothsy cho garment mẫu). |
| W-17 | Ảnh hero trang chủ trùng ảnh look "City Weekend" (cùng `photo-1490481651871`). | `app/page.tsx:47`, `lib/products.ts` (LOOKS[0]) | Đổi 1 trong 2 ảnh. |
| W-18 | Chưa có git repo (đã biết — user tự tạo). Devpost yêu cầu repo public + MIT (LICENSE đã có). | — | Tạo repo `hackthefashion-tryon`, push, gắn link vào Devpost + README ("Live demo / repo: see the Devpost submission" hiện là placeholder). |

---

## 5. Điểm mạnh (giữ nguyên)

- **Build/lint/TypeScript strict đều PASS, 0 lỗi** — nền kỹ thuật sạch; 17 route prerender đúng, `generateStaticParams` cho 9 product, 404 đúng.
- **Validation API tốt:** thiếu consent → 400, thiếu ảnh → 400, sai MIME/quá 4 MB → 400, message lỗi rõ ràng, thân thiện (`friendlyErrorMessage` map đủ code).
- **Bảo mật key đúng chuẩn:** key chỉ đọc từ env server-side, không bao giờ ra browser; `GET /api/tryon` chỉ lộ `mode`/`hasKey`, không lộ key.
- **Consent + nhãn AI rõ ràng, trung thực:** checkbox consent bắt buộc trước mỗi try-on, `consent: true` gửi lên API, kết quả gắn nhãn AI-generated, mock gắn nhãn ở 3 lớp (header/banner/kết quả) — không mạo nhận.
- **Nhịp UX tốt:** 3 bước rõ ràng, sample photo 1 chạm (giám khảo không cần upload ảnh), progress steps trong lúc chờ, nút Download + View product sau kết quả, trang product có studio riêng với sản phẩm preselected.
- **README xuất sắc cho hackathon:** mô tả flow API, env, deploy, privacy, checklist Devpost đầy đủ.
- **Layout không tràn ngang** ở cả 390px và 1280px; shop có lọc category + search hoạt động, lookbook tính tổng tiền đúng.

---

## 6. Kết luận

**App hiện tại CHƯA đủ chuẩn "chắc có giải" — nhưng nền rất tốt và các lỗi lớn đều sửa được nhanh.**

- **Arbiter Hacks (General):** app chạy ổn định, code sạch, demo end-to-end được — đủ để *được xét nghiêm túc*. Nhưng Completeness bị trừ nặng vì không mua được gì (W-02) + SizeFit hỏng 2/9 sản phẩm (W-03), và Presentation bị trừ vì mock demo không cho thấy gì thay đổi (W-01). Nếu chỉ sửa 3 cái này, khả năng có giải tăng rõ rệt.
- **HackTheFashion (Try-On Commerce):** rủi ro cao hơn, vì toàn bộ track này chấm trên **Clothsy API thật**. Hiện tại chưa có lần nào gọi API thật (W-07), mock không thuyết phục (W-01), và không có luồng commerce (W-02). Video demo 1–3 phút **bắt buộc phải quay bằng live API** — quay bằng mock sẽ lộ ngay.

**Thiếu lớn nhất, theo thứ tự:**
1. **Mock demo phải "thấy đồ lên người"** (W-01) — nếu không làm được composite, thì mọi demo trước khi có key đều vô nghĩa với giám khảo.
2. **Giỏ hàng / luồng mua tối thiểu** (W-02) — không có thì không phải "commerce".
3. **Sửa SizeFit cho size số** (W-03) — bug đã kiểm chứng, sửa trong ~30 phút.
4. **Rate limit + khớp timeout với maxDuration 60s** (W-04, W-05) — trước khi gắn key live, nếu không key 100 credit có thể bị đốt hoặc try-on chậm fail vô cớ.
5. **Test live thật ngay khi key về** (W-07) — 1 try-on, kiểm tra response shape, rồi mới quay video.

**Phạm vi chưa kiểm chứng được trong round này:** live site bằng trình duyệt thật (proxy sandbox chặn Chromium — xem §1); đường live Clothsy (chưa có key); iPhone/Safari thật (cần Trọng test tay trên bản preview/live).

---

*Hết báo cáo round 1. File này chỉ là review — không file app nào bị sửa.*

---

## Vòng sửa 1 — đã làm (05/12/2026)

Chi tiết đầy đủ: xem [FIX-round1.md](FIX-round1.md). Tóm tắt:

- **#1 Mock composite:** canvas client-side (ảnh người + garment overlay theo loại áo/quần/giày) + toggle before/after + fallback side-by-side, nhãn `SIMULATED PREVIEW — NOT AI` 3 lớp giữ nguyên.
- **#2 Giỏ hàng:** CartProvider (localStorage) + drawer + checkout demo (tên + email, không thẻ, mã đơn `DEMO-…`); Add to cart ở product page + ProductCard + nút kết quả try-on; lookbook `Shop the whole look` thêm toàn bộ món.
- **#3 SizeFit:** dùng `product.sizes` thật, recommend luôn nằm trong size run; chart riêng cho giày (foot length) / jeans (waist) / áo (chest). Đúng 9/9 sản phẩm.
- **#4 Rate limit:** 5 live / 10 mock per 10 phút / IP → 429 + `Retry-After`; chỉ nhận URL `https://`; lỗi 400 không đốt quota.
- **#5 Async + polling (làm lại theo docs chính thức Clothsy + FORUM-NOTES.md):** live POST dùng `POST /tryons` → 202 + tryOnId ngay (chậm nhất 55s < cap 60s); client tự poll `GET ?id=` mỗi 3s tối đa 150s; `GET` trả 200 cho cả pending/success/failed; rate limit poll riêng 40/phút/IP. Xóa toàn bộ `/tryons/sync` và logic budget 50s.
- **#6 Header mobile:** nav xuống hàng 2 ở 390px, badge gọn (`● Demo`), không tràn ngang 390/1280.
- **#7 Live robust:** parser phòng thủ nhiều shape + log lỗi server-side; chưa test live thật (chưa có key).
- **#8 Trung thực:** bỏ `Fit confidence %` → `Estimated fit: Good match / Rough estimate`; `Most tried-on this week` → `Featured styles`; bỏ quote bịa.
- **Kiểm chứng:** build + lint PASS (0 lỗi, 0 warning); Playwright 29/29 PASS (0 tràn, 0 console error, SizeFit 9/9, giỏ hàng toán đúng, mock flow đủ); preview: https://hackthefashion-tryon-fxf4vu4j1-nguyenvanhat.vercel.app (GET 200 hết).
- **Còn nợ:** (1) test live thật khi key về; (2) POST try-on trên preview chưa kiểm chứng được từ sandbox (POST tới `vercel.app` bị treo cả ở production cũ — lỗi proxy sandbox, không phải lỗi app; cần mạng thật kiểm tra lại).
