# R17-F17 operator-only PostgreSQL partition lifecycle

The catalog HTTP entry points remain planning-only. A native PostgreSQL HASH
partition does not use the adapter's SHA-256 modulo calculation. The new layout
instead requires a separately provisioned root partitioned by RANGE
(partition_month DATE), with shard_bucket INTEGER. Each month is a date range
and partitions by LIST(shard_bucket). Each leaf holds one explicit SHA bucket.
The trusted writer must compute and enforce the same bucket and route only
authorized tenant data. Multiple tenants can share a physical bucket; this is
not RLS or tenancy isolation. A bucket count is stable for each configured
parent; a rebalance needs an explicit separate migration.

The internal ensure_partition function takes an existing PostgreSQL engine and
operator-owned exact allowlist of (tenant, schema, parent, shard_count). It is
not connected to the public route. It uses a transaction, bounded lock wait
and parent-scoped advisory lock; validates root types/key, inspects exact parent,
bound and key for any same-named partition; creates only missing month/leaf
relations and never drops or silently accepts unrelated tables. Deployment must
grant only the operator role necessary DDL privileges and provision the parent
and writer policy first. The display preview assumes public schema; executor
uses its independently configured schema. Do not copy preview into production.

Backup prefixes include a tenant digest but no backup/restore is performed;
export must be tenant-filtered, encrypted and separately authorized. No active
partition or backup completion can be claimed from the public status update.
Storage performance measurements are submitted, not independently verified.

Rehearsal uses a newly created throwaway local PostgreSQL instance. Install
pgserver and psycopg[binary] in a test environment and run:
```sh
PYTHONPATH=. python scripts/ci/rehearse_r17_f17_partitions.py
```
The script tests concurrent creation, idempotent repeat, year rollover,
actual row routing, allowlist refusal, and transactional rollback for a
conflicting same-name relation. No live database, RLS, object store,
retention or backup-restore validation is implied.
