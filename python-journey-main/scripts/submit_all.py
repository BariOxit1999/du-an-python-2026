"""One-command local submission for Python Journey.

Orchestrates EXISTING student graders; never awards new points and never
silently grades reference solutions as student work.

SAFETY: executes local learner Python. Not a sandbox. Never use with unknown
submissions on shared servers, CI with secrets, or production machines.
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT_DIR = ROOT / ".learner-output" / "submit"
W02 = ROOT / "weeks/week-02-variables-types/assessment/core-exercises"
SELFCHECK_WEEKS = {"05", "06", "07", "08", "10", "11", "12", "13", "14"}
SCHEMA = "1.0"


def week_list(value: str) -> list[str]:
    """Allow a list and ranges, such as 01,02,04-06. No arbitrary paths."""
    result: set[int] = set()
    for part in value.split(","):
        part = part.strip()
        matched = re.fullmatch(r"(\d{1,2})(?:-(\d{1,2}))?", part)
        if not matched:
            raise ValueError(f"Tuần không hợp lệ: {part!r}")
        start = int(matched.group(1))
        end = int(matched.group(2)) if matched.group(2) else start
        if not 1 <= start <= end <= 15:
            raise ValueError(f"Tuần ngoài phạm vi 01–15: {part!r}")
        result.update(range(start, end + 1))
    return [f"{n:02d}" for n in sorted(result)]


def execute(argv: list[str], *, timeout: int = 180) -> dict:
    """Capture command status. Return code 1 can mean a valid incomplete grade."""
    env = dict(os.environ)
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    try:
        process = subprocess.run(
            [sys.executable, "-B", *argv], cwd=ROOT, env=env,
            stdin=subprocess.DEVNULL, capture_output=True, text=True,
            encoding="utf-8", errors="replace", check=False, timeout=timeout,
        )
        return {"returncode": process.returncode,
                "stdout": process.stdout[-12000:], "stderr": process.stderr[-2500:]}
    except subprocess.TimeoutExpired:
        return {"returncode": 124, "stdout": "", "stderr": "Quá thời gian kiểm tra."}
    except OSError as exc:
        return {"returncode": 2, "stdout": "", "stderr": f"Không thể chạy checker: {exc}"}


def read_json(path: Path) -> dict | None:
    try:
        obj = json.loads(path.read_text(encoding="utf-8"))
        return obj if isinstance(obj, dict) else None
    except (OSError, ValueError):
        return None


def inspect_audit(payload: dict) -> str | None:
    """Guard against silently using a different Week 02 rubric/test bank."""
    expected = {"exercises_count": 3, "criteria_count": 10,
                "dynamic_case_count": 24, "rubric_points": 10,
                "official_score": None}
    for key, value in expected.items():
        if key not in payload or payload[key] != value:
            return f"Audit sai {key}: kỳ vọng {value!r}, thực tế {payload.get(key)!r}"
    if len(payload.get("tasks", [])) != 3:
        return "Audit thiếu cấu trúc ba bài tập gốc."
    return None


def preflight_week02() -> dict:
    """Audit first, then BOTH pytest suites, then trusted reference fixture.

    None of these steps uses a learner submission.  A failure BLOCKS Week02
    grading rather than granting an unverified score.
    """
    steps: list[dict] = []
    audit = execute([str(W02 / "grader.py"), "--audit-tests"])
    item = {"name": "audit-tests", "exit_code": audit["returncode"]}
    steps.append(item)
    if audit["returncode"] != 0:
        return {"status": "BLOCKED", "reason": "Lệnh audit-tests lỗi hoặc thiếu file.", "steps": steps}
    try:
        payload = json.loads(audit["stdout"])
    except ValueError:
        return {"status": "BLOCKED", "reason": "Audit không trả về JSON hợp lệ.", "steps": steps}
    problem = inspect_audit(payload)
    if problem:
        return {"status": "BLOCKED", "reason": problem, "steps": steps}

    for name, args in [
        ("pytest-week02", ["-m", "pytest", "-q", str(W02 / "tests")]),
        ("pytest-repository", ["-m", "pytest", "-q", "tests/"]),
    ]:
        completed = execute(args, timeout=300)
        steps.append({"name": name, "exit_code": completed["returncode"],
                      "summary": last_summary(completed["stdout"], completed["stderr"])})
        if completed["returncode"] != 0:
            return {"status": "BLOCKED", "reason": f"{name} chưa PASS; kiểm tra pytest trước.",
                    "steps": steps}

    with tempfile.TemporaryDirectory(prefix="python-journey-reference-") as dirname:
        tmp = Path(dirname)
        completed = execute([str(W02 / "grader.py"), "--reference",
                             "--report", str(tmp / "ref.html"),
                             "--json-out", str(tmp / "ref.json")], timeout=180)
        result = read_json(tmp / "ref.json")
    steps.append({"name": "golden-reference", "exit_code": completed["returncode"]})
    if (completed["returncode"] != 0 or result is None
            or result.get("mode") != "reference"
            or result.get("auto_score") != 10
            or result.get("official_score", "invalid") is not None):
        return {"status": "BLOCKED", "reason":
                "Fixture tham chiếu không đạt 10/10. Kiểm tra lỗi runner/Unicode.",
                "steps": steps}
    return {"status": "PASS", "reason": "Audit + hai pytest suites + fixture 10/10.",
            "steps": steps}


def last_summary(stdout: str, stderr: str) -> str:
    """Avoid including student stdout, names or source code in master reports."""
    found = re.search(r"(?:\d+ passed[^\n]*|\d+ failed[^\n]*|no tests ran[^\n]*)", stdout)
    if found:
        return found.group(0)[:160]
    if "No module named pytest" in stderr:
        return "Thiếu pytest (python -m pip install pytest)."
    return "Không có tổng kết pytest; xem Terminal trên máy."



def assess_week03_04(week: str) -> dict:
    """Run core JSON cases plus the repository's existing practice selfcheck.

    Both are student-mode checks. Neither creates or awards points.
    """
    core_json = REPORT_DIR / f"week{week}-core.json"
    practice_json = REPORT_DIR / f"week{week}-practice.json"
    core_json.unlink(missing_ok=True)
    practice_json.unlink(missing_ok=True)
    core = execute(["scripts/check_week_json.py", "--week", week,
                    "--acknowledge-local-code", "--json-out", str(core_json)])
    core_payload = read_json(core_json)
    practice = execute(["-m", "assessment", "selfcheck", "--week", week,
                        "--acknowledge-local-code", "--json-out", str(practice_json)])
    practice_payload = read_json(practice_json)
    scope = ("3 bài exercises (9 TODO bắt buộc) + Decision Ticket + 3 practice labs"
             if week == "03" else
             "4 bài exercises (13 TODO bắt buộc) + Text Analyzer + 3 practice labs")
    valid_statuses = {"PASS", "RETRY", "REVIEW", "BLOCKED"}
    if (core_payload is None or core_payload.get("mode") != "student"
            or core_payload.get("official_score", "missing") is not None
            or core_payload.get("auto_score", "missing") is not None
            or core_payload.get("status") not in valid_statuses
            or core["returncode"] not in (0, 1)):
        status, reason = "BLOCKED", "JSON core tests lỗi hoặc không tạo báo cáo hợp lệ."
    elif (practice_payload is None or practice_payload.get("mode") != "student"
          or practice_payload.get("official_score", "missing") is not None
          or practice_payload.get("auto_score", "missing") is not None
          or practice["returncode"] not in (0, 1)):
        status, reason = "BLOCKED", "Practice selfcheck lỗi hoặc không tạo báo cáo hợp lệ."
    else:
        core_status = core_payload.get("status")
        practice_status = practice_payload.get("status")
        if "BLOCKED" in (core_status, practice_status):
            status, reason = "BLOCKED", "Một checker bị chặn; xem báo cáo chi tiết."
        elif "RETRY" in (core_status, practice_status):
            status, reason = "RETRY", "Còn test chưa đạt trong exercises, mini-project hoặc practice."
        elif "REVIEW" in (core_status, practice_status):
            status, reason = "REVIEW", "Có nội dung cần giảng viên xác nhận; không tự kết luận."
        else:
            status, reason = "PASS", "Core JSON tests và practice selfcheck đều PASS."
    return {
        "week": week, "status": status, "scope": scope, "reason": reason,
        "auto_score": None, "auto_max_points": None, "official_score": None,
        "report_json": str(core_json.relative_to(ROOT)) if core_json.exists() else None,
        "practice_report_json": str(practice_json.relative_to(ROOT)) if practice_json.exists() else None,
        "core_summary": core_payload.get("summary") if core_payload else None,
        "practice_status": practice_payload.get("status") if practice_payload else None,
    }


def assess_week(week: str, project: Path | None = None) -> dict:
    """Score only W01 & W02. Other checks have no score by design."""
    json_path = REPORT_DIR / f"week{week}.json"
    # Never read a stale score when the current checker fails before writing.
    json_path.unlink(missing_ok=True)
    if week in ("03", "04"):
        return assess_week03_04(week)
    if week == "09":
        return {"week": week, "status": "MANUAL", "scope": "Midterm: giảng viên duyệt rubric.",
                "auto_score": None, "auto_max_points": None, "official_score": None}
    if week == "15" and project is None:
        return {"week": week, "status": "SKIPPED", "scope": "Capstone cần --project; chỉ readiness.",
                "auto_score": None, "auto_max_points": None, "official_score": None}
    if week == "01":
        cmd = ["-m", "assessment", "grade", "--week", "01",
               "--acknowledge-local-code", "--json-out", str(json_path)]
        scope = "11 tiêu chí bài gốc + mini-project; tối đa 5 điểm máy, 5 điểm chờ duyệt."
    elif week == "02":
        cmd = [str(W02 / "grader.py"), "--student", "--json-out", str(json_path),
               "--report", str(REPORT_DIR / "week02.html")]
        scope = "3 exercises gốc, 10 TODO, 24 input; tối đa 10 điểm tự luyện."
    else:
        cmd = ["-m", "assessment", "selfcheck", "--week", week,
               "--acknowledge-local-code", "--json-out", str(json_path)]
        if week == "15" and project is not None:
            cmd.extend(["--project", str(project.resolve())])
        scope = "Selfcheck bài học viên trong phạm vi checker tuần; KHÔNG có điểm số."
    completed = execute(cmd, timeout=210)
    payload = read_json(json_path)
    if payload is None:
        return {"week": week, "status": "BLOCKED", "scope": scope,
                "reason": "Không có JSON hợp lệ (checker lỗi hoặc thiếu file).",
                "auto_score": None, "auto_max_points": None, "official_score": None}

    if payload.get("mode") != "student" or payload.get("official_score", "missing") is not None:
        return {"week": week, "status": "BLOCKED", "scope": scope,
                "reason": "Báo cáo không phải student mode hoặc official_score khác null.",
                "auto_score": None, "auto_max_points": None, "official_score": None}

    score = payload.get("auto_score")
    maximum = payload.get("auto_max_points")
    if week in ("01", "02"):
        expected_max = 5 if week == "01" else 10
        if (not isinstance(score, (int, float)) or isinstance(score, bool)
                or maximum != expected_max or not 0 <= score <= expected_max):
            return {"week": week, "status": "BLOCKED", "scope": scope,
                    "reason": "Điểm JSON không hợp lệ.", "auto_score": None,
                    "auto_max_points": None, "official_score": None}
        if completed["returncode"] not in (0, 1):
            status = "BLOCKED"
        else:
            status = "PASS" if score == maximum else "REVIEW" if (
                week == "02" and any(c.get("reason", "").startswith("REVIEW:")
                                     for t in payload.get("tasks", [])
                                     for c in t.get("criteria", []))
            ) else "RETRY"
    else:
        if score is not None or maximum is not None and maximum != 0:
            return {"week": week, "status": "BLOCKED", "scope": scope,
                    "reason": "Selfcheck không được tự đặt điểm số.",
                    "auto_score": None, "auto_max_points": None, "official_score": None}
        status = "BLOCKED" if completed["returncode"] not in (0, 1) else (
            "PASS" if completed["returncode"] == 0 and payload.get("status") == "PASS"
            else "RETRY")
        maximum = None
    return {"week": week, "status": status, "scope": scope,
            "auto_score": score, "auto_max_points": maximum,
            "official_score": None, "report_json": str(json_path.relative_to(ROOT)),
            **({"report_html": str((REPORT_DIR / "week02.html").relative_to(ROOT))}
               if week == "02" else {})}


def report_html(report: dict) -> str:
    rows = []
    for item in report["results"]:
        score = (f"{item['auto_score']:.2f}/{item['auto_max_points']:.2f}"
                 if item.get("auto_score") is not None else "Không quy đổi điểm")
        fields = (item["week"], item["status"], score, item["scope"])
        rows.append("<tr>" + "".join(f"<td>{html.escape(str(v))}</td>" for v in fields) + "</tr>")
    return ("<!doctype html><html lang='vi'><head><meta charset='utf-8'>"
            "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            "<meta name='referrer' content='no-referrer'>"
            "<title>Python Journey · Submit</title>"
            "<style>body{font:16px system-ui;max-width:950px;margin:36px auto;"
            "padding:0 16px;background:#f7f9fd;color:#13233f}main{background:white;"
            "border:1px solid #e3e9f3;border-radius:18px;padding:24px}"
            "h1{font-size:1.65rem}table{width:100%;border-collapse:collapse}"
            "td,th{padding:12px;text-align:left;border-bottom:1px solid #e3e9f3}"
            "th{background:#f2f5ff}p{line-height:1.6}small{color:#566}"
            "</style></head><body><main><h1>Python Journey · Kết quả Submit</h1>"
            "<p>Đây là điểm tự luyện trên mã học viên tin cậy tại máy cá nhân,"
            " không phải điểm học phần. Các tuần không có rubric điểm chỉ hiện PASS/RETRY.</p>"
            "<table><thead><tr><th>Week</th><th>Trạng thái</th><th>Điểm máy</th>"
            "<th>Phạm vi</th></tr></thead><tbody>" + "".join(rows) + "</tbody></table>"
            "<p><small>Không ghi mã nguồn, tên hay output cá nhân trong báo cáo tổng."
            " official_score: null. Subprocess không phải sandbox.</small></p>"
            "</main></body></html>")


def git_head() -> str | None:
    """Capture the exact local revision for reproducible evidence, if available."""
    try:
        process = subprocess.run(
            ["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True,
            text=True, encoding="utf-8", errors="replace", timeout=4, check=False,
        )
        value = process.stdout.strip()
        if process.returncode == 0 and re.fullmatch(r"[0-9a-f]{40}", value):
            return value
    except (OSError, subprocess.TimeoutExpired):
        pass
    return None


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Submit một lệnh: dùng đúng checker sẵn có, không tạo rubric mới."
    )
    choose = parser.add_mutually_exclusive_group()
    choose.add_argument("--weeks", help="Ví dụ: 01,02 hoặc 01-08 (mặc định 01,02).")
    choose.add_argument("--all", action="store_true", help="Chạy tất cả checker có sẵn; bỏ qua tuần cần duyệt thủ công.")
    parser.add_argument("--list", action="store_true", help="Chỉ liệt kê phạm vi checker, KHÔNG thực thi.")
    parser.add_argument("--project", type=Path, help="Thư mục capstone tin cậy (chỉ Week 15).")
    parser.add_argument("--acknowledge-local-code", action="store_true",
                        help="Xác nhận chỉ thực thi mã Python đáng tin trên máy cá nhân.")
    args = parser.parse_args(argv)

    if args.list:
        print("01: grade 11 tiêu chí /5 (5 điểm còn lại cần giảng viên)")
        print("02: grade 10 TODO /10 (24 test động; full-suite preflight)")
        print("03: JSON tests 9 TODO + Decision Ticket + practice selfcheck (không chấm điểm)")
        print("04: JSON tests 13 TODO + Text Analyzer + practice selfcheck (REVIEW năm sinh; không chấm điểm)")
        for week in sorted(SELFCHECK_WEEKS):
            print(f"{week}: selfcheck (PASS/RETRY, KHÔNG tính điểm)")
        print("09: duyệt dự án thủ công; 15: capstone readiness cần --project")
        return 0
    try:
        weeks = [f"{n:02d}" for n in range(1, 16)] if args.all else week_list(args.weeks or "01,02")
    except ValueError as err:
        parser.error(str(err))
    if not args.acknowledge_local_code:
        parser.error("Phải có --acknowledge-local-code; tuyệt đối không chạy bài nộp lạ.")
    if args.project and "15" not in weeks:
        parser.error("--project chỉ có tác dụng nếu có Week 15.")
    if not (ROOT / "assessment" / "__main__.py").is_file() or not (ROOT / "weeks").is_dir():
        parser.error("Đặt file scripts/submit_all.py trong đúng thư mục gốc python-journey.")

    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    preflight = None
    if "02" in weeks:
        print("[Week 02] Kiểm toán tập test, toàn bộ pytest và fixture trước khi chấm...", flush=True)
        preflight = preflight_week02()
        print(f"[Week 02] PRE-FLIGHT {preflight['status']}: {preflight['reason']}", flush=True)
    results = []
    for week in weeks:
        print(f"[Week {week}] Đang kiểm tra...", flush=True)
        if week == "02" and preflight and preflight["status"] != "PASS":
            outcome = {"week": week, "status": "BLOCKED", "scope": "Week 02 core exercises",
                       "reason": preflight["reason"], "auto_score": None,
                       "auto_max_points": None, "official_score": None}
        else:
            outcome = assess_week(week, project=args.project)
        results.append(outcome)
        suffix = (f" {outcome['auto_score']}/{outcome['auto_max_points']}"
                  if outcome.get("auto_score") is not None else "")
        print(f"[Week {week}] {outcome['status']}{suffix}", flush=True)

    summary = {"schema_version": SCHEMA, "assessment_type": "formative_aggregate",
               "mode": "student", "generated_at_utc": datetime.now(timezone.utc).isoformat(),
               "local_git_sha": git_head(),
               "weeks_requested": weeks, "preflight_week02": preflight,
               "official_score": None, "total_score": None,
               "note": "Không cộng điểm /5 và /10 thành điểm khóa học.",
               "results": results}
    json_path = REPORT_DIR / "summary.json"
    html_path = REPORT_DIR / "summary.html"
    json_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    html_path.write_text(report_html(summary), encoding="utf-8")
    print(f"\nBáo cáo JSON: {json_path}")
    print(f"Báo cáo HTML: {html_path}")
    print("official_score=null. KHÔNG chạy mã người khác trên máy chủ/CI có secrets.")
    return (2 if any(x["status"] == "BLOCKED" for x in results) else
            1 if any(x["status"] != "PASS" for x in results) else 0)


if __name__ == "__main__":
    raise SystemExit(main())
