"""Personal Utility Toolkit — Week 07 Mini-project."""


def calculate_subtotal(price: float, quantity: int) -> float:
    """Return price multiplied by quantity; 0.0 when quantity is not positive."""
    if quantity <= 0 or price < 0:
        return 0.0
    return float(price * quantity)


def calculate_discount(subtotal: float, percent: float = 0) -> float:
    """Return the discount amount, not the final total."""
    if subtotal <= 0 or percent <= 0:
        return 0.0
    clamped = min(percent, 100.0)
    return subtotal * (clamped / 100)


def calculate_average(scores: list[float]) -> float:
    """Return the average, or 0.0 for an empty list."""
    if not scores:
        return 0.0
    return sum(scores) / len(scores)


def classify_score(average: float) -> str:
    """Return a short classification for an average score."""
    if average < 0 or average > 10:
        return "Không hợp lệ"
    if average >= 8.0:
        return "Giỏi"
    if average >= 5.0:
        return "Đạt"
    return "Cần luyện tập"


def format_currency(amount: float) -> str:
    """Return an amount formatted in đồng."""
    return f"{amount:,.0f} đ"


def main() -> None:
    """Compose the toolkit functions into a visible program flow."""
    subtotal = calculate_subtotal(25_000, 3)
    discount = calculate_discount(subtotal, 10)
    final_total = subtotal - discount
    print(f"Tạm tính: {format_currency(subtotal)}")
    print(f"Giảm giá: {format_currency(discount)}")
    print(f"Thành tiền: {format_currency(final_total)}")

    zero_subtotal = calculate_subtotal(25_000, 0)
    print(f"Boundary quantity=0: {format_currency(zero_subtotal)}")

    scores = [8.5, 9.0, 7.5]
    avg = calculate_average(scores)
    print(f"Điểm TB: {avg:.2f} -> {classify_score(avg)}")
    print(f"Boundary empty scores: {calculate_average([]):.2f}")


if __name__ == "__main__":
    main()