"""Lab 04: except vs else vs finally; log every attempt."""


def valid_score(raw: str, audit: list[str]) -> int | None:
    """Parse score and record events in a caller-owned list."""
    try:
        score = int(raw)
    except ValueError:
        audit.append("invalid")
        return None
    else:
        audit.append("converted")
        return score if 0 <= score <= 10 else None
    finally:
        audit.append(f"attempt:{raw!r}")


if __name__ == "__main__":
    log: list[str] = []
    print(valid_score("8", log), log)