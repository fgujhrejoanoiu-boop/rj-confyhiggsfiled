"""Explicit operator-only PostgreSQL range/month + list/shard partition creation.

HTTP catalog routes do not invoke this module. A separately provisioned parent
must use RANGE(partition_month DATE), and writers must supply a validated
explicit SHA bucket, not native PostgreSQL hash routing.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
import hashlib
import re

from sqlalchemy import text
from sqlalchemy.engine import Engine


def _quote(value: str) -> str:
    if not re.fullmatch(r"[a-z][a-z0-9_]{0,62}", value):
        raise ValueError("Unsafe PostgreSQL identifier.")
    return '"' + value + '"'


def _name(table: str, suffix: str) -> str:
    _quote(table)
    if len(table + suffix) <= 63:
        return table + suffix
    digest = hashlib.sha256(table.encode()).hexdigest()[:12]
    return table[: 63 - len(suffix) - 13] + "_" + digest + suffix


@dataclass(frozen=True)
class PartitionLayout:
    table: str
    month_name: str
    leaf_name: str
    month_start: date
    month_end: date
    bucket: int

    def statements(self, schema: str) -> tuple[str, str]:
        q = _quote(schema) + "."
        parent, month, leaf = [
            q + _quote(v) for v in (self.table, self.month_name, self.leaf_name)
        ]
        return (
            f"CREATE TABLE {month} PARTITION OF {parent} FOR VALUES FROM ('{self.month_start}') TO ('{self.month_end}') PARTITION BY LIST (shard_bucket)",
            f"CREATE TABLE {leaf} PARTITION OF {month} FOR VALUES IN ({self.bucket})",
        )

    def preview(self):
        return "; ".join(self.statements("public")) + ";"


def build_partition_layout(table: str, month: str, bucket: int) -> PartitionLayout:
    if (
        not re.fullmatch(r"[0-9]{4}-(0[1-9]|1[0-2])", month)
        or type(bucket) is not int
        or not 0 <= bucket <= 255
    ):
        raise ValueError("Invalid month or bucket.")
    year, m = map(int, month.split("-"))
    start = date(year, m, 1)
    end = date(year + (m == 12), 1 if m == 12 else m + 1, 1)
    suffix = f"_p_{year:04d}_{m:02d}"
    return PartitionLayout(
        table,
        _name(table, suffix),
        _name(table, suffix + f"_s{bucket:03d}"),
        start,
        end,
        bucket,
    )


def ensure_partition(
    engine: Engine,
    *,
    schema: str,
    table: str,
    tenant_id: str,
    month: str,
    shard_count: int,
    allowed: frozenset[tuple[str, str, str, int]],
) -> dict:
    """Run only for explicit operator allowlist (tenant, schema, table, shard count).

    Creates no parent, never drops or alters existing tables. All DDL is
    transactional. Existing names must have the exact expected parent/key/bound.
    Physical shards can contain multiple tenants; this is not tenant authorization.
    """
    if engine.dialect.name != "postgresql":
        raise ValueError("A PostgreSQL engine is required.")
    if (
        (tenant_id, schema, table, shard_count) not in allowed
        or type(shard_count) is not int
        or not 2 <= shard_count <= 256
    ):
        raise PermissionError("Partition target is not operator-allowlisted.")
    if {item[3] for item in allowed if item[1:3] == (schema, table)} != {shard_count}:
        raise ValueError("Conflicting shard counts for the same parent.")
    _quote(schema)
    if schema.startswith("pg_") or schema == "information_schema":
        raise ValueError("System schemas are forbidden.")
    bucket = int(hashlib.sha256(tenant_id.encode()).hexdigest()[:8], 16) % shard_count
    layout = build_partition_layout(table, month, bucket)
    month_sql, leaf_sql = layout.statements(schema)

    def inspect(conn, name):
        return (
            conn.execute(
                text("""
            SELECT c.oid, c.relkind, pg_get_partkeydef(c.oid) AS key,
              pg_get_expr(c.relpartbound,c.oid) AS bound,
              ARRAY(SELECT inhparent FROM pg_inherits WHERE inhrelid=c.oid) AS parents
            FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
            WHERE n.nspname=:schema AND c.relname=:name
        """),
                {"schema": schema, "name": name},
            )
            .mappings()
            .first()
        )

    def verify(row, kind, key, bound, parent):
        if row is None or (
            row["relkind"],
            row["key"],
            row["bound"],
            list(row["parents"]),
        ) != (kind, key, bound, [parent]):
            raise RuntimeError(
                "Existing or created partition has unexpected identity, key or bound."
            )

    with engine.begin() as conn:
        conn.execute(text("SET LOCAL lock_timeout = '5s'"))
        conn.execute(text("SET LOCAL search_path = pg_catalog"))
        conn.execute(
            text("SELECT pg_advisory_xact_lock(hashtextextended(:name,0))"),
            {"name": f"r17-f17:{schema}.{table}"},
        )
        parent = inspect(conn, table)
        if (
            parent is None
            or parent["relkind"] != "p"
            or parent["key"] != "RANGE (partition_month)"
            or parent["parents"]
        ):
            raise RuntimeError(
                "Expected a separately provisioned top-level RANGE(partition_month) parent."
            )
        types = conn.execute(
            text("""
            SELECT attname, format_type(atttypid,atttypmod) FROM pg_attribute
            WHERE attrelid=:oid AND attnum>0 AND NOT attisdropped AND attname IN ('partition_month','shard_bucket')
        """),
            {"oid": parent["oid"]},
        ).all()
        if dict(types) != {"partition_month": "date", "shard_bucket": "integer"}:
            raise RuntimeError("Parent partition columns have unexpected types.")
        created = []
        month_row = inspect(conn, layout.month_name)
        if month_row is None:
            conn.execute(text(month_sql))
            created.append(layout.month_name)
            month_row = inspect(conn, layout.month_name)
        verify(
            month_row,
            "p",
            "LIST (shard_bucket)",
            f"FOR VALUES FROM ('{layout.month_start}') TO ('{layout.month_end}')",
            parent["oid"],
        )
        leaf = inspect(conn, layout.leaf_name)
        if leaf is None:
            conn.execute(text(leaf_sql))
            created.append(layout.leaf_name)
            leaf = inspect(conn, layout.leaf_name)
        verify(leaf, "r", None, f"FOR VALUES IN ({bucket})", month_row["oid"])
    return {
        "month_partition": layout.month_name,
        "leaf_partition": layout.leaf_name,
        "shard_bucket": bucket,
        "created": created,
    }
