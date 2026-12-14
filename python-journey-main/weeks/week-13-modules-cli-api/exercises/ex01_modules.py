"""Bài 01 — tự hoàn thành import, main guard. Chạy với python -m."""

from bot_course.core import choose_action


def main() -> None:
    action = choose_action(1, 4)
    print(f"Hành động: {action}")


if __name__ == "__main__":
    main()