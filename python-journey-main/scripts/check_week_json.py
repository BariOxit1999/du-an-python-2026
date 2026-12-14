"""Run JSON-defined Week 03/04 self-checks against trusted local learner code.

This is a subprocess runner, NOT a security sandbox. Only run code you wrote
or have reviewed on your own machine. Never use it for untrusted submissions.
"""
from __future__ import annotations
import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BANKS = {
    "03": Path("weeks/week-03-conditionals/assessment/core-exercises/tests/week03.json"),
    "04": Path("weeks/week-04-strings/assessment/core-exercises/tests/week04.json"),
}


def _safe_repo_path(root: Path, relative: str) -> Path:
    candidate = (root / relative).resolve()
    if not candidate.is_relative_to(root.resolve()):
        raise ValueError(f"Đường dẫn test vượt ra ngoài repository: {relative}")
    return candidate


def evaluate_checks(stdout: str, checks: list[dict]) -> list[str]:
    """Return human-readable failed assertions. All text checks are Unicode-safe."""
    failures: list[str] = []
    folded = stdout.casefold()
    for index, item in enumerate(checks, 1):
        kind = item.get("kind")
        if kind == "contains":
            value = str(item.get("value", ""))
            ok = value.casefold() in folded
            label = f"cần có {value!r}"
        elif kind == "not_contains":
            value = str(item.get("value", ""))
            ok = value.casefold() not in folded
            label = f"không được có {value!r}"
        elif kind == "regex":
            pattern = str(item.get("pattern", ""))
            ok = re.search(pattern, stdout, re.IGNORECASE | re.MULTILINE) is not None
            label = f"cần khớp regex {pattern!r}"
        elif kind == "regex_any":
            patterns = [str(x) for x in item.get("patterns", [])]
            ok = any(re.search(p, stdout, re.IGNORECASE | re.MULTILINE) for p in patterns)
            label = f"cần khớp ít nhất một regex trong {patterns!r}"
        elif kind == "not_regex":
            pattern = str(item.get("pattern", ""))
            ok = re.search(pattern, stdout, re.IGNORECASE | re.MULTILINE) is None
            label = f"không được khớp regex {pattern!r}"
        else:
            raise ValueError(f"Loại assertion không hỗ trợ ở check #{index}: {kind!r}")
        if not ok:
            failures.append(label)
    return failures


def run_case(root: Path, test: dict, timeout: int = 10) -> dict:
    relative = str(test["file"])
    script = _safe_repo_path(root, relative)
    if not script.is_file():
        return {"id": test.get("id", "UNKNOWN"), "file": relative,
                "status": "BLOCKED", "reason": "Không tìm thấy file bài tập."}
    env = dict(os.environ)
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    try:
        proc = subprocess.run(
            [sys.executable, "-B", str(script)], cwd=root, env=env,
            input=str(test.get("stdin", "")), capture_output=True,
            text=True, encoding="utf-8", errors="replace", timeout=timeout,
            check=False,
        )
    except subprocess.TimeoutExpired:
        return {"id": test.get("id", "UNKNOWN"), "file": relative,
                "status": "FAIL", "reason": f"Quá thời gian {timeout}s (có thể bị lặp vô hạn)."}
    except OSError as exc:
        return {"id": test.get("id", "UNKNOWN"), "file": relative,
                "status": "BLOCKED", "reason": f"Không chạy được Python: {exc}"}
    if proc.returncode != 0:
        return {"id": test.get("id", "UNKNOWN"), "file": relative,
                "status": "FAIL", "returncode": proc.returncode,
                "reason": "Chương trình kết thúc với lỗi hoặc traceback.",
                "stderr_excerpt": proc.stderr[-1200:],
                "stdout_excerpt": proc.stdout[-1200:]}
    failures = evaluate_checks(proc.stdout, test.get("checks", []))
    if failures:
        return {"id": test.get("id", "UNKNOWN"), "file": relative,
                "status": "FAIL", "reason": "; ".join(failures),
                "stdout_excerpt": proc.stdout[-1200:]}
    return {"id": test.get("id", "UNKNOWN"), "file": relative,
            "status": "PASS", "covers": test.get("covers", [])}


def load_bank(week: str, root: Path = ROOT) -> dict:
    path = (root / BANKS[week]).resolve()
    # Banks are repository-owned and always read from the active checkout.
    if not path.is_file():
        raise FileNotFoundError(path)
    bank = json.loads(path.read_text(encoding="utf-8"))
    if bank.get("week") != week or not isinstance(bank.get("tests"), list):
        raise ValueError(f"Test JSON Week {week} sai schema cơ bản.")
    if bank.get("official_score", "missing") is not None or bank.get("auto_score", "missing") is not None:
        raise ValueError("Test bank không được khai báo điểm.")
    return bank


def run_bank(week: str, root: Path = ROOT, timeout: int = 10) -> dict:
    bank = load_bank(week, root)
    results = [run_case(root, test, timeout=timeout) for test in bank["tests"]]
    passed = sum(item["status"] == "PASS" for item in results)
    failed = sum(item["status"] == "FAIL" for item in results)
    blocked = sum(item["status"] == "BLOCKED" for item in results)
    review_items = bank.get("review_items", [])
    if blocked:
        status = "BLOCKED"
    elif failed:
        status = "RETRY"
    elif review_items:
        status = "REVIEW"
    else:
        status = "PASS"
    return {
        "schema_version": "1.0", "assessment_type": "formative_self_check",
        "mode": "student", "week": week, "title": bank.get("title"),
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "status": status, "scope": bank.get("scope", {}),
        "summary": {"passed_cases": passed, "failed_cases": failed,
                    "blocked_cases": blocked, "total_cases": len(results)},
        "review_items": review_items, "results": results,
        "auto_score": None, "official_score": None,
        "note": "PASS/RETRY/REVIEW là tự kiểm trong phạm vi test; không phải điểm học phần."
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Kiểm tra JSON cho toàn bộ bài Week 03/04.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--week", choices=sorted(BANKS), help="Chạy một tuần: 03 hoặc 04.")
    group.add_argument("--all", action="store_true", help="Chạy cả Week 03 và Week 04.")
    parser.add_argument("--list", action="store_true", help="Liệt kê phạm vi, không chạy bài.")
    parser.add_argument("--acknowledge-local-code", action="store_true",
                        help="Xác nhận chỉ chạy code đáng tin trên máy cá nhân.")
    parser.add_argument("--json-out", type=Path, help="Đường dẫn báo cáo JSON (mặc định .learner-output/).")
    parser.add_argument("--timeout", type=int, default=10, help="Timeout mỗi test, mặc định 10 giây.")
    args = parser.parse_args(argv)
    weeks = sorted(BANKS) if args.all else [args.week]
    if args.list:
        for week in weeks:
            bank = load_bank(week)
            scope = bank["scope"]
            print(f"Week {week}: {scope['required_todo_count']} TODO bắt buộc; "
                  f"{len(bank['tests'])} test cases; mini-project được kiểm riêng; không chấm điểm.")
        return 0
    if not args.acknowledge_local_code:
        parser.error("Thiếu --acknowledge-local-code. Checker thực thi mã Python, không phải sandbox.")
    if args.timeout < 1 or args.timeout > 120:
        parser.error("--timeout phải từ 1 đến 120 giây.")
    all_ok = True
    for week in weeks:
        try:
            report = run_bank(week, timeout=args.timeout)
        except (OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
            print(f"[Week {week}] BLOCKED: {exc}")
            all_ok = False
            continue
        for item in report["results"]:
            print(f"[{week}] {item['status']}: {item['id']}")
            if item["status"] != "PASS":
                all_ok = False
                print(f"    {item.get('reason', '')}")
                if item.get("stdout_excerpt"):
                    print("    stdout cuối:\n" + item["stdout_excerpt"])
                if item.get("stderr_excerpt"):
                    print("    stderr cuối:\n" + item["stderr_excerpt"])
        summary = report["summary"]
        print(f"Week {week}: {report['status']} — "
              f"{summary['passed_cases']}/{summary['total_cases']} test PASS; "
              f"auto_score=null; official_score=null")
        if report.get("review_items"):
            for review in report["review_items"]:
                print(f"    REVIEW {review['id']}: {review['description']}")
        out = args.json_out
        if out is None:
            out = ROOT / ".learner-output" / f"week{week}-core.json"
        elif len(weeks) > 1:
            out = out.with_name(f"{out.stem}-week{week}{out.suffix or '.json'}")
            if not out.is_absolute():
                out = ROOT / out
        elif not out.is_absolute():
            out = ROOT / out
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Báo cáo: {out}")
        if report["status"] in ("RETRY", "BLOCKED", "REVIEW"):
            all_ok = False
    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
