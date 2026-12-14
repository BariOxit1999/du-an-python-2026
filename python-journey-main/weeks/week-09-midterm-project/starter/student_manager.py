"""Student Manager midterm track — Week 09."""


def calculate_average(student: dict[str, object]) -> float:
    """Return the average of the student's scores."""
    scores = student.get("scores", [])
    if not isinstance(scores, list) or not scores:
        return 0.0
    return sum(float(s) for s in scores) / len(scores)


def classify_student(average: float) -> str:
    """Return an explainable classification from an average."""
    if average < 0 or average > 10:
        return "Không hợp lệ"
    if average >= 9.0:
        return "Xuất sắc"
    if average >= 8.0:
        return "Giỏi"
    if average >= 6.5:
        return "Khá"
    if average >= 5.0:
        return "Trung bình"
    return "Yếu"


def find_student(
    students: list[dict[str, object]], query: str
) -> dict[str, object] | None:
    """Return the first case-insensitive name match."""
    needle = query.strip().lower()
    if not needle:
        return None
    for student in students:
        name = str(student.get("name", "")).strip().lower()
        if name == needle or needle in name:
            return student
    return None


def main() -> None:
    """Run the starter with nested sample data."""
    students: list[dict[str, object]] = [
        {"name": "An", "scores": [8.0, 9.0, 7.0]},
        {"name": "Bình", "scores": [7.0, 6.0, 8.0]},
        {"name": "Chi", "scores": []},
    ]
    for student in students:
        average = calculate_average(student)
        print(f"{student['name']}: {average:.1f} — {classify_student(average)}")
    found = find_student(students, "an")
    print(f"Tìm 'an': {found}")


if __name__ == "__main__":
    main()