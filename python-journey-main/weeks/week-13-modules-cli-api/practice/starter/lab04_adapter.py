"""Lab 4 — adapter chuyển form dict thành báo cáo."""

from practice.study_core import status_for_score


def make_student_report(payload: dict[str, object]) -> dict[str, object]:
    """Validate và dùng hàm core; không copy quy tắc phân loại."""
    if not isinstance(payload, dict):
        raise ValueError("payload phải là dict")
    student = payload.get("student")
    if not isinstance(student, str) or not student.strip():
        raise ValueError("Tên student không được rỗng")
    if "score" not in payload:
        raise ValueError("Thiếu trường score")
    score = payload["score"]
    status = status_for_score(score)  # type: ignore[arg-type]
    return {"student": student.strip(), "score": score, "status": status}


def main() -> None:
    print(make_student_report({"student": "  An  ", "score": 7.5}))


if __name__ == "__main__":
    main()