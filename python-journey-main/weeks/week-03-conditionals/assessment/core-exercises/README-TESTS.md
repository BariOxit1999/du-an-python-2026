# Week 03 — JSON self-check cho bài tập chính

## Phạm vi

- `exercises/ex01_if_else.py`: TODO 1–3.
- `exercises/ex02_logical.py`: TODO 1–3.
- `exercises/ex03_nested.py`: TODO 1–3.
- Mini-project `Decision Ticket` được kiểm riêng.
- Không tính TODO thử thách (ex01 TODO 4 và ex02 TODO 4).
- Ba lab `practice/starter/` vẫn do checker practice hiện có kiểm tra riêng.

Test bank: `tests/week03.json` (**33 test cases**). Runner chung: `scripts/check_week_json.py`.

## Chạy từ thư mục gốc repository

```powershell
python scripts/check_week_json.py --week 03 --list
python scripts/check_week_json.py --week 03 --acknowledge-local-code
```

Báo cáo: `.learner-output/week03-core.json`.

Để kiểm tra cả practice/starter, tiếp tục chạy:

```powershell
python -m assessment selfcheck --week 03 --acknowledge-local-code --json-out .learner-output/week03-practice.json
```

Các test mô phỏng input thường, biên và không hợp lệ. Đây là PASS/RETRY tự luyện,
không phải rubric, không tự quy đổi thành điểm học phần (`auto_score=null`,
`official_score=null`).

**An toàn:** runner dùng subprocess nhưng không phải sandbox. Chỉ chạy mã của bạn
hoặc mã đã kiểm tra tin cậy trên máy cá nhân.
