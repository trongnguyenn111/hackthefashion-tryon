# Vòng 13 — Báo cáo hoàn thiện (100% sạch)

Ngày: 2026-12-05 ~18:40 ICT. Người làm: Opus 5.5 qua FCC (Free Claude Code, AnyModel) — `agy` Carbon hết xác thực (auth expired, không đăng nhập lại được từ CLI; cần Trọng đăng nhập lại Antigravity khi rảnh), Opus 5.5 qua `agy` vẫn cạn quota tới ~6 ngày nên dùng FCC làm tay code dự phòng theo đúng quy trình.
Kiểm chứng: verify script `~/workspace/pwtest/verify-round.mjs` (Playwright, desktop 1280×800 + mobile 390×844).

## Kết quả cuối cùng — 100% PASS

- **tsc --noEmit: 0 lỗi** (tự chạy lại độc lập)
- **eslint: 0 lỗi** (tự chạy lại độc lập)
- **next build: 0 lỗi, 55/55 route prerendered**
- **Playwright full suite: 389 PASS, 0 FAIL** (EXIT=0), cả desktop lẫn mobile
  - Trong đó 15 check mới vòng 13 (7 desktop + 8 mobile), tất cả PASS
  - 0 lỗi JS trong console cả 2 viewport, không tràn ngang cả 2 viewport
  - Toàn bộ tính năng vòng 2–12 vẫn PASS (không phá vỡ)

## Tính năng vòng 13 (đã làm xong, local only — chưa push/deploy)

Cả 3 thay đổi đều nằm trong `components/TryOnStudio.tsx` (+44/−5 dòng), không đụng route API Clothsy, không đổi dữ liệu/giá/copy.

(a) **SỬA BUG — thử lại cùng người + cùng món không còn kẹt spinner "Building your simulated preview…" mãi mãi:**
Nguyên nhân gốc (đã xác minh): mock POST `/api/tryon` trả `resultUrl` = URL ảnh của người mẫu — chuỗi Y HỆT nhau mỗi lần thử lại cùng người + cùng món. Effect build composite phụ thuộc `[result?.resultUrl, result?.mode]` nên không chạy lại, trong khi `runTryOn()` đã xóa `simulatedUrl` về null → spinner chạy vô hạn.
Sửa tận gốc: thêm counter `resultSeq`, tăng mỗi lần có kết quả mới (cả 3 đường: POST đồng bộ, polling live thành công, nút "Check status" thành công), và đưa vào deps của effect. Thuật toán composite (pixel keying, nhãn) không đổi.

(b) **Mobile — bấm "Try on" xong tự cuộn tới khung kết quả:**
Trên màn hẹp (< 1024px) studio xếp 1 cột: khung kết quả nằm dưới khung nhập liệu, bấm "Try on" xong spinner nằm ngoài màn hình, nhìn như không có gì xảy ra. Sửa: khi `phase` chuyển sang "working" thì `scrollIntoView` khung kết quả — chỉ khi `window.innerWidth < 1024`, tôn trọng `prefers-reduced-motion`, thêm `scroll-mt-20` (header sticky). Desktop 2 cột không cuộn (sẽ khó chịu).

(c) **Chọn size ngay trong khung kết quả try-on:**
Trước đây nút "Add to cart" trong khung kết quả gọi `addItem(garment)` không kèm size → `defaultSizeFor()` âm thầm chọn "M", người mua vừa thấy mình mặc đồ lại không được chọn size đúng lúc muốn mua nhất (trang sản phẩm thì có SizePills). Sửa: thêm bộ chọn size dùng sẵn component `SizePills` (nhỏ), mặc định = size mặc định của món, nút đổi thành `Add to cart — Size M · $119`; chọn size khác thì nhãn đổi theo, `addItem(garment, activeSize)` đưa đúng size vào giỏ. State size reset mỗi khi đổi món (chọn món khác trong lưới, upload món của mình, chuyển món trong look, Start over). Không gắn SizeFit vào đây (cần nhập chiều cao/cân nặng — ngoài phạm vi vòng này); giỏ hàng vẫn có sẵn select đổi size.

## Quy tắc trung thực (Trọng dặn 15:16: "làm cgi thì cũng đừng có bịa")
- Không bịa số liệu/copy mới nào; mọi nhãn đều trích từ dữ liệu thật (tên món, giá, size có sẵn).
- Không đổi hành vi API Clothsy; mock vẫn là mock, nhãn SIMULATED — NOT AI giữ nguyên.

## Sự cố trong lúc làm (đã xử lý xong, không phải lỗi app)

1. **`agy` hết xác thực** ("authentication required") cả khi gọi không model lẫn `--model gemini-4-carbon-high` — credential còn file nhưng session đã hết hạn, CLI không đăng nhập lại được (cần OAuth tương tác). Chuyển sang FCC theo đúng quy trình dự phòng; FCC healthy, Opus 5.5 qua AnyModel làm xong code + tsc/eslint/build 0 lỗi. Lưu ý cho vòng sau: muốn dùng lại `agy` thì Trọng cần mở Antigravity đăng nhập lại; nếu không, cứ dùng FCC.
2. **Rate limit mock try-on 10 lần/10 phút/IP**: tay code đã dùng nhiều lượt thử trong lúc kiểm tra thủ công (~11:17–11:25 UTC); người kiểm chứng đợi cửa sổ 10 phút trôi qua (tới 11:36 UTC) rồi mới chạy full suite — suite dùng 8 lượt (4/viewport: homepage + thử lại + mũ + look), dưới giới hạn. Lần chạy duy nhất sạch ngay, không cần chạy lại.
3. **`pkill -f "next start -p 3109"` giết luôn shell của chính mình** (chuỗi lệnh chứa pattern) — lần sau kill bằng PID trực tiếp.

## Trạng thái

- Test server 3109 đang chạy đúng build vòng 13.
- Chưa push GitHub, chưa deploy production — chờ parent xử lý theo quy trình đã có (cần Trọng bấm duyệt).
- File kiểm tra: `/tmp/verify-r13.log` (389 PASS, 0 FAIL).
- Prompt model: `~/workspace/pwtest/carbon-r13-prompt.txt` (chạy bằng FCC/Opus 5.5 do `agy` hết xác thực).
- Script kiểm tra đã cập nhật: `~/workspace/pwtest/verify-round.mjs` (389 check).
