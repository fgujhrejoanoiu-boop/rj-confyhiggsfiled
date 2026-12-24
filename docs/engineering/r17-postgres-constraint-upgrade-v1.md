# R17 PostgreSQL idempotency constraint upgrade v1

## Scope and operator procedure

This migration covers the original R17 foundation `5b0ae014d398ae9d68b3e6c57d8a4c26314a5284` to the current short idempotency constraint names. It renames existing UNIQUE constraints on (tenant_id, idempotency_key), preserving their backing indexes and data. It does **not** create missing tables, repair arbitrary schema drift, normalize JSON payloads, add RLS, or migrate application data to another database. It is deliberately limited to PostgreSQL's public schema.

Before applying:

1. Stop concurrent application writers in a maintenance window; take a consistent backup and verify that it can be restored to an independent database. Do not run this against an unknown schema.
2. Point `R17_SCHEMA_CHECK_DSN` and `R17_SCHEMA_MIGRATION_DSN` at the intended database using the supported SQLAlchemy PostgreSQL driver (credentials are never supplied as command-line arguments). First run:
   ```sh
   python -m scripts.ci.check_r17_schema
   python -m scripts.ci.migrate_r17_idempotency_constraints_v1
   ```
   The first command checks table/column presence. The second is read-only: it validates all registered feature and auth tables/columns and requires exactly one expected tenant/idempotency constraint per feature table. Existing current constraints are no-ops. Unexpected names, columns, or duplicate constraints abort.
3. Review the plan on a restored copy before applying to the maintenance database:
   ```sh
   python -m scripts.ci.migrate_r17_idempotency_constraints_v1 --apply
   python -m scripts.ci.migrate_r17_idempotency_constraints_v1
   python -m scripts.ci.check_r17_schema
   ```
   Apply runs in one transaction, with a migration advisory lock and a five-second lock timeout. A failed rename or postflight check rolls back all renames. The repeated dry-run must report zero pending renames. Recheck tenant data, authentication, audit, usage and replay before restarting writers.

The rollback strategy is the independently verified pre-upgrade backup, not an untested reverse rename. This narrow migration does not establish production safety on other schema versions or database configurations.

## Disposable rehearsal, 2026-12-22

- PostgreSQL 16.2, fresh loopback-only disposable cluster. No production data, credentials, or infrastructure.
- Created the old schema from the exact pinned old SQLAlchemy metadata. Its sole identifier exceeding PostgreSQL's 63-byte limit was F40's original constraint (SQLAlchemy rejects its DDL before creation). The fixture used the PostgreSQL-truncated identifier **only for that constraint**, modeling an existing manually installed legacy schema; all other old metadata and old repository code were unchanged. This is not evidence that the original unmodified ORM can create a fresh PostgreSQL database.
- Inserted old-code synthetic records in all 80 feature tables, one second-tenant record, one versioned update, audit events, usage rows and one synthetic API key: 245 rows across the registered tables.
- Old schema table/column preflight passed; migration preflight found 80 legacy constraints. `pg_dump -Fc` / `pg_restore --exit-on-error` pre-upgrade copy matched every table's row count and sorted JSON SHA-256. In that restored disposable clone, deliberately renamed one constraint to an unexpected name: the migration aborted, and none of the other 79 were renamed.
- On the original disposable database, applied all 80 renames, checked zero pending on repeated apply, and verified exact before/after per-table row counts and SHA-256 equality, including auth/audit/usage.
- Replayed all 80 old idempotency keys without new rows or usage, verified cross-tenant reads denied and old API key lookup retained. Rejected stale version 1 and persisted version 3 with a continuous three-checkpoint audit chain.
- Dumped the upgraded database and restored it separately; all row hashes matched, table/column preflight passed and no renames were pending.
- This is a real narrow schema upgrade and restoration rehearsal, not a clean install-only claim. Full production migration, RLS, locking under load and all hosted checks remain open.
