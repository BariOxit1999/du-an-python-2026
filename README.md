# Dự án Python Journey 2026 — Trần Ngọc Bảo

> **Kho học tập & thực hành Python 3.12+ theo lộ trình 15 tuần (học qua làm, kiểm chứng bằng `pytest` / AutoGrade), tích hợp Web App điều hành trực quan trên Google Apps Script.**

[![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Progress](https://img.shields.io/badge/Tiến%20độ-14%2F15%20tuần%20(93%25)-16a34a?style=flat-square)](#bảng-tiến-độ-15-tuần)
[![Web App](https://img.shields.io/badge/Control%20Center-Google%20Apps%20Script-6c47ff?style=flat-square)](control-center-web/DEPLOY_GUIDE.md)
[![Repository](https://img.shields.io/badge/GitHub-Public%20Portfolio-1e293b?style=flat-square)](https://github.com/BariOxit1999/du-an-python-2026)

> **🌐 Link Web App Live (Single Control Center):** *(Chờ chèn đường dẫn `https://script.google.com/macros/s/.../exec` sau khi triển khai theo [`control-center-web/DEPLOY_GUIDE.md`](control-center-web/DEPLOY_GUIDE.md))*

---

## 1. Giới thiệu dự án

Repository này lưu trữ toàn bộ quá trình học tập lập trình Python năm 2026 của **Trần Ngọc Bảo**, bao gồm hai hợp phần bổ trợ nhau:

1. **Lộ trình thực hành `python-journey-main/` (15 tuần):** Đi theo chu trình `Learn → Build → Test → Debug → Improve → Commit → Prove`, từ nền tảng biến/điều kiện/chuỗi/regex đến cấu trúc dữ liệu, xử lý tệp (TXT/CSV/JSON), kiểm thử tự động `pytest`, CLI/HTTP và lập trình hướng đối tượng (OOP).
2. **Single Control Center Web App (`control-center-web/`):** Giao diện điều hành học tập đơn tệp chạy trên **Google Apps Script + Google Drive**, giúp sinh viên và giảng viên theo dõi tiến độ 15 tuần, chạy thử Python 3 ngay trên trình duyệt, xuất báo cáo Excel/Sheets/CSV, ôn tập trắc nghiệm bằng AI và gửi phản hồi trực tiếp qua Gmail.

---

## 2. Sơ đồ cây thư mục

```text
du-an-python-2026/
├── README.md                          # Trang tổng quan dự án (dành cho giảng viên & tự học)
├── .gitignore                         # Quy tắc loại trừ tệp tạm, .venv, .env, cache
├── control-center-web/                # Web App Google Apps Script — Single Control Center
│   ├── src/
│   │   ├── Code.gs                    # Backend Apps Script (Drive, Sheets, Mail, Admin, Gemini API)
│   │   └── Index.html                 # Frontend đơn tệp hoàn chỉnh (HTML + CSS + JS)
│   ├── exports/
│   │   ├── Code_gs.txt                # Bản sao đồng bộ 1:1 từ src/Code.gs để dán nhanh
│   │   └── Index_html.txt             # Bản sao đồng bộ 1:1 từ src/Index.html để dán nhanh
│   ├── backup/
│   │   ├── GS_MAIN.txt                # Bản gốc dự phòng (rollback, không chỉnh sửa)
│   │   └── INDEX_HTML_MAIN.txt        # Bản gốc dự phòng (rollback, không chỉnh sửa)
│   └── DEPLOY_GUIDE.md                # Hướng dẫn dán code, đặt Script Properties & Deploy
├── python-journey-main/               # Kho học liệu, bài tập, kiểm thử & dự án 15 tuần
│   ├── weeks/                         # week-01-hello-python/ → week-15-capstone-project/
│   ├── assessment/                    # Công cụ tự kiểm AutoGrade (AG-01 + AG-02)
│   ├── projects/                      # Dự án xoắn ốc VuaCóc Bot Journey
│   ├── review/                        # Bộ ôn tập tổng hợp Week 01–11
│   ├── docs/, cheatsheets/, tests/    # Tài liệu hướng dẫn, tóm tắt nhanh & kiểm thử hệ thống
│   ├── README.md, SYLLABUS.md, PROGRESS.md, FINAL_PROJECT.md
└── TÀI NGUYÊN ĐẦU TIÊN/               # Thư mục lưu trữ tài nguyên ban đầu
```

---

## 3. Bảng tiến độ 15 tuần

**Tổng quan hiện tại:** **14 / 15 tuần hoàn thành (93%)** — sẵn sàng bước vào giai đoạn **Capstone Project (Tuần 15)**.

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
| **09** | GĐ 2 · Cấu trúc dữ liệu | Midterm Project (2 Tracks) | Student Manager + VuaCóc Bot V1 → PASS | ✅ Hoàn thành | Reference & Catalog (20 nguồn / 10 tiêu chí) PASS |
| **10** | GĐ 3 · Dữ liệu & Hệ thống | Files I/O (TXT · CSV · JSON) | Pathlib → DictWriter → Replay Schema PASS | ✅ Hoàn thành | Practice 3/3 PASS · Solution checks PASS |
| **11** | GĐ 3 · Dữ liệu & Hệ thống | Exceptions & Debugging | Try/Except → Else/Finally → Arena Pytest PASS | ✅ Hoàn thành | Practice 4/4 PASS · Local Arena & Replay Pytest PASS |
| **12** | GĐ 3 · Dữ liệu & Hệ thống | Testing with Pytest | Starter 4/4 Mutants → Multi-file 6/6 Faults PASS | ✅ Hoàn thành | Student self-check PASS · Reference tests PASS |
| **13** | GĐ 4 · Kiến trúc & OOP | Modules · CLI · Offline HTTP | Core → Adapter → CLI → Ticket Desk PASS | ✅ Hoàn thành | Guided labs 4/4 PASS · Ticket Desk offline PASS |
| **14** | GĐ 4 · Kiến trúc & OOP | OOP Essentials & Composition | Classes → Composition → Inheritance → Bot Pytest PASS | ✅ Hoàn thành | Student checks PASS · Reference & `test_bot.py` PASS |
| **15** | GĐ 4 · Kiến trúc & OOP | Capstone Project | Tổng hợp → Kiểm thử → Bàn giao | 🔜 Kế tiếp | Giai đoạn dự án cuối khóa (`FINAL_PROJECT.md`) |

---

## 4. Tính năng nổi bật của Single Control Center Web App

Mã nguồn nằm trong [`control-center-web/src/`](control-center-web/src/) và có bản copy nhanh tại [`control-center-web/exports/`](control-center-web/exports/):

- **Giao diện 3 cột full-width & 26+ bộ Theme:** 8 giao diện Sáng/Pastel + 18 giao diện Tối + **My Custom Theme** (4 bộ chọn màu trực tiếp), cuộn mượt gia tốc, thanh tiến độ đọc, thang máy lên/xuống và **Command Palette (`Ctrl + K`)**.
- **Code Studio trực tuyến:** Chạy **Python 3 thật trên trình duyệt (Pyodide)**, xem trước **HTML/CSS/JS Live**, quét/đọc file bài tập trực tiếp từ Google Drive và lưu đè/tạo mới lên Drive (bảo vệ bằng quyền Admin).
- **Trình tạo Prompt hỏi AI (0đ phí API):** Tự gắn ngữ cảnh tuần học, tên file, đoạn code và lỗi để copy 1 chạm sang Gemini / ChatGPT.
- **Báo cáo & Xuất dữ liệu (Đợt 4):**
  - Xuất/cập nhật tự động **Google Sheets** 2 sheet (`Tong_Hop_15_Tuan` có công thức `COUNTIF` + `Thong_Ke_Giai_Doan`).
  - Xuất **Excel `.xlsx`** 2 sheet bằng SheetJS (lazy-load).
  - Xuất **CSV UTF-8 có BOM (`\uFEFF`)** hiển thị tiếng Việt chuẩn trên Excel Windows.
  - **Sao lưu & Khôi phục cấu hình JSON** (`Python_Journey_Backup.json`).
- **Phân quyền Admin & Liên hệ Gmail (Đợt 5):**
  - Xác thực Admin bằng token **SHA-256** lưu trên `CacheService` (hiệu lực 6 giờ), mật khẩu đọc ưu tiên từ `ADMIN_PASSWORD` trong Script Properties; bảo vệ thao tác ghi Drive và xuất Google Sheets.
  - Tab **Liên hệ Gmail** gọi `MailApp.sendEmail()` cho phép giảng viên/người xem gửi góp ý trực tiếp.
- **AI Chat kết nối Google AI Studio (`gemini-2.5-flash`) & Trắc nghiệm tuần:**
  - Khung Chat Bot nổi chuyển đổi 2 chế độ **AI Studio (Gemini API)** (kèm ngữ cảnh tuần học và lịch sử 8 lượt gần nhất) và **Nhanh (Offline)**.
  - Modal **Trắc nghiệm kiểm tra bài học tuần** (chọn Tuần 01–15, 3–10 câu hỏi) sinh đề JSON bằng Gemini API kèm ngân hàng câu hỏi dự phòng Offline cho đủ 15 tuần, chấm điểm thang 10, tô màu đúng/sai và hiển thị giải thích chi tiết từng câu.

---

## 5. Hướng dẫn chạy kiểm thử (`pytest` & AutoGrade)

Yêu cầu **Python >= 3.12** và `pytest`.

### Thiết lập nhanh trên Windows PowerShell

```powershell
cd python-journey-main
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"

# Kiểm tra Python & cài pytest (nếu chưa có)
python --version
python -m pip install pytest
```

### Chạy kiểm thử `pytest`

```powershell
# Chạy toàn bộ bộ test trong repo python-journey-main
python -m pytest -v

# Hoặc chạy kiểm thử riêng một tuần (ví dụ Week 04 hoặc Week 14)
python -m pytest weeks/week-04-strings-text -v
python -m pytest weeks/week-14-oop-essentials -v
```

### Chạy công cụ tự kiểm AutoGrade (`assessment`)

```powershell
# Chấm tự động bài tập Week 01 (chế độ sinh viên)
python -m assessment grade --week 01 --acknowledge-local-code

# Kiểm tra chế độ reference (bài mẫu)
python -m assessment grade --week 01 --mode reference

# Xem hướng dẫn & tự kiểm các tuần từ Week 02 đến Week 14
python -m assessment guide --week 12
python -m assessment selfcheck --week 12 --acknowledge-local-code
```

---

## 6. Triển khai & Bảo mật

- Hướng dẫn chi tiết cách dán mã nguồn, thiết lập **Script Properties** (`GEMINI_API_KEY`, `ADMIN_PASSWORD`, `CONTACT_EMAIL`) và triển khai Web App nằm tại [`control-center-web/DEPLOY_GUIDE.md`](control-center-web/DEPLOY_GUIDE.md).
- Vì repository ở chế độ **Public**, toàn bộ API key, mật khẩu quản trị và email nhận thư đều được tách riêng khỏi mã nguồn và đọc qua `PropertiesService.getScriptProperties()` trên Google Apps Script.
