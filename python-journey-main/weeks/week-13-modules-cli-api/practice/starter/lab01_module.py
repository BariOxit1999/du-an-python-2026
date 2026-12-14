"""Lab 1 — IMPORT + MAIN GUARD."""

from practice.study_core import status_for_score


def describe_score(score: int | float) -> str:
    """Trả mô tả điểm kèm phân loại từ practice.study_core."""
    return f"Điểm {score}: {status_for_score(score)}"


def main() -> None:
    print(describe_score(7.5))


if __name__ == "__main__":
    main()