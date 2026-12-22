"""Read-only R17 table and column presence check for a migration rehearsal."""

from __future__ import annotations

import os
import sys

from sqlalchemy import create_engine, inspect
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


def main() -> int:
    url = os.environ.get("R17_SCHEMA_CHECK_DSN")
    if not url:
        sys.stderr.write("Set R17_SCHEMA_CHECK_DSN to an existing database.\n")
        return 2

    try:
        engine = create_engine(url)
        try:
            with engine.connect() as connection:
                findings = missing_schema_objects(connection)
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
    sys.stdout.write("All registered R17 foundation tables and columns are present.\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
