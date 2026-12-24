"""Read-only R17 table/column presence and optional contract check for a migration rehearsal."""

from __future__ import annotations

import os
import sys

from sqlalchemy import UniqueConstraint, create_engine, inspect, text
from sqlalchemy.engine import Connection
from sqlalchemy.exc import SQLAlchemyError

from core.auth.r17_auth_guard import AuthBase
from core.r17_platform.db import R17Base


def missing_schema_objects(connection: Connection) -> list[str]:
    inspector = inspect(connection)
    findings = []
    visible_by_schema: dict[str | None, set[str]] = {}
    for metadata in (R17Base.metadata, AuthBase.metadata):
        for table in metadata.sorted_tables:
            if table.schema not in visible_by_schema:
                visible_by_schema[table.schema] = set(
                    inspector.get_table_names(schema=table.schema)
                )
            if table.name not in visible_by_schema[table.schema]:
                findings.append(f"missing table: {table.fullname}")
                continue
            present = {
                col["name"]
                for col in inspector.get_columns(table.name, schema=table.schema)
            }
            findings.extend(
                f"missing column: {table.fullname}.{name}"
                for name in sorted(set(table.columns.keys()) - present)
            )
    return sorted(findings)


def schema_contract_findings(connection: Connection) -> list[str]:
    """Check registered column types/nullability, PK and required unique keys.

    Extra columns/keys are not considered defects. No data is read or changed.
    This check cannot establish RLS, indexes' performance or migration history.
    """
    inspector = inspect(connection)
    findings = missing_schema_objects(connection)
    if connection.dialect.name not in {"sqlite", "postgresql"}:
        raise ValueError("unsupported contract inspection dialect")
    for metadata in (R17Base.metadata, AuthBase.metadata):
        for table in metadata.sorted_tables:
            schema = table.schema
            name = table.name
            label = table.fullname
            if not inspector.has_table(name, schema=schema):
                continue
            actual = {c["name"]: c for c in inspector.get_columns(name, schema=schema)}
            for column in table.columns:
                if column.name not in actual:
                    continue
                got = actual[column.name]
                expected_type = column.type.compile(dialect=connection.dialect).upper()
                actual_type = got["type"].compile(dialect=connection.dialect).upper()
                if actual_type != expected_type:
                    findings.append(f"type mismatch: {label}.{column.name}")
                if got["nullable"] != column.nullable:
                    findings.append(f"nullability mismatch: {label}.{column.name}")
            expected_pk = tuple(c.name for c in table.primary_key.columns)
            actual_pk = tuple(
                inspector.get_pk_constraint(name, schema=schema).get(
                    "constrained_columns"
                )
                or ()
            )
            if expected_pk != actual_pk:
                findings.append(f"primary key mismatch: {label}")
            unique_constraints = inspector.get_unique_constraints(name, schema=schema)
            for constraint in table.constraints:
                if not isinstance(constraint, UniqueConstraint):
                    continue
                cols = tuple(c.name for c in constraint.columns)
                matches = [
                    u
                    for u in unique_constraints
                    if tuple(u.get("column_names") or ()) == cols
                ]
                if not matches or (
                    constraint.name
                    and not any(u.get("name") == constraint.name for u in matches)
                ):
                    findings.append(
                        f"required unique constraint missing: {label}({','.join(cols)})"
                    )
            unique_indexes = inspector.get_indexes(name, schema=schema)
            for index in table.indexes:
                if not index.unique:
                    continue
                cols = tuple(c.name for c in index.columns)
                candidates = [
                    u
                    for u in unique_indexes
                    if u.get("unique")
                    and tuple(u.get("column_names") or ()) == cols
                    and not any(
                        v is not None
                        for k, v in u.get("dialect_options", {}).items()
                        if k.endswith("_where")
                    )
                ]
                if not candidates:
                    findings.append(
                        f"required unique index missing: {label}({','.join(cols)})"
                    )
            if connection.dialect.name == "postgresql":
                # ON CONFLICT cannot use deferrable unique constraints as arbiters.
                invalid = (
                    connection.execute(
                        text("""SELECT c.conname
                    FROM pg_catalog.pg_constraint c
                    JOIN pg_catalog.pg_class t ON t.oid=c.conrelid
                    JOIN pg_catalog.pg_namespace n ON n.oid=t.relnamespace
                    WHERE t.relname=:table AND n.nspname=COALESCE(:schema,current_schema())
                    AND c.contype IN ('p','u') AND (c.condeferrable OR NOT c.convalidated)"""),
                        {"table": name, "schema": schema},
                    )
                    .scalars()
                    .all()
                )
                for constraint_name in invalid:
                    findings.append(
                        f"non-immediate/unvalidated key: {label}.{constraint_name}"
                    )
    return sorted(set(findings))


def main() -> int:
    url = os.environ.get("R17_SCHEMA_CHECK_DSN")
    if not url:
        sys.stderr.write("Set R17_SCHEMA_CHECK_DSN to an existing database.\n")
        return 2

    try:
        engine = create_engine(url)
        try:
            with engine.connect() as connection:
                findings = (
                    schema_contract_findings(connection)
                    if os.environ.get("R17_SCHEMA_CHECK_CONTRACT") == "1"
                    else missing_schema_objects(connection)
                )
        finally:
            engine.dispose()
    except (SQLAlchemyError, ValueError, ImportError):
        # Connection errors can include DSN credentials; do not print them.
        sys.stderr.write(
            "Cannot inspect the configured database; check access and driver.\n"
        )
        return 2

    if findings:
        sys.stdout.write("\n".join(findings) + "\n")
        return 1
    if os.environ.get("R17_SCHEMA_CHECK_CONTRACT") == "1":
        sys.stdout.write(
            "Registered R17 column types, nullability and required keys match.\n"
        )
    else:
        sys.stdout.write(
            "All registered R17 foundation tables and columns are present.\n"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
