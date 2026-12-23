import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validatePrBody, validateDiff, validateTestReport, runCli } from "./verify-pr-evidence.mjs";

const VALID_PR_BODY = `
## Summary
Part of #1 (R17-F01..R17-F05)

## Acceptance Evidence
| Layer | Path | Command | Result |
| --- | --- | --- | --- |
| L1 | core/ | pytest | PASS |

## Negative-Case & Before-Fix Proof
Verified 401 on spoofed headers, 403 on cross-tenant access, 409 on conflict, 429 on rate limit.

## Exact Commands & Results
pytest: 100 passed, 0 failed, 0 skipped.

## Pre-Merge Checklist
- [x] Real DB persistence
- [x] Fail-closed auth guard
`;

test("validatePrBody passes on complete valid PR body", () => {
  const errors = validatePrBody(VALID_PR_BODY);
  assert.deepEqual(errors, []);
});

test("validatePrBody fails on auto-close keyword against master tracker #1 or #2", () => {
  const bad = VALID_PR_BODY.replace("Part of #1", "Closes #1 and Fixes #2");
  const errors = validatePrBody(bad);
  assert.ok(errors.some((e) => e.includes("master tracker #1")));
  assert.ok(errors.some((e) => e.includes("master tracker #2")));
});

test("validatePrBody fails on unchecked checklist items and missing sections", () => {
  const bad = "## Summary\n- [ ] Incomplete item\n";
  const errors = validatePrBody(bad);
  assert.ok(errors.some((e) => e.includes("unchecked item")));
  assert.ok(errors.some((e) => e.includes("Missing required PR template section")));
});

test("validateDiff catches skipped tests, continue-on-error, TODOs, spoofable headers, and FNV-1a/MD5", () => {
  const badDiff = [
    "+++ b/tests-unit/test_sample.py",
    "+@pytest.mark.skip(reason='flaky')",
    "+++ b/.github/workflows/sample.yml",
    "+      continue-on-error: true",
    "+++ b/core/sample.py",
    "+# TODO: finish later",
    "+digest = hashlib.md5(b'abc').hexdigest()",
    "+++ b/api_server/routes/sample_routes.py",
    "+roles = request.headers.get('X-Actor-Roles')",
  ].join("\n");
  const errors = validateDiff(badDiff);
  assert.equal(errors.length, 5, `Expected 5 errors, got: ${errors.join(" | ")}`);
});

test("validateDiff passes on clean production diff", () => {
  const cleanDiff = [
    "+++ b/core/auth/r17_auth_guard.py",
    "+import hashlib, hmac",
    "+digest = hashlib.sha256(raw_key.encode()).hexdigest()",
    "+++ b/tests-unit/test_clean.py",
    "+def test_ok(): assert True",
  ].join("\n");
  assert.deepEqual(validateDiff(cleanDiff), []);
});

test("validateTestReport enforces non-empty 0-failed 0-skipped report", () => {
  assert.deepEqual(validateTestReport({ total: 12, passed: 12, failed: 0, skipped: 0 }), []);
  assert.ok(validateTestReport({ total: 0, passed: 0, failed: 0, skipped: 0 }).length > 0);
  assert.ok(validateTestReport({ total: 5, passed: 4, failed: 1, skipped: 0 }).length > 0);
  assert.ok(validateTestReport({ total: 5, passed: 4, failed: 0, skipped: 1 }).length > 0);
});

test("runCli fails closed with no args and passes with valid files", () => {
  assert.equal(runCli([]).ok, false);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pr-evidence-test-"));
  const prFile = path.join(tmpDir, "pr.md");
  const reportFile = path.join(tmpDir, "report.json");
  fs.writeFileSync(prFile, VALID_PR_BODY, "utf8");
  fs.writeFileSync(reportFile, JSON.stringify({ total: 10, passed: 10, failed: 0, skipped: 0 }), "utf8");
  const res = runCli(["--pr-body", prFile, "--test-report", reportFile]);
  assert.equal(res.ok, true);
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
