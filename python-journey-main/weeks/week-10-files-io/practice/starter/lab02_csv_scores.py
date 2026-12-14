"""Lab 02: CSV score table, explicit schema, parse numeric text."""

import csv
from pathlib import Path


def save_scores(path: Path, rows: list[dict[str, object]]) -> Path:
    """Write name,score columns; names nonempty, score real int 0..10."""
    validated: list[dict[str, object]] = []
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError("Mỗi dòng phải là dict")
        name = row.get("name")
        score = row.get("score")
        if not isinstance(name, str) or not name.strip():
            raise ValueError("Tên không được rỗng")
        if type(score) is not int or not (0 <= score <= 10):
            raise ValueError("Điểm phải là số nguyên từ 0 đến 10")
        validated.append({"name": name.strip(), "score": score})

    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=["name", "score"])
        writer.writeheader()
        writer.writerows(validated)
    return path


def load_scores(path: Path) -> list[dict[str, object]]:
    """Read CSV; validate exact header and rows; scores return as int."""
    with path.open("r", newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        if reader.fieldnames != ["name", "score"]:
            raise ValueError("Header CSV phải đúng ['name', 'score']")
        result: list[dict[str, object]] = []
        for row in reader:
            if None in row:
                raise ValueError("Dòng CSV chứa cột thừa")
            raw_name = row.get("name")
            raw_score = row.get("score")
            if raw_name is None or raw_score is None:
                raise ValueError("Dòng CSV thiếu cột")
            name = raw_name.strip()
            if not name:
                raise ValueError("Tên trong CSV không được rỗng")
            try:
                score = int(raw_score.strip())
            except ValueError as exc:
                raise ValueError(f"Điểm không hợp lệ: {raw_score!r}") from exc
            if not (0 <= score <= 10):
                raise ValueError(f"Điểm ngoài phạm vi 0..10: {score}")
            result.append({"name": name, "score": score})
    return result


if __name__ == "__main__":
    print("Lab 02 CSV scores sẵn sàng.")