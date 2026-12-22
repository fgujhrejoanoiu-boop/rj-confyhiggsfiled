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
