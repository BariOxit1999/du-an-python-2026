"""Bài 03 — đọc HTTP response GIẢ, không gọi urlopen/network."""

from bot_course.http_foundation import parse_json_response

FIXTURE = b'{"lesson": 13}'


def main() -> None:
    data = parse_json_response(200, FIXTURE)
    assert data["lesson"] == 13
    print(data)
    print("Lesson:", data["lesson"])

    try:
        parse_json_response(500, b'{"error": "server error"}')
    except ValueError as error:
        print(f"Đã từ chối HTTP 500: {error}")


if __name__ == "__main__":
    main()