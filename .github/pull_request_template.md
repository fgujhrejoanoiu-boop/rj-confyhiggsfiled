## Summary

- **Tracker Reference:** `Part of #1 (<FEATURE_IDs>)` or `Part of #2 (<FEATURE_IDs>)` *(NEVER use `Closes #1`, `Fixes #1`, `Closes #2`, or `Fixes #2` on master trackers)*
- **Scope:** Describe the exact 4-layer production changes (DB/Migration, Domain/Crypto, Auth/Routes, Mounted UI/Tests).

## Acceptance Evidence

| Requirement / Layer | Implementation Path | Verification Command | Result |
| :--- | :--- | :--- | :--- |
| Layer 1 (DB Models, SQL Migration, Live Repo) | | | |
| Layer 2 (Domain Logic, Real Crypto, Resilience) | | | |
| Layer 3 (Real Auth Guard, Env Secrets, Dedicated Routes) | | | |
| Layer 4 (Mounted Interactive UI & Regression Tests) | | | |

## Negative-Case & Before-Fix Proof

- Document concrete negative test cases verified (e.g., `401` on missing/spoofed headers, `403` on cross-tenant/insufficient role, `400` on invalid schema/cyclic DAG, `409` on idempotency/version conflict, `429` on rate-limit/quota exhaustion).

## Exact Commands & Results

```bash
ruff format --check core/ api_server/ tests-unit/ scripts/ci/
ruff check . --extend-exclude vendor
node --test scripts/ci/verify-pr-evidence.test.mjs
python3 scripts/ci/run_pytest_json.py --output /tmp/pytest-report.json <tests>
node scripts/ci/verify-pr-evidence.mjs --test-report /tmp/pytest-report.json
```

## Pre-Merge Checklist (Keep PR in Draft Until All 8 Are Checked)

- [x] Zero volatile in-memory runtime adapters inside production API routes (real DB repositories wired)
- [x] Zero spoofable identity/role headers (`x-tenant-id`, `x-actor-id`, `x-actor-roles`, `x-actor-permissions`) trusted for auth
- [x] Zero hardcoded signing secrets or non-cryptographic placeholder hashes (FNV-1a, MD5)
- [x] Zero modifications to `comfy/` or `api_server/routes/internal/`
- [x] Dedicated Pydantic-validated REST routes plus exact roadmap slug aliases implemented
- [x] Mounted interactive CRUD web console page wired via authenticated `fetch()`
- [x] Positive and negative tests pass 100% (`0` failed, `0` skipped) with JSON report verified
- [x] Commit messages and PR description use `Part of #<tracker>` (never `Closes`/`Fixes` on master trackers `#1`/`#2`)
