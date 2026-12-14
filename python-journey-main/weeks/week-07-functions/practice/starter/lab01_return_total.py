"""Lab 01 — Hàm RETURN giá trị, không chỉ print."""


def calculate_total(price: int, quantity: int, shipping: int = 0) -> int:
    """Trả về thành tiền (VND) khi dữ liệu hợp lệ; ngược lại raise ValueError."""
    if type(price) is not int or type(quantity) is not int or type(shipping) is not int:
        raise ValueError("price, quantity và shipping phải là số nguyên int")
    if price < 0 or quantity <= 0 or shipping < 0:
        raise ValueError("Giá trị đơn hàng không hợp lệ")
    return price * quantity + shipping


if __name__ == "__main__":
    print(calculate_total(12_000, 2))