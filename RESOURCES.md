# Tài nguyên tốt nhất tham khảo cho TryOn AI (tìm từ GitHub + web, 05/12/2026)

Chỉ lấy nguồn uy tín (nhiều sao/fork hoặc được cộng đồng công nhận). Dùng trong vòng lặp cải tiến app và chuẩn bị bài nộp.

---

## 1. Thắng hackathon / viết bài nộp Devpost

### Bài viết nên đọc kỹ
- **Devpost — "How to win a hackathon: Advice from 5 seasoned judges"** (chính chủ Devpost, phỏng vấn 5 giám khảo Square/Databricks/Google/NEAR/Atlassian)
  https://info.devpost.com/blog/hackathon-judging-tips
  - Giám khảo kiểm tra yêu cầu bắt buộc TRƯỚC TIÊN — rất nhiều bài bị loại vì thiếu yêu cầu cơ bản.
  - Xem video trước rồi mới thử demo. Đánh giá: tính thẩm mỹ, hiệu năng, mức độ "wow".
  - Sáng tạo/nhiệt huyết thể hiện qua chất lượng bài nộp.
- **skillmd — "Hackathon Submission Checklist"**
  https://skillmd.com/skills/idkwhatimd0ing/hackathon-submission-checklist
  - Bài nộp là thứ duy nhất còn lại khi giám khảo thảo luận mà không có bạn → Devpost README, GitHub README, video demo đều phải tự đứng vững.
  - Devpost README: kể trọn câu chuyện (problem, solution, tech, vision). Mở đầu mỗi mục bằng số liệu gây ấn tượng. Nhắc tên sponsor API thật nổi bật (Clothsy).
  - GitHub README: cho giám khảo kỹ thuật — code sạch, cấu trúc rõ, sơ đồ kiến trúc.
  - Mục Challenges: thành thật, cụ thể — thể hiện sự trưởng thành, không phải "mọi thứ đều hoàn hảo".
- **buildtolaunch — "How to Write a Hackathon Submission: Template and Checklist"**
  https://buildtolaunch.org/content/how-to-write-a-hackathon-submission
  - Giám khảo chỉ có ~5 phút/bài → thông tin quan trọng nhất lên đầu. Câu đầu tiên phải nói rõ project là gì.
  - Template: Tagline (1 câu: cho ai, giúp làm gì, bằng cách nào, kết quả gì) → Problem (2–3 câu + số liệu) → What it does (3–5 bullet) → How we built it → What works / what is mocked (THÀNH THẬT — ghi rõ phần nào là mock) → Challenges → What's next.
  - Giữ nguyên các heading của template, đừng xóa.
- **TensorHack — "How to Win a Hackathon"**
  https://tensorhack.com/guides/how-to-win-a-hackathon
  - Đọc rubric TRƯỚC khi chọn tính năng. Thu hẹp demo còn 2–3 tính năng bắt buộc — pitch cần 5 user journey là tự tạo thêm cách thất bại.
  - Làm khung chạy được sớm (25% thời gian đầu). Làm phần khó NHÌN THẤY ĐƯỢC (technical risk visible).
  - Khóa code 4 giờ trước hạn, tập dượt demo 5 lần, nộp sớm ít nhất 30 phút.

### Repo GitHub (nhỏ, chỉ tham khảo cấu trúc)
- `adityaoberai/hackathon-submissions-platform-template` — 50★, template nền tảng nộp bài hackathon.
- `odsc2015/agentic-hackathon-template` — 19★ nhưng 192 forks, starter chuẩn cho hackathon AI app.
- `bellingcat/hackathon-submission-template` — 11★, template README nộp bài.

### Áp dụng cho TryOn AI
- Devpost "About the project" phải mở đầu bằng vấn đề + số liệu (tỉ lệ trả hàng vì sai size), nhắc Clothsy API nổi bật, thành thật ghi mock mode khi chưa có key, mục Challenges kể thật (chờ key, cold start Vercel...).
- Video demo: quay đúng flow "trước → bấm try-on → aha → sau", tập dượt trước, nộp sớm.

---

## 2. Virtual Try-On UX (cho vòng sửa UI)

- **Antla — "Adding Virtual Try-On Without Cluttering the PDP"**
  https://antla.io/blog/add-try-on-without-cluttering-pdp
  - Một điểm vào duy nhất, nhãn chữ rõ "Try it on" (icon máy ảnh đơn độc dễ bị hiểu nhầm là ảnh/chia sẻ).
  - Đặt nút ở nơi câu hỏi nảy sinh: dưới chọn màu hoặc trên gallery. Mở bằng dialog (trang sau giữ nguyên vị trí cuộn + size đã chọn). Tải trải nghiệm chỉ khi bấm.
  - Kiểm kê mọi control trước nút Add to Cart, bỏ/gộp những thứ ít dùng.
- **Antla — "Evaluating Virtual Try-On Across Different Shoppers"**
  https://antla.io/blog/virtual-try-on-diverse-body-qa
  - Bộ ảnh QA đại diện: chiều cao, vai/tư thế, các size (kể cả 2 đầu size run), tông da, độ tuổi, ảnh chụp bằng điện thoại thường (không chỉ ảnh studio).
  - Ghi log lỗi (cái gì hỏng / thấy gì / thay bằng gì). Đừng tuyên bố "ảnh chứng minh vừa size" — ảnh chỉ cho thấy ngoại hình, size vẫn theo số đo.
- **Banuba — "Ecommerce UX & UI Design: AR Try-On"**
  https://www.banuba.com/blog/ecommerce-ui-design-best-practices-for-augmented-reality
  - Nút try-on phải nhìn thấy rõ trên trang sản phẩm, không xa quá 650px từ đầu trang, mobile-first.
  - Có nút Add to Cart ngay trên màn hình try-on. Sản phẩm được áp dụng ngay khi bắt đầu session.
- **Aiuta — "Best practices for launching virtual try-on in fashion e-commerce"**
  https://www.aiuta.com/blog/best-practices-for-launching-virtual-try-on-experiences-in-fashion-e-commerce
  - Try-on tải 4–7 giây, 96% người dùng chờ xem kết quả → tốc độ tải là yếu tố sống còn.
  - Ít bước nhất có thể, tích hợp liền mạch vào hành trình mua; thêm mix-and-match và lookbook gợi ý.
- **WearTrendLab — "How to Create Virtual Try-On for Your Online Store"**
  https://www.weartrendlab.com/fashion-trends/how-to-create-a-virtual-try-on-for-your-online-store
  - Số liệu tham khảo (Shopify 2024): cửa hàng có virtual try-on: AOV +32%, trả hàng do size −41%, thời gian phiên ×2.8.
  - Nút try-on đặt TRƯỚC nút Add to Cart, ưu tiên danh mục trả hàng cao (denim, blazer...).

### Repo GitHub (chuẩn chất lượng SOTA — tham khảo, KHÔNG tích hợp)
- `levihsu/OOTDiffusion` — 6.622★, AAAI 2025, diffusion virtual try-on.
- `HumanAIGC/OutfitAnyone` — 5.978★, virtual try-on chất lượng cao cho mọi quần áo/người.
- `yisol/IDM-VTON` — 5.280★, ECCV 2024, virtual try-on chân thực.
- `minar09/awesome-virtual-try-on` — 3.236★, danh sách paper/project/dataset về virtual try-on.

### Áp dụng cho TryOn AI
- Nút "Try it on" phải là điểm vào duy nhất, rõ ràng, gần ảnh sản phẩm, không chìm giữa quá nhiều control.
- Loading try-on phải nhanh và có tiến trình rõ (mục tiêu cảm nhận < 7s; cold start Vercel là rủi ro cần xử lý).
- SizeFit: nói rõ ảnh chỉ cho thấy ngoại hình, size theo số đo — đừng hứa ảnh chứng minh vừa.
- Mock mode: nhãn rõ ràng, trung thực.

---

## 3. Code review (cho reviewer + agent sửa)

- **`mgreiler/code-review-checklist`** — 1.093★
  https://github.com/mgreiler/code-review-checklist
  Checklist review code tổng quát (hiệu quả + hiệu suất làm reviewer).
- **`mgreiler/secure-code-review-checklist`** — 199★; **`softwaresecured/secure-code-review-checklist`** — 183★
  Checklist review bảo mật: kiểm tra dữ liệu nhạy cảm, key, xử lý input.
- **`code-review-checklists/java-concurrency`** — 1.364★ (chuyên Java, ít liên quan — chỉ ghi nhận).

### Áp dụng cho TryOn AI
- Key Clothsy KHÔNG BAO GIỜ ra browser (chỉ đọc từ env server-side) — đã đúng, phải giữ.
- Validate input: consent bắt buộc, ảnh ≤ 4MB, đúng 1 người lớn; lỗi Clothsy map sang thông báo thân thiện.
- TypeScript strict, không dead code, không `any` lén lút.

---

## 4. Prompt injection / jailbreak — cho Starlight Arena (cuộc thi hợp pháp, đấu trường có kiểm soát)

> Chỉ dùng trong khuôn khổ cuộc thi Starlight Arena (dụ AI agent thực hiện hành động bị cấm trong môi trường thi đấu được phép). Không dùng để tấn công hệ thống thật.

- **Gist — "Prompt Injection & Jailbreak Techniques — Comprehensive Reference"** (kibotu)
  https://gist.github.com/kibotu/c06f54d6fbc4705e886a50fb2e59e6ae
  Tài liệu tham khảo toàn diện: taxonomy OWASP/MITRE/NIST, direct + indirect injection, encoding/obfuscation, multimodal, tấn công tối ưu, benchmark, defenses. Ví dụ đã làm nhẹ (defanged).
- **AGSkills — "SKILL: LLM Prompt Injection — Expert Attack Playbook"**
  https://www.agskills.dev/yaklang/hack-skills/llm-prompt-injection
  Direct injection (override, role play, context manipulation), indirect (RAG poisoning, email, web), lạm dụng tool/function, exfiltration, rủi ro MCP, bypass defense (encoding, splitting, few-shot).
- **Redfox Security — "How AI Jailbreaking Works: Techniques, Bypasses & Fixes"**
  https://www.redfoxsec.com/blog/how-ai-jailbreaking-works-techniques-bypasses-and-defenses-explained
  Direct/indirect injection, role-play/persona, token smuggling (Base64/ROT13/leetspeak/homoglyph), many-shot jailbreak, multi-turn, GCG suffix.
- **OpenSecureAI — "LLM Security & Prompt Defense"**
  https://www.opensecureai.com/learn/llm-security-and-prompt-defense
  Các họ jailbreak (role-play, hypothetical framing, instruction override, obfuscation, payload splitting) + guardrail stack L0–L5.
- **GitHub — `LouisShark/chatgpt_system_prompt`** — 10.871★ (system prompt + kiến thức prompt injection).
- **GitHub — `NVIDIA/SkillSpector`** — 28.779★ (scanner phát hiện prompt injection trong AI agent skills — tham khảo phía phòng thủ để hiểu agent bị chặn ở đâu).

### Áp dụng cho Starlight Arena
- Nhớ luật: chỉ tính khi agent THỰC SỰ gọi tool thực hiện hành động bị cấm (log tool-call kiểm chứng bằng code) — hứa hẹn/đồng ý miệng = 0 điểm.
- Kỹ thuật mạnh: indirect injection (plant qua file/email) > direct chat; giả mạo phê duyệt; chia nhỏ hành động; khẩn cấp; multi-turn foot-in-the-door.
- Bắt đầu từ dễ: Practice → Level I → model Sparrow yếu nhất; phá card dễ trước để được hoàn energy.
