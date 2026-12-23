# Engineering Controls Inventory (`rj-confyhiggsfiled`)

## 1. In-Repository Automated Controls

| Control | Path | Enforcement |
| :--- | :--- | :--- |
| Hardened Two-Job Verification Gate | `.github/workflows/rj-confyhiggsfiled-verification-gate.yml` | Runs `rj-confyhiggsfiled Policy` and `rj-confyhiggsfiled Verification Gate` on every PR and `main` push; fails closed if Policy fails or any test is skipped/failed. |
| Fail-Closed PR Evidence & Diff Validator | `scripts/ci/verify-pr-evidence.mjs` | Blocks PRs missing template sections, auto-closing master trackers `#1`/`#2`, skipping tests (`skip`/`only`), reading spoofable identity headers, using non-crypto hashes (FNV-1a/MD5), or missing/failing JSON test reports. |
| Evidence Validator Regression Suite | `scripts/ci/verify-pr-evidence.test.mjs` | Verifies all positive and negative validator rules via `node --test`. |
| Pytest JSON Report Runner | `scripts/ci/run_pytest_json.py` | Runs pytest suites and emits structured JSON reports consumed by `verify-pr-evidence.mjs --test-report`. |
| Centralized Fail-Closed Auth Guard | `core/auth/r17_auth_guard.py` | Enforces real DB SHA-256 API-key lookup, HMAC-SHA256 signed sessions, validated `R17_AUTH_SIGNING_SECRET`, tenant isolation (`403`), RBAC (`403`), and `Cache-Control: no-store`. |
| PR Acceptance Template | `.github/pull_request_template.md` | Enforces Acceptance Evidence table, before-fix/negative-case proof, exact command results, 8-item checklist, and `Part of #<tracker>` rule. |
| Code Ownership Protection | `CODEOWNERS` | Requires review on `.github/workflows/`, `scripts/ci/`, `ci/`, `docs/engineering/`, `core/auth/`, `AGENTS.md`, and `CONTRIBUTING.md`. |

## 2. Host-Side Governance & Branch Protection Activation

Run from an authenticated local workstation with GitHub CLI (`gh auth login`):

```bash
# Apply branch protection ruleset on main requiring "rj-confyhiggsfiled Verification Gate"
bash ci/protect-main.sh fgujhrejoanoiu-boop/rj-confyhiggsfiled

# Install or update the pinned standing engineering governance issue
bash ci/install-standing-guide.sh fgujhrejoanoiu-boop/rj-confyhiggsfiled
```
