# Dự án Python Journey 2026 — Trần Ngọc Bảo

> **Kho học tập & thực hành Python 3.12+ theo lộ trình 15 tuần (học qua làm, kiểm chứng bằng `pytest` / AutoGrade), tích hợp nền tảng Web App điều hành trực quan 80+ tính năng trên Google Apps Script.**

[![Live Web App](https://img.shields.io/badge/🌐%20Mở%20Web%20App%20Live-Google%20Apps%20Script-16a34a?style=for-the-badge)](https://script.google.com/macros/s/AKfycbx4a5uO5HTq-obQIpD3VKYGOzlcZMfo_acUHmCucnLHlKyd6GZiiz4j0KcnLDCL2wyK/exec)
[![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Progress](https://img.shields.io/badge/Tiến%20độ-14%2F15%20tuần%20(93%25)-2563eb?style=for-the-badge)](#3-bảng-tiến-độ-15-tuần)
[![Repository](https://img.shields.io/badge/GitHub-Public%20Portfolio-1e293b?style=for-the-badge)](https://github.com/BariOxit1999/du-an-python-2026)

> **🚀 Trải nghiệm trực tiếp Web App (Single Control Center):**
> **https://script.google.com/macros/s/AKfycbx4a5uO5HTq-obQIpD3VKYGOzlcZMfo_acUHmCucnLHlKyd6GZiiz4j0KcnLDCL2wyK/exec**
> *(Giảng viên và người xem có thể mở trực tiếp không cần cài đặt; mọi thao tác quản trị ghi Drive / Sheets / Docs / Calendar được bảo vệ bằng lớp đăng nhập Admin SHA-256).*

---

## 1. Giới thiệu dự án

Repository này lưu trữ toàn bộ hành trình học tập & xây dựng phần mềm Python năm 2026 của **Trần Ngọc Bảo**, gồm hai hợp phần bổ trợ nhau:

1. **Lộ trình thực hành `python-journey-main/` (15 tuần):** Đi theo chu trình `Learn → Build → Test → Debug → Improve → Commit → Prove`, bao phủ từ nền tảng biến, điều kiện, chuỗi/regex đến cấu trúc dữ liệu, xử lý tệp (TXT/CSV/JSON), kiểm thử tự động `pytest`, CLI/HTTP và lập trình hướng đối tượng (OOP).
2. **Single Control Center Web App (`control-center-web/`):** Nền tảng điều hành học tập **80+ tính năng** chạy trên **Google Apps Script + Google Drive + Google Sheets (`Python_Journey_App_DB`)**, kiến trúc mô-đun đóng gói tự động thành 2 tệp đơn duy nhất, tích hợp Code Studio (Pyodide + CodeMirror 5 + Piston đa ngôn ngữ), Trợ giảng AI Gemini Multimodal, Google Workspace Automation, Blog kỹ thuật, Cộng đồng & Mini-Shop VietQR.

---

## 2. Sơ đồ cây thư mục

```text
du-an-python-2026/
├── README.md                          # Trang tổng quan dự án & link Web App live
├── .gitignore                         # Loại trừ tệp tạm, .venv, .env, cache
├── control-center-web/                # Web App Google Apps Script — Single Control Center
│   ├── build_bundle.py                # Script gộp mô-đun + kiểm tra cú pháp Node.js (< 52KB/block)
│   ├── src/
│   │   ├── Code.gs                    # Backend Apps Script (64 RPC · Drive/Sheets/Docs/Calendar/Mail/AI)
│   │   ├── Index.html                 # Khung frontend gốc + hệ thống hook window.PYJ
│   │   └── modules/                   # 10 mô-đun JS + 8 mô-đun CSS (Gói 1: 1A–1D · Gói 2: 2A–2D)
│   ├── exports/
│   │   ├── Code_gs.txt                # Bản đóng gói hoàn chỉnh sẵn sàng dán vào Code.gs
│   │   └── Index_html.txt             # Bản đóng gói hoàn chỉnh sẵn sàng dán vào Index.html
│   ├── backup/
│   │   ├── GS_MAIN.txt                # Bản gốc dự phòng (rollback, nguyên vẹn)
│   │   └── INDEX_HTML_MAIN.txt        # Bản gốc dự phòng (rollback, nguyên vẹn)
│   └── DEPLOY_GUIDE.md                # Hướng dẫn dán code, Script Properties & quyền OAuth
├── python-journey-main/               # Kho học liệu, bài tập, kiểm thử & dự án 15 tuần
│   ├── weeks/                         # week-01-hello-python/ → week-15-capstone-project/
│   ├── assessment/                    # Công cụ tự kiểm AutoGrade (AG-01 + AG-02)
│   ├── projects/                      # Dự án xoắn ốc VuaCóc Bot Journey
│   ├── review/                        # Bộ ôn tập tổng hợp Week 01–11
│   ├── docs/, cheatsheets/, tests/    # Tài liệu hướng dẫn, tóm tắt nhanh & kiểm thử hệ thống
│   └── README.md, SYLLABUS.md, PROGRESS.md, FINAL_PROJECT.md
└── TÀI NGUYÊN ĐẦU TIÊN/               # Lưu trữ tài nguyên khởi tạo ban đầu
```

---

## 3. Bảng tiến độ 15 tuần

**Tổng quan hiện tại:** **14 / 15 tuần hoàn thành (93%)** — sẵn sàng triển khai **Đồ án Capstone (Tuần 15)**.

| Tuần | Giai đoạn | Chủ đề chính | Quy trình / Flow | Trạng thái | Ghi chú kiểm chứng |
|:---:|---|---|---|:---:|---|
| **01** | GĐ 1 · Nền tảng | Hello Python & Môi trường | Exercises → ASCII Card → AutoGrade 5/5 PASS | ✅ Hoàn thành | AutoGrade 5/5 · Reference checks & Pytest PASS |
| **02** | GĐ 1 · Nền tảng | Variables · Types · I/O | Exercises → Practice → Pytest PASS | ✅ Hoàn thành | Core 10/10 · Practice 3/3 · Bộ test data-driven |
| **03** | GĐ 1 · Nền tảng | Conditionals · Boolean · Guard | Exercises → Practice → Pytest 37/37 PASS | ✅ Hoàn thành | Core 33/33 · Practice 3/3 · Decision Ticket |
| **04** | GĐ 1 · Nền tảng | Strings · Text · Regex Mini-lab | Exercises → Practice → Pytest 16/16 PASS | ✅ Hoàn thành | Core 12/12 · Practice 3/3 · Text Analyzer |
| **05** | GĐ 2 · Cấu trúc dữ liệu | Lists & Tuples | CRUD → Slice/Alias → Unpacking PASS | ✅ Hoàn thành | Practice 3/3 PASS · Solution checks PASS |
| **06** | GĐ 2 · Cấu trúc dữ liệu | Loops (`for` · `while`) | Range/Zip → Countdown → Comprehension PASS | ✅ Hoàn thành | Practice 3/3 PASS · Solution checks PASS |
| **07** | GĐ 2 · Cấu trúc dữ liệu | Functions & Decomposition | Return → Params → Scope → Toolkit PASS | ✅ Hoàn thành | Practice 4/4 PASS · Personal Utility Toolkit |
| **08** | GĐ 2 · Cấu trúc dữ liệu | Dictionaries & Sets | Freq → Nested → Set Ops → Decision PASS | ✅ Hoàn thành | Practice 4/4 PASS · Decision Dashboard |
| **09** | GĐ 2 · Cấu trúc dữ liệu | Midterm Project (2 Tracks) | Student Manager + VuaCóc Bot V1 → PASS | ✅ Hoàn thành | Reference & Catalog (20 nguồn cốt lõi + phụ lục 13 đề tài Commerce & Marketing / 10 tiêu chí) PASS |
| **10** | GĐ 3 · Dữ liệu & Hệ thống | Files I/O (TXT · CSV · JSON) | Pathlib → DictWriter → Replay Schema PASS | ✅ Hoàn thành | Practice 3/3 PASS · Solution checks PASS |
| **11** | GĐ 3 · Dữ liệu & Hệ thống | Exceptions & Debugging | Try/Except → Else/Finally → Arena Pytest PASS | ✅ Hoàn thành | Practice 4/4 PASS · Local Arena & Replay Pytest PASS |
| **12** | GĐ 3 · Dữ liệu & Hệ thống | Testing with Pytest | Starter 4/4 Mutants → Multi-file 6/6 Faults PASS | ✅ Hoàn thành | Student self-check PASS · Reference tests PASS |
| **13** | GĐ 4 · Kiến trúc & OOP | Modules · CLI · Offline HTTP | Core → Adapter → CLI → Ticket Desk PASS | ✅ Hoàn thành | Guided labs 4/4 PASS · Ticket Desk offline PASS |
| **14** | GĐ 4 · Kiến trúc & OOP | OOP Essentials & Composition | Classes → Composition → Inheritance → Bot Pytest PASS | ✅ Hoàn thành | Student checks PASS · Reference & `test_bot.py` PASS |
| **15** | GĐ 4 · Kiến trúc & OOP | Capstone Project | Tổng hợp → Kiểm thử → Bàn giao | 🔜 Kế tiếp | Giai đoạn dự án cuối khóa (`FINAL_PROJECT.md`) |

---

## 4. Năng lực nổi bật của Single Control Center Web App (80+ tính năng)

### Nền tảng cốt lõi & Gói 1 (`#01–#40`)
- **Giao diện & UX hiện đại:** Bố cục 3 cột full-width, **26+ bộ Theme** (8 Sáng/Pastel + 18 Tối + Custom Theme chia sẻ mã màu), Auto Theme theo giờ/OS, Zen Mode (`Alt+Z`), Song ngữ `VI/EN`, Command Palette (`Ctrl+K`), bảng phím tắt (`?`), Onboarding Tour 5 bước, Trung tâm Thông báo, Offline Snapshot Cache mở trang tức thì.
- **Quản lý học tập cá nhân:** Đồng hồ Pomodoro + Web Audio, Ghi chú theo tuần autosave, Ghim yêu thích, Đếm ngược hạn nộp bài, Âm thanh tập trung (White/Pink/Rain + YouTube Lo-fi), Bộ lọc đa tiêu chí, Goal Tracker, Nhật ký sửa lỗi (Bug Journal), Tạo mã QR (`QRCode.js` lazy-load), Tự sinh `PROGRESS.md`.
- **Ôn luyện & Công cụ lập trình:** Cheat Sheet tương tác, Flashcards SM-2, Kho câu làm sai, Phòng thi bấm giờ (trộn đề & đáp án), Xuất đề chuẩn Azota (`.txt`), Snippet Manager, Regex Playground trực quan, Streak & Heatmap 365 ngày, Cây kỹ năng 15 tuần.
- **Phòng Lab 13 đề tài Commerce & Marketing (W09–W15):** Tích hợp phụ lục 13 nguồn mở (`C01–C06` Thương mại & `M01–M07` Marketing) kèm code mẫu Python 3.12+ chạy ngay trên Code Studio, gợi ý sinh test `pytest` bằng Gia sư AI, Sandbox offline kiểm chứng công thức Marketing (`Conversion Rate`, `CTR`, `CPA`, `A/B test`) và luồng Giỏ hàng VND nguyên / State Machine đơn hàng cùng lộ trình nâng cấp W09→W15 & checklist 5 quy tắc đạo đức.
- **Biểu đồ & Trưng bày chuyên nghiệp:** 3 biểu đồ Chart.js + Radar 5 trụ cột (lazy-load), Xuất báo cáo Google Sheets / Excel `.xlsx` / CSV UTF-8 BOM / PDF A4-A5 (`html2pdf.js`), Chế độ Trình chiếu Slide, Kế hoạch vs Thực tế, Chế độ Hồ sơ năng lực (Portfolio), Trực quan hóa Thuật toán, Trình đọc Markdown (`Marked.js`) & PDF Drive, Diff Viewer và Chia đôi Đề bài – Code Studio.

### Nâng cấp chuyên sâu — Gói 2 (`#41–#80`)
- **Code Studio Pro, GitHub Live & Bảo mật Admin (`2A`):** Trình soạn thảo **CodeMirror 5** (lazy-load), **Mini AutoGrade** chạy test case Pyodide trên trình duyệt, chạy đa ngôn ngữ **C / C++ / Java / C# / SQL** qua Piston API, tải trọn bộ bài tập tuần dạng **`.zip`** (JSZip), bảng **GitHub Activity** & đọc file thẳng từ repo vào Studio, **Drive Repo Auditor**, chống dò mật khẩu Admin (khóa 5 phút sau 5 lần sai), **System Health Panel** và **Audit Log** (`System_Logs`).
- **AI Studio Gemini Multimodal (`2B`):** Hỗ trợ `gemini-3.5-flash-lite` (tự fallback model), sửa lỗi Traceback 1 chạm, chấm code theo **Rubric 5 tiêu chí**, gia sư **Socratic 3 cấp độ**, tóm tắt `README.md`/`notes.md` từng tuần, tự sinh file test **`pytest`**, quản lý nhiều phiên chat (`AI_Chats`), hỏi AI bằng **ảnh chụp màn hình lỗi (`Ctrl+V` Vision)**, dịch code Python ↔ C++ ↔ JS, tự soạn **`evidence.md`** và nhập/đọc giọng nói (Web Speech API).
- **Google Workspace & Tự động hóa (`2C`):** Tùy chỉnh Model / Temperature / Độ dài AI, bảng kéo thả **Kanban** đồng bộ 2 chiều (`Kanban_Tasks`), tạo lịch ôn bài **Google Calendar**, kéo thả **Upload file lên Drive** (< 8MB), Admin đổi tên / tạo thư mục / xóa file Drive, xuất báo cáo **Google Docs**, thông báo tức thì **Discord / Telegram Webhook**, Trigger báo cáo định kỳ **Chủ nhật qua Gmail**, Kho tài liệu (`Resource_Hub`) và sao lưu Snapshot tự động vào `_backups/`.
- **Cộng đồng, Blog CMS & Mini-Shop VietQR (`2D`):** Bộ đếm lượt xem & xếp hạng tuần (`Page_Views`), **Bulk Import** `.xlsx`/`.csv`/`.json` có xem trước bảng, Bình luận theo tuần + Admin duyệt/ẩn/xóa (`Comments`), Thích ♥ & Chấm sao 1–5 (`Reactions`), **Góc Blog kỹ thuật** Markdown tự tính thời gian đọc & Mục lục TOC (`Blog_Posts`), Danh mục tài nguyên số (`Shop_Items`), Giỏ hàng + Mã giảm giá (`Coupons`), Đặt hàng & sinh ảnh **VietQR tự động** (`Orders`), Tra cứu trạng thái đơn hàng và Form đăng ký nhận tài liệu tự gửi Gmail (`Leads`).

---

## 5. Hướng dẫn chạy kiểm thử (`pytest` & AutoGrade)

Yêu cầu **Python >= 3.12** và `pytest`.

```powershell
cd python-journey-main
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"

# Chạy toàn bộ bộ kiểm thử pytest
python -m pytest -v

# Hoặc chạy kiểm thử riêng từng tuần
python -m pytest weeks/week-04-strings-text -v
python -m pytest weeks/week-14-oop-essentials -v

# Chạy AutoGrade (tuần 01–14)
python -m assessment grade --week 01 --acknowledge-local-code
python -m assessment selfcheck --week 12 --acknowledge-local-code
```

---

## 6. Triển khai & Bảo mật

- Toàn bộ hướng dẫn dán mã nguồn, danh sách **13 Script Properties tùy chọn**, danh sách **7 nhóm quyền OAuth** và quy trình đóng gói `build_bundle.py` nằm tại [`control-center-web/DEPLOY_GUIDE.md`](control-center-web/DEPLOY_GUIDE.md).
- Vì repository ở chế độ **Public**, toàn bộ khóa API (`GEMINI_API_KEY`), mật khẩu Admin (`ADMIN_PASSWORD`), Webhook Discord/Telegram và thông tin tài khoản VietQR đều tách hoàn toàn khỏi mã nguồn và chỉ đọc tại runtime qua `PropertiesService.getScriptProperties()`.
- Toàn bộ thư viện CDN nặng (`Pyodide`, `CodeMirror 5`, `JSZip`, `SheetJS`, `Chart.js`, `Marked.js`, `html2pdf.js`, `QRCode.js`) đều được **lazy-load** để trang khởi chạy nhanh và mượt trên mọi thiết bị.
