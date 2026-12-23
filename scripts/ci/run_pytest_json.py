#!/usr/bin/env python3
"""Run pytest and emit a deterministic JSON test report for verify-pr-evidence.mjs."""

from __future__ import annotations

import argparse
import json
import pathlib
import sys
import time

import pytest


class _JsonReportPlugin:
    def __init__(self) -> None:
        self.passed = 0
        self.failed = 0
        self.skipped = 0
        self.tests: list[dict[str, object]] = []

    def pytest_runtest_logreport(self, report: pytest.TestReport) -> None:
        if report.when == "call" or (
            report.when == "setup" and report.outcome != "passed"
        ):
            outcome = report.outcome
            if outcome == "passed":
                self.passed += 1
            elif outcome == "failed":
                self.failed += 1
            elif outcome == "skipped":
                self.skipped += 1
            self.tests.append(
                {
                    "nodeid": report.nodeid,
                    "outcome": outcome,
                    "duration_sec": round(float(report.duration), 6),
                }
            )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Run pytest and emit JSON summary report."
    )
    parser.add_argument("--output", required=True, help="Output JSON report path.")
    parser.add_argument(
        "pytest_args", nargs=argparse.REMAINDER, help="Arguments passed to pytest."
    )
    args = parser.parse_args(argv)

    plugin = _JsonReportPlugin()
    pytest_args = [a for a in args.pytest_args if a != "--"]
    if "-o" not in pytest_args:
        pytest_args = ["-o", "addopts=", *pytest_args]

    started = time.monotonic()
    exit_code = int(pytest.main(pytest_args, plugins=[plugin]))
    duration = round(time.monotonic() - started, 4)

    total = plugin.passed + plugin.failed + plugin.skipped
    payload = {
        "total": total,
        "passed": plugin.passed,
        "failed": plugin.failed,
        "skipped": plugin.skipped,
        "exit_code": exit_code,
        "duration_sec": duration,
        "tests": plugin.tests,
    }
    out_path = pathlib.Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    sys.stdout.write(
        f"JSON test report written to {out_path}: total={total}, passed={plugin.passed}, failed={plugin.failed}, skipped={plugin.skipped}\n"
    )
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
