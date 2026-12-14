# Hướng dẫn Triển khai Web App — Single Control Center (Google Apps Script)

Tài liệu này hướng dẫn từng bước đưa **Python Journey — Single Control Center** lên **Google Apps Script** để có đường dẫn Web App live (`https://script.google.com/macros/s/.../exec`) dùng cho học tập và gửi giảng viên xem trực tiếp.

---

## 1. Cấu trúc tệp triển khai

| Tệp trong repo | Tệp đích trên Apps Script | Ghi chú |
|---|---|---|
| [`exports/Code_gs.txt`](exports/Code_gs.txt) *(đồng bộ 1:1 từ `src/Code.gs`)* | `Code.gs` | Backend: DriveApp, SpreadsheetApp, MailApp, Admin SHA-256, Gemini API |
| [`exports/Index_html.txt`](exports/Index_html.txt) *(đồng bộ 1:1 từ `src/Index.html`)* | `Index.html` | Frontend đơn tệp: 26+ themes, Code Studio, Báo cáo, Admin, Gmail, AI Chat & Quiz |
| `backup/GS_MAIN.txt` & `backup/INDEX_HTML_MAIN.txt` | *(Dự phòng rollback)* | Bản gốc nguyên vẹn trước nâng cấp |

---

## 2. Bước 1 — Tạo dự án & dán mã nguồn trên Google Apps Script

1. Truy cập https://script.google.com/home và bấm **Dự án mới (New project)**.
2. Đặt tên dự án, ví dụ: `Python Journey 2026 - Single Control Center`.
3. **Dán file `Code.gs`:**
   - Mở tệp `Code.gs` mặc định, xóa toàn bộ nội dung cũ.
   - Copy toàn bộ nội dung từ [`exports/Code_gs.txt`](exports/Code_gs.txt) và dán vào `Code.gs`.
   - Tại dòng đầu tiên, thay `'DAN_FOLDER_ID_CUA_BAN_VAO_DAY'` bằng **Folder ID** thư mục `python-journey-main` (hoặc thư mục `weeks`) trên Google Drive của bạn *(phần mã sau `/folders/` trên thanh địa chỉ Drive)*.
   - *(Gợi ý bảo mật: bạn cũng có thể giữ nguyên dòng đó và khai báo `ROOT_FOLDER_ID` trong **Script Properties** ở Bước 2).*
4. **Tạo & dán file `Index.html`:**
   - Ở cột trái mục **Tệp (Files)**, bấm dấu **`+`** → chọn **HTML**.
   - Đặt tên chính xác là **`Index`** *(Apps Script sẽ tự thêm `.html` thành `Index.html` — giữ đúng chữ `I` viết hoa)*.
   - Xóa nội dung mẫu, copy toàn bộ từ [`exports/Index_html.txt`](exports/Index_html.txt) và dán vào `Index.html`.
5. Bấm **Ctrl + S** (hoặc biểu tượng Lưu) để lưu cả hai tệp.

---

## 3. Bước 2 — Thiết lập Script Properties (Khóa bí mật & Mật khẩu)

> **Quan trọng:** Tuyệt đối **KHÔNG** dán API key hay mật khẩu thật vào mã nguồn rồi push lên GitHub Public. Toàn bộ giá trị nhạy cảm được lưu an toàn trong **Script Properties** của Google Apps Script.

1. Ở thanh công cụ bên trái Apps Script, bấm biểu tượng bánh răng **Cài đặt dự án (Project Settings)**.
2. Cuộn xuống mục **Thuộc tính tập lệnh (Script Properties)** → bấm **Thêm thuộc tính tập lệnh (Add script property)** và nhập các khóa sau:

| Thuộc tính (Property) | Bắt buộc? | Mô tả & Cách lấy |
|---|---|---|
| `GEMINI_API_KEY` | Khuyên dùng | Khóa API miễn phí lấy tại https://aistudio.google.com/apikey để bật **Chat AI Studio (Gemini 2.5 Flash)** và **Trắc nghiệm sinh đề AI**. Nếu chưa đặt, app vẫn chạy mượt với chế độ **Nhanh (Offline)** và **Ngân hàng câu hỏi Offline 15 tuần**. |
| `ADMIN_PASSWORD` | Khuyên dùng | Mật khẩu đăng nhập quyền **Admin** (mở khóa *Lưu code lên Drive* và *Xuất báo cáo Google Sheets*). Nếu chưa đặt, mật khẩu mặc định là `python2026`. |
| `ADMIN_USERNAME` | Tùy chọn | Tên đăng nhập Admin (mặc định: `admin`). |
| `CONTACT_EMAIL` | Tùy chọn | Email nhận tin nhắn từ tab **Liên hệ Gmail**. Nếu bỏ trống, hệ thống tự gửi về Gmail của tài khoản triển khai Apps Script. |
| `ROOT_FOLDER_ID` | Tùy chọn | Folder ID trên Google Drive (dùng nếu bạn không sửa trực tiếp dòng `ROOT_FOLDER_ID` trong `Code.gs`). |

3. Bấm **Lưu thuộc tính tập lệnh (Save script properties)**.

---

## 4. Bước 3 — Triển khai Web App (Deploy)

1. Bấm nút **Triển khai (Deploy)** ở góc trên bên phải → chọn **Tùy chọn triển khai mới (New deployment)**.
2. Bấm biểu tượng bánh răng cạnh mục *Chọn loại (Select type)* → chọn **Ứng dụng web (Web app)**.
3. Cấu hình quyền chạy:
   - **Mô tả (Description):** `v2.0 — Full Control Center (Report + Admin + Gmail + Gemini AI + Quiz)`
   - **Thực thi dưới tên (Execute as):** **Tôi (Me)** *(bắt buộc để Web App đọc Drive, gửi Gmail và đọc Script Properties của bạn)*
   - **Người có quyền truy cập (Who has access):** **Bất kỳ ai (Anyone)** *(để giảng viên mở link xem trực tiếp mà không cần cấp quyền Drive thủ công; mọi thao tác ghi Drive / xuất Sheets đã được khóa bằng lớp đăng nhập Admin SHA-256)*.
4. Bấm **Triển khai (Deploy)** → bấm **Ủy quyền truy cập (Authorize access)** → chọn tài khoản Google của bạn.
   - Nếu hiện cảnh báo *"Google hasn't verified this app"*, bấm **Nâng cao (Advanced)** → **Chuyển đến ... (không an toàn) / Go to ... (unsafe)** → **Cho phép (Allow)**.
5. Sao chép **URL ứng dụng web** có dạng:
   ```text
   https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
   ```

---

## 5. Bước 4 — Gắn link Web App live lên đầu `README.md`

Sau khi đã có đường dẫn `https://script.google.com/macros/s/.../exec`, bạn chỉ cần gửi link đó lại cho Antigravity để cập nhật ngay vào đầu tệp [`README.md`](../README.md) trên GitHub. Khi giảng viên mở repository sẽ thấy ngay cả **mã nguồn** lẫn **nút bấm mở trang Web App chạy thực tế**.

---

## 6. Quy trình đóng gói tự động & Gói 1 (40 tính năng mở rộng)

Mã nguồn frontend hiện được tổ chức gọn theo mô-đun trong `control-center-web/src/modules/` và tự động đóng gói thành đúng **2 tệp đơn duy nhất** bằng script `build_bundle.py`:

- **Chặng 1A (`m1a_ux`):** Cỡ chữ & font Code, Auto Theme (theo giờ / OS), chia sẻ mã màu Custom, Zen Mode (`Alt+Z`), bảng phím tắt (`?`), song ngữ `VI/EN`, Onboarding Tour 5 bước, Trung tâm Thông báo, Offline Snapshot Cache, Thanh liên hệ nổi tùy biến.
- **Chặng 1B (`m1b_productivity`):** Pomodoro + chuông Web Audio, Ghi chú tuần tự động lưu, Ghim yêu thích, Đếm ngược hạn nộp bài, Âm thanh tập trung (White/Pink/Rain + YouTube Lo-fi), Bộ lọc đa tiêu chí & sắp xếp, Goal Tracker, Nhật ký sửa lỗi (xuất `.md`), Mã QR lazy-load (`QRCode.js`), Tự sinh `PROGRESS.md`.
- **Chặng 1C (`m1c1_practice`, `m1c2_devtools`):** Cheat Sheet tương tác, Flashcards SM-2, Kho câu làm sai, Phòng thi bấm giờ (trộn câu + trộn A/B/C/D), Xuất đề chuẩn Azota (`.txt`), Snippet Manager, Regex Playground, Phím tắt `Ctrl+Enter`/`Ctrl+S` + Căn lề 4 space, Streak & Heatmap 365 ngày, Cây kỹ năng 15 tuần.
- **Chặng 1D (`m1d1_charts_showcase`, `m1d2_viz_readers`):** 3 biểu đồ Chart.js + Radar 5 trụ cột kỹ năng (lazy-load), Xuất PDF A4/A5 (`html2pdf.js` lazy-load + `@media print`), Chế độ Trình chiếu Slide, Bảng Kế hoạch vs Thực tế, Chế độ Portfolio, Trực quan hóa Thuật toán (Bubble/Selection/Quick/Stack/Queue), Trình đọc Markdown (`Marked.js` lazy-load) & PDF Drive nhúng, Diff Viewer, Chia đôi Đề bài & Code Studio.

### Cập nhật phiên bản sau này

Mỗi khi chỉnh sửa `src/Code.gs`, `src/Index.html` hoặc bất kỳ tệp nào trong `src/modules/`:
1. Chạy lệnh sau để tự động gộp và kiểm tra cú pháp JS bằng Node.js (đảm bảo mọi khối `<script>` < 52 KB, 0 lỗi syntax):
   ```powershell
   python control-center-web/build_bundle.py
   ```
2. Copy nội dung mới từ [`exports/Code_gs.txt`](exports/Code_gs.txt) và [`exports/Index_html.txt`](exports/Index_html.txt) dán đè lên Apps Script → **Ctrl + S**.
3. Bấm **Triển khai (Deploy)** → **Quản lý các bản triển khai (Manage deployments)** → bấm biểu tượng bút **Chỉnh sửa (Edit)** → chọn **Phiên bản mới (New version)** → bấm **Triển khai (Deploy)** *(giữ nguyên link Web App cũ, không cần gửi lại link mới cho giảng viên)*.
