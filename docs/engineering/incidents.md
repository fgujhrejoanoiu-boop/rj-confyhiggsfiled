# Engineering Incidents & Root-Cause Catalog (`rj-confyhiggsfiled`)

This catalog documents concrete architectural, security, and CI defects uncovered during the Phase 0 repository and PR audit (`main` @ `0c6f92d2c69fc04bb4104e96e4b02d4531d3d844`, Open PRs `#3`–`#8`, Issues `#1`–`#2`), along with permanent prevention controls.

## INC-001: Shared-File Merge-Conflict Clusters Across Open PRs (`#3`–`#8`)
- **Affected Files:** `server.py` (PR `#6`, PR `#7`, PR `#8`), `nodes.py` (PR `#4`, PR `#5`, PR `#8`).
- **Root Cause:** Multiple feature PRs independently patched core entrypoint files (`server.py`, `nodes.py`) with inline route/node wiring rather than registering through a consolidated v2 route registry (`api_server/routes/__init__.py`).
- **Permanent Control:** All `R17` v2 routes register through dedicated modules under `api_server/routes/` wired cleanly via a single registry helper in `api_server/routes/__init__.py` invoked once from `server.py`.

## INC-002: `AGENTS.md` Boundary Violation (`comfy/` Modifications in PRs `#3` and `#5`)
- **Affected Files:** `comfy/auto_graph.py` (PR `#3`), `comfy/ldm/arcface.py` and `comfy/ldm/faceid.py` (PR `#5`).
- **Root Cause:** Feature PRs placed workflow/governance/application logic inside `comfy/`, violating the repository architectural boundary reserving `comfy/` strictly for model implementations and tensor/inference primitives.
- **Permanent Control:** All `R17` feature modules live strictly under `core/` and `api_server/routes/`. `scripts/ci/verify-pr-evidence.mjs` audits diffs against forbidden paths and shortcuts.

## INC-003: Spoofable Raw Identity & Role Headers in API Handlers
- **Affected Surface:** Early `R17-F01` prototype routes accepted unverified `X-Tenant-Id`, `X-Principal-Id`, and `X-Roles` headers directly for tenant isolation and RBAC decisions.
- **Root Cause:** Missing centralized server-side authentication middleware backed by persisted API keys and signed session tokens.
- **Permanent Control:** Implemented `core/auth/r17_auth_guard.py` backed by SQLite/SQLAlchemy tables (`r17_auth_api_keys`, `r17_auth_sessions`, `r17_auth_memberships`) using SHA-256 `lookup_hash` API key verification and HMAC-SHA256 signed sessions with validated `R17_AUTH_SIGNING_SECRET`. `scripts/ci/verify-pr-evidence.mjs` fails closed if added API handlers read spoofable identity/role headers directly.

## INC-004: Unsafe `pull_request_target` Workflows in `.github/workflows/`
- **Affected Files:** `.github/workflows/api-node-template.yml`, `.github/workflows/cla.yml`, `.github/workflows/pullrequest-ci-run.yml`.
- **Root Cause:** Legacy upstream workflows trigger on `pull_request_target`, which carries elevated token risk and can fail with `startup_failure` on forked or restricted PRs.
- **Permanent Control:** Added hardened read-only two-job `.github/workflows/rj-confyhiggsfiled-verification-gate.yml` triggered strictly on `pull_request`, `push`, and `workflow_dispatch` with top-level `permissions: contents: read`, commit-SHA-pinned actions, and `step-security/harden-runner`.

## INC-005: Missing Mounted Interactive Web Console UI for `R17` APIs
- **Affected Surface:** Backend-only v2 API endpoints lacked a mounted interactive CRUD interface in the application router.
- **Root Cause:** Feature work stopped at REST routes without mounting a real interactive console under `api_server/web_console/` wired into `server.py`.
- **Permanent Control:** Every 5-feature production batch mounts an interactive CRUD console page under `/console/r17/batch-<N>` wired via authenticated `fetch()` with loading, empty, error, degraded, and success states.

## INC-006: Hardcoded Signing Secrets & In-Memory Runtime State Risks
- **Affected Surface:** Prototypes using volatile in-memory dictionaries/maps or fallback signing secrets in production handlers.
- **Root Cause:** Shortcut adapters bypassed real SQL persistence and environment secret validation.
- **Permanent Control:** Mandatory Layer 1 SQL migrations (`alembic_db/migrations/`) + live SQLAlchemy repositories and Layer 3 fail-closed `R17_AUTH_SIGNING_SECRET` validation (`>=32` bytes, zero default fallback in production).
