# Standing Engineering Governance & 100% Production Verification Guide

All contributions to `rj-confyhiggsfiled` (human and automated) MUST comply with:

1. **Exact 100% 4-Layer Production Standard** (`docs/engineering/verification.md`):
   - Layer 1: Normalized SQLAlchemy models + SQL `IF NOT EXISTS` migration + live DB repositories (zero in-memory runtime adapters).
   - Layer 2: Real cryptography (`SHA-256`, `HMAC-SHA256`, `AES-256-GCM` / `PBKDF2-HMAC`, `hmac.compare_digest`), per-tenant isolation, circuit breakers, rate limiters, optimistic locking, and idempotency.
   - Layer 3: Real server-side auth via `core/auth/r17_auth_guard.py` + validated `R17_AUTH_SIGNING_SECRET` + dedicated Pydantic-validated REST routes + roadmap slug aliases.
   - Layer 4: Mounted interactive CRUD web console UI + 100% passing positive and negative pytest suites with JSON report verification.
2. **Master Tracker Safety**: Always use `Part of #1 (<FEATURE_IDs>)` or `Part of #2 (<FEATURE_IDs>)`. Never write `Closes #1` or `Closes #2`.
3. **Required Status Check**: `rj-confyhiggsfiled Verification Gate` must pass with 0 errors, 0 warnings, 0 skipped tests.
