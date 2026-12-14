"""Exercise 01 — Functions and return values."""

import math


def chao(ten: str) -> str:
    """Trả về lời chào cho ten."""
    return f"Xin chào {ten}!"


def tinh_dien_tich_hinh_tron(ban_kinh: float) -> float:
    """Trả về diện tích hình tròn."""
    return math.pi * (ban_kinh ** 2)


def la_so_chan(so: int) -> bool:
    """Trả về True khi so là số chẵn."""
    return so % 2 == 0


if __name__ == "__main__":
    print(chao("An"))
    print(tinh_dien_tich_hinh_tron(0))
    print(la_so_chan(4))