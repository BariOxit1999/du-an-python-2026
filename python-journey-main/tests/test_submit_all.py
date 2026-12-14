"""Tests for the orchestration logic only; never execute learner code."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from unittest.mock import patch

import pytest

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "submit_all.py"
spec = importlib.util.spec_from_file_location("submit_all", MODULE_PATH)
assert spec and spec.loader
submit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(submit)


def test_week_parser_and_rejects_paths() -> None:
    assert submit.week_list("01,02,04-06") == ["01", "02", "04", "05", "06"]
    assert submit.week_list("2,2,1") == ["01", "02"]
    for value in ("../../file", "01;rm", "00", "16", "06-04", ""):
        with pytest.raises(ValueError):
            submit.week_list(value)


def test_static_audit_must_match_all_constraints() -> None:
    bank = {
        "exercises_count": 3, "criteria_count": 10,
        "dynamic_case_count": 24, "rubric_points": 10,
        "official_score": None,
        "tasks": [{}, {}, {}],
    }
    assert submit.inspect_audit(bank) is None
    assert "dynamic_case_count" in submit.inspect_audit({**bank, "dynamic_case_count": 23})
    assert "official_score" in submit.inspect_audit({**bank, "official_score": 10})
    assert submit.inspect_audit({**bank, "tasks": []}) is not None


def test_preflight_blocks_on_audit_error() -> None:
    with patch.object(submit, "execute", return_value={
        "returncode": 2, "stdout": "", "stderr": "missing"
    }) as run:
        result = submit.preflight_week02()
    assert result["status"] == "BLOCKED"
    assert run.call_count == 1


def test_preflight_blocks_on_pytest_failure_without_running_reference() -> None:
    bank = {
        "exercises_count": 3, "criteria_count": 10,
        "dynamic_case_count": 24, "rubric_points": 10,
        "official_score": None, "tasks": [{}, {}, {}],
    }
    outputs = [
        {"returncode": 0, "stdout": json.dumps(bank), "stderr": ""},
        {"returncode": 1, "stdout": "1 failed", "stderr": ""},
    ]
    with patch.object(submit, "execute", side_effect=outputs) as run:
        result = submit.preflight_week02()
    assert result["status"] == "BLOCKED"
    assert "pytest-week02" in result["reason"]
    assert run.call_count == 2


def test_scored_week_zero_retains_score_and_null_official(tmp_path: Path) -> None:
    report = tmp_path / ".learner-output" / "submit"
    report.mkdir(parents=True)
    with patch.object(submit, "REPORT_DIR", report), patch.object(submit, "ROOT", tmp_path):
        def fake_run(_cmd: list[str], **_kwargs) -> dict:
            (report / "week01.json").write_text(json.dumps({
                "mode": "student", "auto_score": 0,
                "auto_max_points": 5, "official_score": None,
            }), encoding="utf-8")
            return {"returncode": 1, "stdout": "", "stderr": ""}
        with patch.object(submit, "execute", side_effect=fake_run):
            result = submit.assess_week("01")
    assert result["status"] == "RETRY"
    assert result["auto_score"] == 0
    assert result["auto_max_points"] == 5
    assert result["official_score"] is None


def test_stale_score_never_used(tmp_path: Path) -> None:
    report = tmp_path / ".learner-output" / "submit"
    report.mkdir(parents=True)
    (report / "week01.json").write_text(json.dumps({
        "mode": "student", "auto_score": 5,
        "auto_max_points": 5, "official_score": None,
    }), encoding="utf-8")
    with patch.object(submit, "REPORT_DIR", report), patch.object(submit, "ROOT", tmp_path):
        with patch.object(submit, "execute", return_value={
            "returncode": 2, "stdout": "", "stderr": "bad"
        }):
            result = submit.assess_week("01")
    assert result["status"] == "BLOCKED"
    assert not (report / "week01.json").exists()


def test_review_is_not_silently_retry_or_pass(tmp_path: Path) -> None:
    report = tmp_path / ".learner-output" / "submit"
    report.mkdir(parents=True)
    with patch.object(submit, "REPORT_DIR", report), patch.object(submit, "ROOT", tmp_path):
        def fake_run(_cmd: list[str], **_kwargs) -> dict:
            (report / "week02.json").write_text(json.dumps({
                "mode": "student", "auto_score": 8.5,
                "auto_max_points": 10, "official_score": None,
                "tasks": [{"criteria": [{"reason": "REVIEW: cần giảng viên duyệt"}]}],
            }), encoding="utf-8")
            return {"returncode": 1, "stdout": "", "stderr": ""}
        with patch.object(submit, "execute", side_effect=fake_run):
            result = submit.assess_week("02")
    assert result["status"] == "REVIEW"
    assert result["auto_score"] == 8.5


def test_week03_combines_core_and_practice_without_score(tmp_path: Path) -> None:
    report = tmp_path / ".learner-output" / "submit"
    report.mkdir(parents=True)
    with patch.object(submit, "REPORT_DIR", report), patch.object(submit, "ROOT", tmp_path):
        def fake_run(cmd: list[str], **_kwargs) -> dict:
            target = Path(cmd[cmd.index("--json-out") + 1])
            target.parent.mkdir(parents=True, exist_ok=True)
            if "check_week_json.py" in cmd[0]:
                payload = {"mode":"student", "status":"PASS", "auto_score":None, "official_score":None,
                           "summary":{"passed_cases":33,"total_cases":33}}
            else:
                payload = {"mode":"student", "auto_score":None,
                           "official_score":None, "status":"PASS"}
            target.write_text(json.dumps(payload), encoding="utf-8")
            return {"returncode": 0, "stdout": "", "stderr": ""}
        with patch.object(submit, "execute", side_effect=fake_run):
            result = submit.assess_week("03")
    assert result["status"] == "PASS"
    assert result["auto_score"] is None
    assert result["auto_max_points"] is None
    assert result["core_summary"]["total_cases"] == 33
    assert result["practice_status"] == "PASS"


def test_week04_ambiguity_is_review_not_a_score(tmp_path: Path) -> None:
    report = tmp_path / ".learner-output" / "submit"
    report.mkdir(parents=True)
    with patch.object(submit, "REPORT_DIR", report), patch.object(submit, "ROOT", tmp_path):
        def fake_run(cmd: list[str], **_kwargs) -> dict:
            target = Path(cmd[cmd.index("--json-out") + 1])
            target.parent.mkdir(parents=True, exist_ok=True)
            if "check_week_json.py" in cmd[0]:
                payload = {"mode":"student", "status":"REVIEW", "auto_score":None, "official_score":None,
                           "summary":{"passed_cases":12,"total_cases":12}}
            else:
                payload = {"mode":"student", "auto_score":None,
                           "official_score":None, "status":"PASS"}
            target.write_text(json.dumps(payload), encoding="utf-8")
            return {"returncode": 1 if payload["status"] == "REVIEW" else 0,
                    "stdout":"", "stderr":""}
        with patch.object(submit, "execute", side_effect=fake_run):
            result = submit.assess_week("04")
    assert result["status"] == "REVIEW"
    assert result["auto_score"] is None
    assert result["official_score"] is None


def test_html_escapes_untrusted_text() -> None:
    report = {"results": [{
        "week": "01", "status": "RETRY", "auto_score": 0,
        "auto_max_points": 5, "scope": '<script>alert("x")</script>',
    }]}
    output = submit.report_html(report)
    assert "&lt;script&gt;" in output
    assert '<script>alert("x")</script>' not in output


def test_list_never_runs_student() -> None:
    with patch.object(submit, "execute") as run:
        assert submit.main(["--list"]) == 0
    assert not run.called


def test_preflight_full_chain_with_trusted_mock_reference(tmp_path: Path) -> None:
    bank = {
        "exercises_count": 3, "criteria_count": 10,
        "dynamic_case_count": 24, "rubric_points": 10,
        "official_score": None, "tasks": [{}, {}, {}],
    }
    commands = []

    def fake_run(cmd: list[str], **_kwargs) -> dict:
        commands.append(cmd)
        if "--audit-tests" in cmd:
            return {"returncode": 0, "stdout": json.dumps(bank), "stderr": ""}
        if "--reference" in cmd:
            target = Path(cmd[cmd.index("--json-out") + 1])
            target.write_text(json.dumps({
                "mode": "reference", "auto_score": 10, "official_score": None,
            }), encoding="utf-8")
            return {"returncode": 0, "stdout": "REFERENCE: 10/10", "stderr": ""}
        return {"returncode": 0, "stdout": "25 passed in 2.1s", "stderr": ""}

    with patch.object(submit, "execute", side_effect=fake_run):
        result = submit.preflight_week02()
    assert result["status"] == "PASS"
    assert len(commands) == 4
    assert commands[0][-1] == "--audit-tests"
    assert commands[-1].count("--reference") == 1


def test_main_outputs_json_html_without_running_real_grader(tmp_path: Path) -> None:
    (tmp_path / "assessment").mkdir()
    (tmp_path / "assessment" / "__main__.py").write_text("", encoding="utf-8")
    (tmp_path / "weeks").mkdir()
    report_dir = tmp_path / ".learner-output" / "submit"

    with (patch.object(submit, "ROOT", tmp_path),
          patch.object(submit, "REPORT_DIR", report_dir),
          patch.object(submit, "preflight_week02", return_value={
              "status": "PASS", "steps": [], "reason": "trusted mock"
          }),
          patch.object(submit, "git_head", return_value=None),
          patch.object(submit, "assess_week", side_effect=lambda week, **_kwargs: {
              "week": week, "status": "PASS", "scope": "stub",
              "auto_score": 5 if week == "01" else 10,
              "auto_max_points": 5 if week == "01" else 10,
              "official_score": None,
          })):
        exit_code = submit.main(["--weeks", "01,02", "--acknowledge-local-code"])
    assert exit_code == 0
    data = json.loads((report_dir / "summary.json").read_text(encoding="utf-8"))
    assert len(data["results"]) == 2
    assert data["total_score"] is None
    assert data["official_score"] is None
    assert (report_dir / "summary.html").read_text(encoding="utf-8").startswith("<!doctype html>")
