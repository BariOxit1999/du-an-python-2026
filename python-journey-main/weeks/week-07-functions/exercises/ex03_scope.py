"""Exercise 03 — Local scope and avoiding unnecessary global state."""


def them_ghi_chu(danh_sach: list[str], noi_dung: str) -> bool:
    """Thêm ghi chú hợp lệ và báo thao tác có thành công hay không."""
    clean = noi_dung.strip()
    if not clean:
        return False
    danh_sach.append(clean)
    return True


def tim_ghi_chu(danh_sach: list[str], tu_khoa: str) -> list[str]:
    """Trả về các ghi chú chứa từ khóa, không phân biệt hoa thường."""
    needle = tu_khoa.strip().lower()
    if not needle:
        return []
    result: list[str] = []
    for note in danh_sach:
        if needle in note.lower():
            result.append(note)
    return result


def dem_ghi_chu(danh_sach: list[str]) -> int:
    """Trả về số ghi chú trong list được truyền vào."""
    return len(danh_sach)


if __name__ == "__main__":
    notes: list[str] = []
    them_ghi_chu(notes, " Học return ")
    print(tim_ghi_chu(notes, "RETURN"), dem_ghi_chu(notes))