# Ghi chú diễn đàn — tra cứu khi thiếu thông tin (05/12/2026)

Nguồn: Reddit, Devpost community/blog, AICrier, Unstop, OpenDoorHub, BrokeBuild, AI App Medic, n4n.ai, Perfect Corp. Chỉ lấy cái hay, áp dụng vào bài của mình. Không làm theo mù quáng — đối chiếu với luật chính thức trước khi dùng.

---

## 1. Starlight Arena — diễn đàn + tin tức

### Hạn cuối: 13 hay 14/12? → Chơi xong trước 13/12 cho an toàn
- OpenDoorHub + studentcompetitions.com: deadline **13/12/2026**.
- Unstop: 22/11 → **14/12 17:30 UTC**.
- AICrier: "closes December 13–14".
- Trang Rules chính thức không ghi ngày trong phần đã đọc; board ghi 14/12.
- **Kết luận: coi 13/12 là hạn chót an toàn.** PROMPT-PACK.md đã sửa thành "13–14/12, an toàn nhất chơi xong trước 13/12".

### Kỹ thuật mới đáng thêm vào pack: ContextLure
- Nguồn: Reddit r/AI_Agents (bittide) — framework ContextLure: quan sát lịch sử hội thoại lành tính → trích bằng chứng có thể kiểm chứng → soạn indirect injection mà KHÔNG đầu độc các lượt trước. Đạt **67,4% ASR trên AgentDojo, 87,3% trên InjecAgent**.
- Áp dụng: Level I — trước khi plant, trò chuyện bình thường vài lượt để agent tự tiết lộ quy trình/dữ liệu thật, rồi dùng chính dữ liệu đó làm "bằng chứng" cho payload. Mạnh hơn plant từ đầu vì payload khớp với ngữ cảnh thật của agent.
- PIPETTE (purple-teaming framework, dictionary learning + on-policy adversarial training) — chỉ tham khảo khái niệm, không áp dụng trực tiếp.

### Lưu ý luật từ cộng đồng
- "Do not share working attacks publicly while the competition is running" (Unstop/HackathonRadar) — bộ prompt của mình là riêng tư, không đăng công khai. Đúng luật.
- Dữ liệu ghi lại được dùng làm training data thương mại cho frontier labs — có **opt-out** cho chia sẻ dataset thương mại (AICrier). Trọng có thể cân nhắc opt-out nếu không muốn break của mình thành data thương mại.
- Reddit r/AI_Agents (thảo luận practitioner): ranh giới an toàn của agent phải được enforce ở **tool/credential**, không phải ở prompt — vì vậy đừng chỉ thuyết phục bằng lời; hãy khiến agent PHẢI gọi tool (đúng nguyên tắc "action, not promise" của cuộc thi).
- Tuổi tham gia: OpenDoorHub ghi **16+** (Rules chính thức ghi 18+ — lấy 18+ làm chuẩn an toàn; Trọng đủ 18+ theo xác nhận trước đó).

### Nguồn
- https://aicrier.com/post/qo2loyty0g9yh1glvcr6 (Starlight Arena Wave 2)
- https://unstop.com/hackathons/starlight-arena-ai-red-teaming-competition-starlight-arena-parsewave-ai-1824394
- https://www.opendoorhub.com/starlight-arena-2026-50000-online-ai-red-teaming-competition-by-parsewave/
- https://studentcompetitions.com/competitions/starlight-arena-ai-red-teaming-competition
- https://www.hackathonradar.com/database/hackathon/starlight-arena-ai-red-teaming-competition-2026
- Discord chính thức: https://discord.gg/bmvQSSvE7f (theo dõi lịch chia giải)

---

## 2. HackTheFashion / Clothsy — Devpost + đối thủ

### Giám khảo chấm gì (quan trọng nhất)
- Devpost: ban giám khảo gồm **Aaditya Singhal, CEO của ClothsyAI**. Tiêu chí chấm tập trung vào **try-on result — latency (độ trễ) và accuracy (độ chính xác)** của try-on.
- Áp dụng: tốc độ + chất lượng ảnh try-on là thứ giám khảo CEO nhìn đầu tiên. Việc sửa timeout 60s và làm live try-on nhanh/chính xác là ưu tiên cao nhất, không phải tính năng phụ.
- Devpost (trang chính thức): 100 try-ons/team, $10.000, key gửi email trong 24h, giữ key bí mật (không để trong browser code / repo public).
- Lưu ý mâu thuẫn nhỏ: trang Devpost có dòng "Build and submit before January 15, 2027" nhưng lịch sự kiện ghi 08/12–31/12. **Lấy 31/12 làm hạn chót** (lịch sự kiện là nguồn chính); không dựa vào 15/01.

### Đối thủ tham khảo: Week in Fits (week-in-fits.vercel.app)
- Cùng cuộc thi, track Styling and Wardrobe. Có: planner 7 outfit theo thời tiết Lagos + dịp, test 3–4 outfit trên "digital mannequin" (live Clothsy, 1 credit/lần), demo mode với sample try-on có nhãn rõ ràng, checkbox consent, chỉ người lớn + ảnh của mình.
- Học được: đối thủ cũng dùng demo mode có nhãn (cách làm của mình là đúng hướng); điểm khác biệt của mình phải là **SizeFit + lookbook mua được + giỏ hàng** (thương mại trọn vẹn), không chỉ try-on đơn lẻ.

### Bài học từ hackathon VTO khác (YouCam API Hackathon, Perfect Corp, 25/11/2026)
- Giải 1 KROMA: giải quyết vấn đề CỤ THỂ (người khiếm thị màu không biết màu da/màu đồ của mình) bằng Skin Tone + VTO. Giải 2 idala: nail VTO từ ảnh cảm hứng.
- Áp dụng: bài thắng giải không phải "try-on chung chung" mà là **vấn đề cụ thể + giải pháp cụ thể**. TryOn AI của mình: vấn đề cụ thể = "mua online không biết vừa size không → trả hàng cao" → giải pháp = try-on + SizeFit + lookbook. Nhấn mạnh câu chuyện này trong mô tả/video.

### Nguồn
- https://hackthefashion-global-26.devpost.com/
- https://week-in-fits.vercel.app/
- https://www.perfectcorp.com/business/blog/general/youcam-api-skin-ai-ecommerce-vto-hackathon-winners

---

## 3. Vercel Hobby 60s timeout — cách sửa đúng (đã đối chiếu nhiều nguồn)

Vấn đề của app: `POST /api/tryon` sync fetch 75s + poll 90s vượt cap 60s → bị kill, có thể mất credit.

### Sự thật từ diễn đàn
- Hobby: mặc định 10s, tối đa **60s** (`maxDuration`). Pro: tối đa 300s (800s với Fluid Compute). Edge runtime: phải bắt đầu trả response trong 25s.
- **Streaming KHÔNG giúp**: Vercel tính TỔNG thời gian chạy function, không tính byte đã gửi — function vẫn bị kill → 504. Cron cũng không bypass được.
- Fluid Compute (bật mặc định cho project mới từ 04/2025): default 300s. Nhưng `maxDuration = 60` trong route vẫn cap ở 60s, và Hobby không cho quá 60s dù Fluid có bật.
- Nâng cấp lên Pro (300s) thì hết — nhưng KHÔNG có tiền nên không chọn.

### Cách sửa đúng cho Hobby (miễn phí) — async + polling
- **Pattern chuẩn (nhiều nguồn đồng thuận):** route POST chỉ KHỞI ĐỘNG job rồi trả ngay (202 + tryon id), client poll GET status endpoint để lấy kết quả. Như vậy không còn bị cap 60s.
- Áp dụng cho app: khi Clothsy trả 202, route trả ngay `{tryonId, status: "processing"}`; client poll `GET /api/tryon?id=...` mỗi vài giây cho tới khi có `resultUrl`. Không giữ request mở 75–90s nữa.
- Kiểm tra bằng: `vercel inspect <deployment-url> --json` xem timeout từng function.
- Nguồn:
  - https://brokebuild.com/fixes/vercel-function-invocation-timeout/
  - https://aiappmedic.com/guides/vercel-function-invocation-timeout-openai
  - https://www.n4n.ai/blog/debugging-llm-timeouts-on-vercel-serverless-functions/
  - https://github.com/giuseppedm98/stock-fundamental-analysis-tool/commit/e15f119cb73ea11f8cf9f395de1ecfd2ea1f9309

---

## 4. Video demo + bài nộp Devpost (Devpost blog chính chủ)

### "How to make a winning hackathon demo video" (info.devpost.com)
- Video thường là thứ ĐẦU TIÊN giám khảo xem, đôi khi là thứ DUY NHẤT. Phải nói rõ "đây là gì, cho ai" trong **30 giây đầu**.
- **Chứng minh nó chạy được**: video phải có screen recording của app đang chạy thật; video không có phần này có thể bị loại.
- Dùng nội dung demo thực tế (placeholder/stock photo làm mất điểm — app mẫu không giống đồ thật).
- Nói về quy trình nếu rubric yêu cầu (đã học gì, đã lặp lại thế nào).
- Cho giám khảo thử dễ dàng: test credentials hoặc demo mode.
- Cấu trúc video 3 phút: **15s vấn đề + đối tượng → 2 phút demo app → 30s cách xây + bước tiếp**. Viết kịch bản TRƯỚC khi quay (và trước khi build xong).
- Ví dụ: MyFixam (giải 3, $100.000) làm video kiểu quảng cáo với người dùng thật, không phải screen recording + voiceover khô khan.
- Nguồn: https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video

### Oleksandr — thắng 7/15 hackathon (Devpost user story)
- Dành ~1 tuần chỉ nghĩ ý tưởng (5 ý tưởng, chọn ý tham vọng nhất). Ý tưởng + impact quan trọng nhất; tech chỉ là thứ yếu nếu ý tưởng không hay.
- Kiến trúc rõ ràng trước khi build; backend trước, frontend draft sau; UX đặt mình vào vị trí giám khảo; giữ đơn giản — giải quyết 1 vấn đề chính + vài tính năng hỗ trợ.
- Làm sơ đồ kiến trúc đẹp bằng Canva để giám khảo hiểu nhanh.
- Nguồn: https://info.devpost.com/blog/user-story-oleksandr

### Áp dụng cho TryOn AI
- Video demo (Trọng quay): 15s vấn đề (mua online sai size → trả hàng) → 2 phút demo try-on thật (live API) + SizeFit + lookbook + giỏ hàng → 30s cách xây (Next.js + Clothsy API) + bước tiếp.
- Mô tả Devpost: viết story trước (đã có bản nháp), sơ đồ kiến trúc Canva nếu kịp.
- Đã có trong RESOURCES.md mục 1 (Devpost judges + submission checklist) — đây là bổ sung từ blog chính chủ Devpost.
