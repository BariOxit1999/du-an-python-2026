# Week 04 — JSON self-check cho bài tập chính

## Phạm vi

- `exercises/ex01_indexing.py`: TODO 1–3.
- `exercises/ex02_methods.py`: TODO 1–4.
- `exercises/ex03_fstrings.py`: TODO 1–3.
- `exercises/ex04_regex_mini_lab.py`: TODO 1–3.
- Mini-project `Text Analyzer` được kiểm riêng.
- Không tính TODO thử thách (ex01 TODO 4, ex02 TODO 5, ex03 TODO 4).
- Ba lab `practice/starter/` vẫn do checker practice hiện có kiểm tra riêng.

Test bank: `tests/week04.json` (**12 test cases**). Runner chung: `scripts/check_week_json.py`.

## Chạy từ thư mục gốc repository

```powershell
python scripts/check_week_json.py --week 04 --list
python scripts/check_week_json.py --week 04 --acknowledge-local-code
```

Báo cáo: `.learner-output/week04-core.json`.

Để kiểm tra cả practice/starter, tiếp tục chạy:

```powershell
python -m assessment selfcheck --week 04 --acknowledge-local-code --json-out .learner-output/week04-practice.json
```

**Lưu ý cần hỏi giảng viên:** TODO 3 của `ex01_indexing.py` ghi năm sinh là 2 chữ số,
nhưng ví dụ ghi `099` (3 chữ số); lời giải tham khảo lại cắt `[3:5]` (2 chữ số).
Test chấp nhận cả `09` và `099`, đồng thời đánh dấu REVIEW; không tự kết luận đáp án
chính thức.

Các test là PASS/RETRY tự luyện, không tạo rubric hoặc điểm học phần
(`auto_score=null`, `official_score=null`).

**An toàn:** runner dùng subprocess nhưng không phải sandbox. Chỉ chạy mã của bạn
hoặc mã đã kiểm tra tin cậy trên máy cá nhân.
