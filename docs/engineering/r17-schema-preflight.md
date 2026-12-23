# R17 migration rehearsal: schema presence check

Set `R17_SCHEMA_CHECK_DSN` through your environment with a read-only role on an
existing staging copy. Use the same schema search path as the target application.
From the repository root, run:

```sh
python -m scripts.ci.check_r17_schema
```

Exit 0 means the tables and columns registered in the foundation and auth
metadata are visible. Exit 1 lists missing objects. Exit 2 means the check
could not run. Do not include credentials in logs or issue reports.

This check emits no DDL and reads no application records. Use it before and
after the versioned migration rehearsal; do not use startup `create_all` as
a substitute for an upgrade. Separately verify types, constraints, indexes,
feature-specific tables not registered by the foundation, data preservation,
and backup/restore. A successful presence check does not certify an upgrade.

## Optional strict contract check

Set `R17_SCHEMA_CHECK_CONTRACT=1` with the existing DSN for a read-only
SQLite/PostgreSQL contract inspection. Registered column types, nullability,
primary keys, named unique constraints and required non-partial unique indexes
must match; PostgreSQL deferrable or unvalidated PK/unique constraints are
reported, since conflict arbitration cannot rely on them. The existing default
presence-only command remains compatible. Exit 1 reports findings, exit 2
indicates unsupported dialect or inspection error without DSN details.
No rows or schema are modified. This does not verify RLS, full migration history,
additional objects/defaults, index performance or production safety.
Run `R17_DISPOSABLE_POSTGRES_DSN=postgresql+psycopg://... python -m pytest -q scripts/ci/test_r17_schema_contract_postgres.py`
only on a dedicated empty disposable database; the test creates tables and
deliberately alters constraints/types to demonstrate detection.
