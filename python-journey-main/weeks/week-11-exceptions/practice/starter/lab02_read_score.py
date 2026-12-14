"""Lab 02: isolate file I/O vs number parse errors (no broad except)."""

from pathlib import Path


def read_score(path: Path) -> int | None:
    """Missing file / invalid content -> None; valid int 0..10 -> int."""
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        return None
    try:
        score = int(text.strip())
    except ValueError:
        return None
    return score if 0 <= score <= 10 else None


if __name__ == "__main__":
    print("Lab 02 read_score sẵn sàng.")