"""Exercise 01: expected bad input."""


def safe_int(raw: str) -> int | None:
    """Parse an integer string; return None on ValueError."""
    try:
        return int(raw)
    except ValueError:
        return None


if __name__ == "__main__":
    raw_turn = "not-a-number"
    parsed = safe_int(raw_turn)
    if parsed is None:
        print(f"Không thể chuyển {raw_turn!r} thành số nguyên.")
    else:
        print(f"Lượt hợp lệ: {parsed}")