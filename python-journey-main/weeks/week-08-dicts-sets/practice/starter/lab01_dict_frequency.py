"""Lab 01 — Dict word-frequency và copy-then-update."""


def count_words(text: str) -> dict[str, int]:
    """Đếm các từ lowercase, tách bằng whitespace; text rỗng trả {}."""
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts


def update_score(scores: dict[str, int], topic: str, score: int) -> dict[str, int]:
    """Trả dict MỚI với điểm đã thay, không sửa scores của caller."""
    if type(score) is not int or not (0 <= score <= 10):
        raise ValueError("Điểm phải là số nguyên từ 0 đến 10")
    updated = scores.copy()
    updated[topic] = score
    return updated


if __name__ == "__main__":
    print(count_words("Python python dict"))