"""Lab 01: write and read UTF-8 lines at an explicit Path."""

from pathlib import Path


def save_notes(path: Path, lines: list[str]) -> Path:
    """Create parent folders, save each note on its own line; return path."""
    path.parent.mkdir(parents=True, exist_ok=True)
    content = "\n".join(lines) + "\n" if lines else ""
    with path.open("w", encoding="utf-8") as file:
        file.write(content)
    return path


def load_notes(path: Path) -> list[str]:
    """Read UTF-8 notes. Missing file must raise FileNotFoundError."""
    with path.open("r", encoding="utf-8") as file:
        return file.read().splitlines()


if __name__ == "__main__":
    print("Lab 01 text notes sẵn sàng.")