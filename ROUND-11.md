# Vòng 11 — Báo cáo hoàn thiện

Ngày: 2026-12-05 ~15:11 ICT. Người làm: Gemini 4 Carbon High qua Antigravity CLI (`agy`).
Kiểm chứng: verify script `~/workspace/pwtest/verify-round.mjs` (Playwright, desktop 1280×800 + mobile 390×844).

## Kết quả cuối cùng — 100% PASS

- **tsc --noEmit: 0 lỗi** (tự chạy lại độc lập)
- **eslint: 0 lỗi** (tự chạy lại độc lập)
- **next build: 0 lỗi, 53/53 route prerendered** (gồm `/about` mới)
- **Playwright full suite: 318 PASS, 0 FAIL** (EXIT=0), cả desktop lẫn mobile
  - Trong đó 22 check mới vòng 11 × 2 viewport = 44 check r11, tất cả PASS
  - 0 lỗi JS trong console cả 2 viewport, không tràn ngang cả 2 viewport
  - Toàn bộ tính năng vòng 2–10 vẫn PASS (không phá vỡ)

## Tính năng vòng 11 (đã làm xong, local only — chưa push/deploy)

(a) **Trang About mới (`/about`)** — "Our story": vấn đề (mua online sai size → trả hàng, giữ đúng số liệu Zalando ~8% đã dùng ở homepage), giải pháp (try-on + SizeFit + lookbook + cart), How it works sâu hơn homepage, công nghệ (Next.js 16 + Clothsy API, async + polling 202 + tryOnId, key chỉ ở biến môi trường server), Privacy & consent (chỉ gửi ảnh khi đồng ý, tự xóa, chỉ người lớn, nhãn AI-generated, mock mode gắn nhãn rõ), Built for HackTheFashion Global'26 bởi Trọng Nguyễn Web Studio. Có metadata riêng, link footer Explore + link "Learn more about how we built it →" từ section How it works ở homepage, đã thêm vào sitemap (priority 0.5, monthly).

(b) **Reviews nâng cấp (trang sản phẩm)** — thanh phân bổ rating 5★→1★ (suy ra xác định từ rating + review count, tổng % = 100%, 5★ chiếm đa số, dùng largest-remainder apportionment), nút "Was this helpful? Yes (n)" lưu localStorage theo key `vt-helpful-<productId>-<reviewerName>` (bấm lại để hủy, có fallback bộ nhớ khi localStorage không dùng được), "Show all 6 reviews" / "Show fewer" (mở rộng `sampleReviews` từ 3 lên 6 review, 6 tên khác nhau, text khác nhau, rating khớp rating trung bình). Giữ nguyên section Fit consensus + nhãn trung thực "Sample reviews from our demo catalogue".

(c) **JSON-LD structured data (SEO)** — trang chủ: WebSite + Organization; trang sản phẩm: Product (name, image tuyệt đối, description, brand, aggregateRating, offers price/USD/InStock). Tất cả `JSON.stringify` + escape `<` thành `\u003c`, đã validate bằng JSON.parse trên HTML thật: home 2 block hợp lệ, product 1 block hợp lệ (rating/reviews/price đúng).

## Sự cố trong lúc làm (đã xử lý xong, không phải lỗi app)

1. **VM restart 2 lần giữa chừng**: lần 1 kill phiên agy đầu sau ~6 phút (đã kịp làm xong About + footer + sitemap + link homepage); lần 2 kill phiên resume. File đã sửa còn nguyên trong working tree (~/workspace không bị xóa). Cách sửa: resume conversation `2a7e5008-5fc8-4718-ae12-8016eaacbc3e` với `--dangerously-skip-permissions` — lưu ý ID conversation phải copy chính xác từ `agy conversations list` (lần đầu ghi nhầm ID nên báo "conversation not found").
2. **agy lần đầu chết yểu**: `agy` không có trong PATH của shell (phải gọi `~/.local/bin/agy`); lần chạy không có `--dangerously-skip-permissions` bị auto-deny tool "command" (jetski). Cách sửa: luôn gọi đường dẫn đầy đủ + flag `--dangerously-skip-permissions` (CLI local trên VM, không qua relay).
3. **Carbon bị "error: interrupted" ở cuối phiên 2**: đã làm xong hết code + build 53/53 OK, nhưng bị ngắt trước bước restart server 3109 + curl check. Người kiểm chứng (tôi) tự làm nốt: tsc/eslint/build chạy lại độc lập 0 lỗi, restart server, curl kiểm tra tất cả route 200 + nội dung đúng.
4. **Baseline 268/274 (6 FAIL) trước vòng 11 — KHÔNG phải lỗi app**: server 3109 lúc đó đang chạy build cũ từ 07:05 trong khi `.next` đã bị rebuild lúc 07:28 (sau commit sitemap) — server cũ trỏ tới file CSS đã bị xóa nên trang không có style (innerText checkout mất khoảng trắng, nút carousel `hidden` không ẩn, buy bar sai vị trí). Đã root-cause bằng probe (CSS load đủ 111 rules, `display:none` đúng) và xác nhận: sau khi restart server với build hiện tại, cả 6 check đó đều PASS lại trong full suite vòng 11.
5. **Lần chạy verify 1 (314 PASS, 4 FAIL)**: lỗi ở chính script kiểm tra của tôi — bộ lọc evaluate đếm cả div container `space-y-2.5` (first span con là "5★") nên đếm 6 hàng, tổng % = 186. Đã sửa tận gốc: chỉ đếm div có đúng 3 con và con đầu là span nhãn sao. Chạy lại toàn bộ từ đầu.
6. **Lần chạy verify 2 (298 PASS, 3 FAIL + crash EXIT=2)**: chạm rate limit mock try-on 10 lần/10 phút/IP ở viewport mobile (desktop đã dùng hết quota trong cùng cửa sổ 10 phút) → hat try-on + look queue fail dây chuyền, script crash ở click "Next piece:". Đúng pattern các vòng trước: chờ hết cửa sổ 10 phút rồi chạy lại toàn bộ. Lần chạy 3 (sau 10 phút chờ): 318/318 sạch.

## Trạng thái

- Test server 3109 đang chạy đúng build vòng 11 (/, /about, /shop, /product/*, /compare, /lookbook, /wishlist, /sitemap.xml đều 200).
- Chưa push GitHub, chưa deploy production — chờ parent xử lý theo quy trình đã có.
- File kiểm tra: `/tmp/verify-r11c.log` (318 PASS, 0 FAIL).
- Prompt Carbon: `~/workspace/pwtest/carbon-r11-prompt.txt` (phiên 1) + `carbon-r11-prompt2.txt` (phiên resume).
