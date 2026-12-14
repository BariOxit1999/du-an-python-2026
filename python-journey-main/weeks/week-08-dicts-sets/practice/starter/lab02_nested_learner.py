"""Lab 02 — Nested dict/list: dữ liệu bắt buộc và tùy chọn."""


def summarize_learner(learner: dict[str, object]) -> str:
    """Tạo báo cáo; không được sửa bất kỳ dữ liệu đầu vào nào."""
    if not isinstance(learner, dict):
        return "Dữ liệu không hợp lệ"

    name = learner.get("name")
    scores = learner.get("scores")
    if not isinstance(name, str) or not name.strip():
        return "Dữ liệu không hợp lệ"
    if not isinstance(scores, list) or not scores:
        return "Dữ liệu không hợp lệ"
    if any(type(s) is not int or not (0 <= s <= 10) for s in scores):
        return "Dữ liệu không hợp lệ"

    week_text = "chưa rõ"
    if "progress" in learner:
        progress = learner["progress"]
        if not isinstance(progress, dict):
            return "Dữ liệu không hợp lệ"
        if "week" in progress:
            week = progress["week"]
            if type(week) is not int or not (1 <= week <= 15):
                return "Dữ liệu không hợp lệ"
            week_text = str(week)

    average = sum(scores) / len(scores)
    return f"{name.strip()}: trung bình {average:.1f}, tuần {week_text}"


if __name__ == "__main__":
    print(summarize_learner({"name": "An", "scores": [8, 9, 7], "progress": {"week": 8}}))