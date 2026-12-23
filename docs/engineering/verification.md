# Engineering Verification Standard (`rj-confyhiggsfiled`)

This document defines the mandatory local and CI verification baseline for all `rj-confyhiggsfiled` pull requests and feature batches (`R17-F01` through `R17-F80`).

## 1. Mandatory 4-Layer 100% Production Completion Checklist

No feature may be marked complete until all four vertical layers are implemented, wired, and verified:

1. **Layer 1 — Real Persistence, SQL Migration & Live ORM Repositories**
   - Normalized SQLAlchemy models with primary keys and composite tenant-scoped indexes.
   - Exact SQL migration file under `alembic_db/migrations/` using `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS`.
   - Live SQLAlchemy/SQLite repository classes executing real database queries (`SELECT`, `INSERT`, `UPDATE`, soft `DELETE`). Zero volatile in-memory `dict`/`list` runtime adapters inside production API routes.
   - Never modify `comfy/` or `api_server/routes/internal/`.

2. **Layer 2 — Complete Domain Logic, Real Cryptography & Resilience**
   - Standard cryptographic primitives only (`hashlib.sha256`, `hmac` with `hmac.compare_digest`, `PBKDF2-HMAC` / `AES-256-GCM`). Zero FNV-1a, MD5, or toy hashes.
   - Strict per-tenant composite isolation (`(tenant_id, resource_id)`), per-tenant sliding-window circuit breakers (`5` failures / `30s` open), per-tenant adaptive token-bucket rate limiters (`429`), `Idempotency-Key` deduplication (`409` on payload conflict), optimistic locking (`expected_version` -> `409`), immutable usage ledgers, cascading soft-deletes preventing resurrection, Kahn topological DAG cycle checks, and CloudEvents 1.0 + SSE/WS streaming where specified.

3. **Layer 3 — Real Server-Side Auth, Validated Env Secrets & Dedicated Pydantic REST Routes**
   - All production routes authenticate via `core/auth/r17_auth_guard.py` backed by real database API-key SHA-256 `lookup_hash` lookup and HMAC-SHA256 signed session verification using validated `R17_AUTH_SIGNING_SECRET` (zero hardcoded secrets, zero spoofable `x-tenant-id`/`x-actor-id`/`x-actor-roles`/`x-actor-permissions` trust).
   - Dedicated Pydantic-validated `aiohttp` route per feature PLUS exact roadmap slug alias routes.
   - Fail-closed status codes: `400`, `401`, `403`, `409`, `429`, `200`/`201`, with `Cache-Control: no-store`.

4. **Layer 4 — Mounted Interactive CRUD Web Console UI & Regression Tests**
   - Mounted interactive HTML/JS CRUD console page under `api_server/web_console/` wired into `server.py` via authenticated `fetch()` (loading, empty, error, degraded, success states).
   - Positive and negative `pytest` regression suites covering live DB repositories, real auth guard, every HTTP error/success code, security invariants, and `>=85%` coverage.

## 2. Exact Local & CI Verification Commands

```bash
# 1. Code formatting & linting (0 errors, 0 warnings)
ruff format --check core/ api_server/ tests-unit/ scripts/ci/
ruff check . --extend-exclude vendor

# 2. PR evidence & diff validator unit tests
node --test scripts/ci/verify-pr-evidence.test.mjs

# 3. Full automated test suite emitting JSON report (0 failed, 0 skipped)
python3 scripts/ci/run_pytest_json.py \
  --output /tmp/pytest-report.json \
  tests-unit/test_r17_auth_guard.py

# 4. Fail-closed PR evidence & test-report verification gate
node scripts/ci/verify-pr-evidence.mjs \
  --test-report /tmp/pytest-report.json

# 5. Diff hygiene check
git diff --cached --check
```

## 3. Master Tracker Safety Rule

Issues `#1` (`R17-F01`–`R17-F40`) and `#2` (`R17-F41`–`R17-F80`) are multi-feature Master Trackers. **NEVER** write `Closes #1`, `Fixes #1`, `Resolves #1`, `Closes #2`, `Fixes #2`, or `Resolves #2` in any commit message or PR description. Always reference `Part of #1 (<FEATURE_IDs>)` or `Part of #2 (<FEATURE_IDs>)`.
