"""Lab 03 — Scope: caller sở hữu list ghi chú, hàm nhận qua parameter."""


def add_note(notes: list[str], text: str) -> bool:
    """Strip và thêm nếu nội dung không rỗng; trả True nếu đã thêm."""
    stripped = text.strip()
    if not stripped:
        return False
    notes.append(stripped)
    return True


def count_notes(notes: list[str]) -> int:
    """Đếm số ghi chú được caller truyền vào."""
    return len(notes)


def search_notes(notes: list[str], keyword: str) -> list[str]:
    """Tìm ghi chú chứa keyword (không phân biệt hoa/thường)."""
    needle = keyword.strip().lower()
    if not needle:
        return []
    result: list[str] = []
    for note in notes:
        if needle in note.lower():
            result.append(note)
    return result


if __name__ == "__main__":
    local_notes: list[str] = []
    add_note(local_notes, "Học return")
    print(search_notes(local_notes, "return"))