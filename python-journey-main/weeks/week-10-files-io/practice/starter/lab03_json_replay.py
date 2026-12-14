"""Lab 03: JSON course-local replay, parse is not schema validation."""

import json
from pathlib import Path

FORMAT = "COURSE LOCAL FORMAT"
COMPAT = "NOT VUACOC PRODUCTION FORMAT"
ACTIONS = {"left", "right", "wait"}


def validate_replay(data: object) -> bool:
    """Required labels + turns list; each turn int >=1 and legal action."""
    if not isinstance(data, dict):
        return False
    if data.get("format") != FORMAT:
        return False
    if data.get("production_compatibility") != COMPAT:
        return False
    turns = data.get("turns")
    if not isinstance(turns, list):
        return False
    for item in turns:
        if not isinstance(item, dict):
            return False
        turn_num = item.get("turn")
        action = item.get("action")
        if type(turn_num) is not int or turn_num < 1:
            return False
        if type(action) is not str or action not in ACTIONS:
            return False
    return True


def save_replay(path: Path, replay: dict[str, object]) -> Path:
    """Validate before writing, UTF-8 JSON with ensure_ascii=False."""
    if not validate_replay(replay):
        raise ValueError("Schema replay course-local không hợp lệ")
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as file:
        json.dump(replay, file, ensure_ascii=False, indent=2)
    return path


def load_replay(path: Path) -> dict[str, object]:
    """Read/parse/validate; JSONDecodeError or FileNotFoundError propagate."""
    with path.open("r", encoding="utf-8") as file:
        data = json.load(file)
    if not validate_replay(data):
        raise ValueError("Schema replay đọc từ file không hợp lệ")
    return data


if __name__ == "__main__":
    print("COURSE LOCAL FORMAT — NOT VUACOC PRODUCTION FORMAT")