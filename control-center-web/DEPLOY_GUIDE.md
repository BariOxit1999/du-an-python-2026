# Hướng dẫn Triển khai Web App — Single Control Center (Google Apps Script)

Tài liệu này hướng dẫn từng bước đưa **Python Journey 2026 — Single Control Center (Core + Gói 1 + Gói 2: 80+ tính năng)** lên **Google Apps Script** để vận hành trực tiếp cho học tập và gửi giảng viên xem.

> **🌐 Web App Live hiện tại:** https://script.google.com/macros/s/AKfycbx4a5uO5HTq-obQIpD3VKYGOzlcZMfo_acUHmCucnLHlKyd6GZiiz4j0KcnLDCL2wyK/exec

---

## 1. Cấu trúc tệp triển khai & kiến trúc đóng gói

| Tệp / Thư mục trong repo | Vai trò | Ghi chú |
|---|---|---|
| [`exports/Code_gs.txt`](exports/Code_gs.txt) | Dán vào **`Code.gs`** trên Apps Script | Tự động đồng bộ 1:1 từ `src/Code.gs` (64 hàm RPC backend, DB Sheets hợp nhất `Python_Journey_App_DB`) |
| [`exports/Index_html.txt`](exports/Index_html.txt) | Dán vào **`Index.html`** trên Apps Script | Tự động gộp từ `src/Index.html` + `src/modules/*` (mỗi `<script>` / `<style>` < 52 KB chống lỗi cắt 64 KB của Apps Script) |
| `src/modules/` | Các mô-đun giao diện Gói 1 & Gói 2 | Tách rõ 8 chặng `1A–1D` và `2A–2D` để dễ bảo trì |
| `build_bundle.py` | Script tự đóng gói & kiểm tra cú pháp | Kiểm tra cú pháp bằng Node.js (`vm.Script`), kiểm tra không lộ `localStorage` trần và khớp 100% hàm RPC |
| `backup/GS_MAIN.txt` & `backup/INDEX_HTML_MAIN.txt` | Dự phòng rollback | Bản gốc nguyên vẹn trước nâng cấp (không chỉnh sửa) |

---

## 2. Bước 1 — Dán mã nguồn lên Google Apps Script

1. Truy cập https://script.google.com/home và mở dự án `Python Journey 2026 - Single Control Center` *(hoặc bấm **Dự án mới / New project**)*.
2. **Cập nhật tệp `Code.gs`:**
   - Mở tệp `Code.gs`, chọn toàn bộ (`Ctrl + A`) và xóa.
   - Copy toàn bộ nội dung từ [`exports/Code_gs.txt`](exports/Code_gs.txt) dán vào `Code.gs`.
   - Nếu bạn muốn cố định thư mục Drive trong code, thay `'DAN_FOLDER_ID_CUA_BAN_VAO_DAY'` bằng Folder ID `python-journey-main` *(hoặc ưu tiên khai báo `ROOT_FOLDER_ID` trong **Script Properties** ở Bước 2 để giữ code sạch)*.
3. **Cập nhật tệp `Index.html`:**
   - Mở tệp `Index.html` *(nếu tạo mới: bấm **`+`** → **HTML** → đặt tên chính xác là **`Index`** với chữ `I` viết hoa)*.
   - Xóa nội dung cũ, copy toàn bộ từ [`exports/Index_html.txt`](exports/Index_html.txt) dán vào `Index.html`.
4. Bấm **Ctrl + S** để lưu cả hai tệp.

---

## 3. Bước 2 — Thiết lập Script Properties (Tất cả khóa bí mật & tùy chọn)

> **Quy tắc bảo mật (Repo Public):** Tuyệt đối **KHÔNG** ghi cứng API key, mật khẩu Admin, Webhook URL hay số tài khoản ngân hàng vào mã nguồn GitHub. Toàn bộ cấu hình nhạy cảm đều đọc qua `PropertiesService.getScriptProperties()`.

Vào biểu tượng bánh răng **Cài đặt dự án (Project Settings)** → cuộn xuống **Thuộc tính tập lệnh (Script Properties)** → bấm **Thêm thuộc tính tập lệnh (Add script property)**:

| Thuộc tính (Property) | Mức độ | Mô tả & Cách lấy |
|---|---|---|
| `GEMINI_API_KEY` | Khuyên dùng | Khóa API miễn phí từ https://aistudio.google.com/apikey để bật **AI Copilot**, **Trắc nghiệm AI**, **Sửa lỗi Traceback**, **Rubric Reviewer**, **Socratic Tutor**, **Vision phân tích ảnh lỗi**, **Sinh Pytest**, **Dịch code** và **Soạn `evidence.md`**. |
| `GEMINI_MODEL` | Tùy chọn | Tên model Gemini mặc định ưu tiên (nếu bỏ trống sẽ dùng `gemini-3.5-flash-lite`, giúp dễ nâng cấp model sau này mà không cần sửa code). |
| `ADMIN_PASSWORD` | Khuyên dùng | Mật khẩu đăng nhập **Admin** (dùng token SHA-256 lưu 6 giờ, chống dò mật khẩu khóa 5 phút nếu sai 5 lần liên tiếp). Mặc định `python2026` nếu chưa đặt. |
| `ADMIN_USERNAME` | Tùy chọn | Tên đăng nhập Admin (mặc định: `admin`). |
| `CONTACT_EMAIL` | Tùy chọn | Email nhận tin nhắn từ tab **Liên hệ Gmail** và **Báo cáo định kỳ Chủ nhật**. Nếu bỏ trống, tự dùng Gmail tài khoản triển khai Apps Script. |
| `ROOT_FOLDER_ID` | Tùy chọn | Folder ID thư mục `python-journey-main` trên Google Drive *(ưu tiên cao hơn hằng số trong `Code.gs`)*. |
| `DISCORD_WEBHOOK_URL` | Tùy chọn | URL Webhook kênh Discord để nhận thông báo tức thì khi có thư liên hệ, góp ý mới, đơn hàng mới hoặc bấm **Test Webhook** (#67). |
| `TELEGRAM_BOT_TOKEN` | Tùy chọn | Token Bot Telegram (tạo qua `@BotFather`) để bắn thông báo tức thì (#67). |
| `TELEGRAM_CHAT_ID` | Tùy chọn | Chat ID / Group ID Telegram nhận thông báo đi kèm `TELEGRAM_BOT_TOKEN` (#67). |
| `VIETQR_BANK` | Tùy chọn | Mã ngân hàng theo chuẩn VietQR (VD: `MB`, `VCB`, `TCB`, `ACB`, `BIDV`, `TPB`...) cho tính năng sinh mã QR thanh toán đơn hàng (#78). |
| `VIETQR_ACCOUNT` | Tùy chọn | Số tài khoản ngân hàng nhận chuyển khoản VietQR (#78). |
| `VIETQR_NAME` | Tùy chọn | Tên chủ tài khoản hiển thị trên ảnh mã VietQR (không dấu, VD: `TRAN NGOC BAO`) (#78). |
| `LEAD_RESOURCE_URL` | Tùy chọn | Đường dẫn bộ tài liệu / Google Drive folder gửi tự động qua Gmail khi người xem đăng ký ở form **Nhận tài liệu (Lead Capture)** (#80). Nếu bỏ trống sẽ gửi link GitHub repo. |
| `PISTON_API_URL` | Tùy chọn | Endpoint thay thế cho Piston API khi chạy C / C++ / Java / C# / SQL (#43). Mặc định: `https://emkc.org/api/v2/piston/execute`. |

Bấm **Lưu thuộc tính tập lệnh (Save script properties)** sau khi nhập xong.

---

## 4. Bước 3 — Triển khai / Cập nhật phiên bản & Các quyền OAuth cần Cho phép

### A. Cập nhật trên link Web App hiện có (giữ nguyên URL cũ)
1. Bấm **Triển khai (Deploy)** → **Quản lý các bản triển khai (Manage deployments)**.
2. Bấm biểu tượng cây bút **Chỉnh sửa (Edit)** ở bản triển khai đang chạy.
3. Tại mục **Phiên bản (Version)**, chọn **Phiên bản mới (New version)**, nhập mô tả (VD: `v3.0 — Package 1 + Package 2 (80 features)`).
4. Đảm bảo:
   - **Thực thi dưới tên (Execute as):** **Tôi (Me)**
   - **Người có quyền truy cập (Who has access):** **Bất kỳ ai (Anyone)**
5. Bấm **Triển khai (Deploy)**.

### B. Danh sách quyền OAuth cần bấm "Cho phép (Allow)" khi nâng cấp lên Gói 2
Do Gói 2 tích hợp đầy đủ hệ sinh thái Google Workspace & Tự động hóa, Google sẽ yêu cầu xác nhận thêm các quyền sau cho chính tài khoản của bạn *(nếu hiện màn hình "Google hasn't verified this app", bấm **Nâng cao (Advanced)** → **Chuyển đến ... (không an toàn)** → **Cho phép (Allow)**)*:

1. **Google Drive (`DriveApp`):** Quét 15 thư mục tuần, đọc/lưu/đổi tên/tạo thư mục/chuyển thùng rác tệp trong Code Studio, tải file từ máy (< 8MB), đóng gói `.zip` tuần và tạo snapshot vào `_backups/`.
2. **Google Sheets (`SpreadsheetApp`):** Xuất báo cáo 2 sheet (`Tong_Hop_15_Tuan`, `Thong_Ke_Giai_Doan`) và tự khởi tạo/đọc/ghi 1 file cơ sở dữ liệu duy nhất tên **`Python_Journey_App_DB`** gồm 12 sheet con: `System_Logs`, `AI_Chats`, `Kanban_Tasks`, `Resource_Hub`, `Page_Views`, `Comments`, `Reactions`, `Blog_Posts`, `Shop_Items`, `Coupons`, `Orders`, `Leads`.
3. **Google Docs (`DocumentApp`):** Sinh phiếu báo cáo tiến độ 15 tuần trang trọng dưới dạng tệp Google Docs (#66).
4. **Google Calendar (`CalendarApp`):** Thêm sự kiện nhắc lịch ôn bài lên lịch mặc định của Admin (#63).
5. **Gmail (`MailApp`):** Gửi thư ở tab **Liên hệ Gmail**, gửi báo cáo định kỳ Chủ nhật (#68) và tự gửi thư kèm link tải tài liệu cho form **Lead Capture** (#80).
6. **Kết nối dịch vụ bên ngoài (`UrlFetchApp`):** Gọi Google AI Studio (Gemini API), Piston API chạy đa ngôn ngữ (#43) và Webhook Discord/Telegram (#67).
7. **Quản lý trình kích hoạt (`ScriptApp`):** Bật/tắt Time-driven Trigger tự động gửi báo cáo tiến độ mỗi Chủ nhật lúc 20:00 (#68).

---

## 5. Tổng quan kiến trúc mô-đun (Gói 1 + Gói 2 = 80 tính năng)

### Gói 1 — 40 tính năng UX, Quản lý học tập, Ôn luyện & Trực quan hóa (`#01–#40`)
- **Chặng 1A (`m1a_ux`):** Cỡ chữ & font Code, Auto Theme theo giờ/OS, chia sẻ mã màu Custom, Zen Mode (`Alt+Z`), bảng phím tắt (`?`), song ngữ `VI/EN`, Onboarding Tour 5 bước, Trung tâm Thông báo, Offline Snapshot Cache, Thanh liên hệ nổi tùy biến.
- **Chặng 1B (`m1b_productivity`):** Đồng hồ Pomodoro + Web Audio, Ghi chú tuần autosave, Ghim yêu thích, Đếm ngược hạn nộp bài, Âm thanh tập trung (White/Pink/Rain + YouTube Lo-fi), Bộ lọc đa tiêu chí & sắp xếp, Goal Tracker, Nhật ký sửa lỗi (xuất `.md`), Mã QR lazy-load (`QRCode.js`), Tự sinh `PROGRESS.md`.
- **Chặng 1C (`m1c1_practice`, `m1c2_devtools`):** Cheat Sheet tương tác, Flashcards SM-2, Kho câu làm sai, Phòng thi bấm giờ, Xuất đề chuẩn Azota (`.txt`), Snippet Manager, Regex Playground, Phím tắt `Ctrl+Enter`/`Ctrl+S` + Căn lề 4 space, Streak & Heatmap 365 ngày, Cây kỹ năng 15 tuần.
- **Chặng 1D (`m1d1_charts_showcase`, `m1d2_viz_readers`):** 3 biểu đồ Chart.js + Radar 5 trụ cột (lazy-load), Xuất PDF A4/A5 (`html2pdf.js`), Trình chiếu Slide, Kế hoạch vs Thực tế, Chế độ Portfolio, Trực quan hóa Thuật toán, Trình đọc Markdown (`Marked.js`) & PDF Drive nhúng, Diff Viewer, Chia đôi Đề bài & Code Studio.

### Gói 2 — 40 tính năng Studio nâng cao, AI Multimodal, Workspace & Cộng đồng (`#41–#80`)
- **Chặng 2A (`m2a_studio_github_sec`):** CodeMirror 5 lazy-load (#41), Mini AutoGrade Pyodide (#42), Chạy C/C++/Java/C#/SQL qua Piston API (#43), Tải trọn bộ bài tập tuần `.zip` bằng JSZip (#44), Bảng hoạt động GitHub Live cache 5 phút (#45), Duyệt & nạp file trực tiếp từ GitHub vào Code Studio (#46), Drive Repo Auditor (#47), Chống dò mật khẩu Admin khóa 5 phút (#48), System Health Panel (#49), Nhật ký hệ thống Audit Log (`System_Logs`, #50).
- **Chặng 2B (`m2b_ai_advanced`):** Sửa lỗi Traceback 1 chạm (#51), Chấm code theo Rubric 5 tiêu chí (#52), Gia sư gợi ý Socratic 3 cấp độ (#53), Tóm tắt tài liệu tuần từ Drive (#54), Tự sinh file test `pytest` + lưu Drive (#55), Quản lý nhiều phiên chat (`AI_Chats`, #56), Hỏi AI bằng ảnh chụp lỗi Vision `Ctrl+V` (#57), Dịch code Python ↔ C++ ↔ JS (#58), Tự soạn phiếu minh chứng `evidence.md` (#59), Nhập & đọc to bằng giọng nói Web Speech (#60).
- **Chặng 2C (`m2c_workspace_auto`):** Bộ chỉnh Model/Temperature/Độ dài AI (#61), Bảng kéo thả Kanban đồng bộ 2 chiều (`Kanban_Tasks`, #62), Tạo lịch ôn bài Google Calendar (#63), Kéo thả Upload file lên Drive < 8MB (#64), Đổi tên / Tạo thư mục / Xóa file Drive cho Admin (#65), Xuất phiếu báo cáo Google Docs (#66), Webhook Discord/Telegram (#67), Trigger gửi báo cáo định kỳ Chủ nhật (#68), Kho liên kết tài liệu (`Resource_Hub`, #69), Sao lưu toàn bộ Snapshot vào `_backups/` trên Drive (#70).
- **Chặng 2D (`m2d1_community_blog`, `m2d2_shop_leads`):** Bộ đếm lượt xem trang & Top tuần (`Page_Views`, #71), Nhập hàng loạt `.xlsx`/`.csv`/`.json` có xem trước bảng (#72), Bình luận theo tuần + Admin duyệt/ẩn/xóa (`Comments`, #73), Thích ♥ & Chấm sao 1–5 (`Reactions`, #74), Góc Blog kỹ thuật Markdown + thời gian đọc + Mục lục TOC tự động (`Blog_Posts`, #75), Danh mục tài nguyên / sản phẩm số (`Shop_Items`, #76), Giỏ hàng + Mã giảm giá (`Coupons`, #77), Đặt hàng & sinh ảnh QR thanh toán VietQR tự động (`Orders`, #78), Tra cứu trạng thái đơn hàng & Admin cập nhật trạng thái (#79), Form đăng ký nhận tài liệu tự gửi Gmail (`Leads`, #80).

---

## 6. Quy trình đóng gói lại khi chỉnh sửa mã nguồn

```powershell
python control-center-web/build_bundle.py
```

Script sẽ tự động gộp toàn bộ `src/` + `src/modules/`, kiểm tra cú pháp từng khối `<script>` bằng Node.js (`0` lỗi mới ghi đè `exports/Code_gs.txt` và `exports/Index_html.txt`), sẵn sàng copy dán lại lên Google Apps Script.
