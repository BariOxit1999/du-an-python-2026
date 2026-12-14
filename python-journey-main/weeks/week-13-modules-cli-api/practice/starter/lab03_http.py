"""Lab 3 — đọc HTTP response giả lập, KHÔNG gọi mạng."""

from bot_course.http_foundation import parse_json_response
from practice.study_core import status_for_score


def read_score_response(status: int, body: bytes) -> dict[str, object]:
    """Validate status + JSON object + score -> dict hoặc ValueError."""
    payload = parse_json_response(status, body)
    if "score" not in payload:
        raise ValueError("Thiếu trường score trong JSON")
    score = payload["score"]
    label = status_for_score(score)  # type: ignore[arg-type]
    return {"score": score, "status": label}


def main() -> None:
    print(read_score_response(200, b'{"score": 8}'))


if __name__ == "__main__":
    main()