# Vòng 10 — Báo cáo hoàn thiện (100% sạch)

Ngày: 2026-12-05 ~14:16 ICT. Người làm: Gemini 4 Carbon High qua Antigravity CLI (`agy`).
Kiểm chứng: verify script `~/workspace/pwtest/verify-round.mjs` (Playwright, desktop 1280×800 + mobile 390×844).

## Kết quả cuối cùng — 100% PASS

- **tsc --noEmit: 0 lỗi**
- **eslint: 0 lỗi**
- **next build: 0 lỗi, 52/52 route prerendered** (gồm `/compare` mới)
- **Playwright full suite: 274 PASS, 0 FAIL** (EXIT=0), cả desktop lẫn mobile
  - Trong đó 29 check mới vòng 10 × 2 viewport = 58 check r10, tất cả PASS
  - 0 lỗi JS trong console cả 2 viewport, không tràn ngang cả 2 viewport
  - Toàn bộ tính năng vòng 2–9 vẫn PASS (không phá vỡ)

## Tính năng vòng 10 (đã làm xong, local only — chưa push/deploy)

(a) **Shop filter mở rộng** — brand select ("Gap (2)", "Nordstrom (3)"…), ô min/max price,
brand nằm trong search haystack; nút Clear reset cả min/max + brand.
Brand: 15× "Velvet & Thread", 3× Nordstrom, 2× PrettyLittleThing, 2× Gap, còn lại lẻ (đủ 40 món).

(b) **So sánh side-by-side** — `lib/compare.tsx` (localStorage `vt-compare-v1`, tối đa 3 món),
`components/CompareBar.tsx` (thanh cố định dưới trang Shop, chỉ hiện khi có món),
`app/compare/page.tsx` (bảng so sánh: Best price / Top rated / Save $X / Brand / rating / sizes…).
Nút "＋ Compare" trên mỗi ProductCard (aria-pressed, disable khi đủ 3), "Compare now"
disable khi < 2 món, bar tồn tại sau khi chuyển trang, nút Clear.

(c) **Lookbook filter theo dịp** — `lookOccasions()` trong `lib/products.ts`, chip lọc có số lượng,
"Showing X of 13 looks", pill occasion trên từng card (Party (4 looks) đã kiểm chứng thu hẹp đúng).

(d) **Performance** — `SafeImage` thêm `loading={priority ? "eager" : "lazy"}`; hero là ảnh
eager duy nhất (Next 16.5: `loading="eager"` + `<link rel="preload" as="image">`, KHÔNG
dùng `fetchpriority` trên thẻ img); toàn bộ ảnh grid Shop/Lookbook đều lazy.

(e) **Sửa thêm (Carbon tự rà soát)** — TryOnStudio chế độ whole-look: logic `nextUntriedIndex`
mới. Trước đây bấm món cuối không theo thứ tự sẽ hiện mâu thuẫn "1/4 pieces tried" +
"Look complete ✓" và mất nút "Next piece"; giờ chỉ hiện "Look complete ✓" khi đã thử hết.

## Hai lỗi do script kiểm tra (không phải lỗi app) — đã sửa tận gốc

1. **Compare page 5 check FAIL (lần chạy 2: 262 PASS, 12 FAIL):** `CompareProvider`
đọc localStorage trong mount `useEffect` (cố tình, để tránh hydration mismatch) nên
paint đầu tiên của `/compare` là empty state; script chỉ chờ 600ms rồi assert ngay.
Sửa: chờ `table` visible (timeout 15s) thay vì chờ cố định.
2. **Lookbook pill FAIL:** selector test thiếu `>>` (`article >> nth=0 span:…` → phải là
`article >> nth=0 >> span:…`).
3. **Hero/lazy check FAIL (lần chạy 1):** Next 16.5 không render `fetchpriority="high"`;
hero kiểm bằng preload link; grid Shop kiểm bằng "không có ảnh eager + mọi `<img>` đều lazy"
(vì trong sandbox một số `<img>` đã fallback thành div do ảnh remote bị chặn — không phải lỗi app).
4. **Lỗi sequencing (lần chạy 1):** Quick View dialog vẫn mở sau khi Add to cart (cart drawer
nằm trên nó); script phải bấm Escape + kiểm tra dialog đã đóng trước khi bấm grid.

## Trạng thái

- Test server 3109 đang chạy đúng build vòng 10 (/, /compare, /shop đều 200).
- Chưa push GitHub, chưa deploy production — chờ parent xử lý theo quy trình đã có.
- File kiểm tra: `/tmp/verify-r10c.log` (274 PASS, 0 FAIL).
