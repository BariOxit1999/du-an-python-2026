"""Exercise 01: pathlib and UTF-8 text."""

from pathlib import Path

WEEK_ROOT = Path(__file__).resolve().parents[1]
path = WEEK_ROOT / ".learner-output" / "week10.txt"

path.parent.mkdir(parents=True, exist_ok=True)
with path.open("w", encoding="utf-8") as file:
    file.write("Dòng một: học pathlib và UTF-8\n")
    file.write("Dòng hai: đóng file tự động bằng with\n")

with path.open("r", encoding="utf-8") as file:
    lines = file.read().splitlines()

for idx, line in enumerate(lines, start=1):
    print(f"{idx}. {line}")