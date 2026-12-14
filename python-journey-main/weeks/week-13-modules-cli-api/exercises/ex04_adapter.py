"""Bài 04 — thực hành kiểm input trước khi gọi Bot Core."""

from bot_course.adapter import course_local_action


def main() -> None:
    result = course_local_action({"position": 3, "goal": 1})
    assert result["action"] == "left"
    print(f"Hành động: {result['action']}")

    try:
        course_local_action({"position": True, "goal": 1})
    except ValueError as error:
        print(f"Đã từ chối input sai: {error}")


if __name__ == "__main__":
    main()