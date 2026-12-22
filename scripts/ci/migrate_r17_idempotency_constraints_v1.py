"""V1 PostgreSQL upgrade from legacy R17 idempotency constraint names.

Dry-run by default. Only rename verified existing constraints; no table creation,
row updates, constraint replacement or schema guessing.
"""

from __future__ import annotations

import argparse
import os
import sys
from dataclasses import dataclass

from sqlalchemy import create_engine, inspect
from sqlalchemy.engine import Connection
from sqlalchemy.exc import SQLAlchemyError

from core.auth.r17_auth_guard import AuthBase
from core.r17_platform.db import FEATURE_MODELS, R17Base

SCHEMA = "public"


class MigrationError(ValueError):
    pass


COLUMNS = ["tenant_id", "idempotency_key"]


@dataclass(frozen=True)
class Rename:
    table: str
    old: str
    new: str


def expected_names(table: str) -> tuple[str, str]:
    # PostgreSQL stores identifiers at most 63 bytes; these names are ASCII.
    return (
        f"uq_{table}_tid_idem"[:63],
        f"uq_r17_{table.rsplit('_', 1)[-1]}_tenant_idempotency",
    )


def plan_constraint(table: str, constraints: list[dict]) -> Rename | None:
    old, new = expected_names(table)
    matches = [c for c in constraints if c.get("column_names") == COLUMNS]
    if len(matches) != 1:
        raise MigrationError(
            f"{table}: expected exactly one tenant/idempotency constraint."
        )
    actual = matches[0].get("name")
    if actual == new:
        return None
    if actual != old or any(c.get("name") == new for c in constraints):
        raise MigrationError(
            f"{table}: unexpected constraint identity; inspect manually."
        )
    return Rename(table, old, new)


def plan_upgrade(connection: Connection) -> list[Rename]:
    if connection.dialect.name != "postgresql":
        raise MigrationError("This migration is PostgreSQL-only.")
    inspector = inspect(connection)
    tables = set(inspector.get_table_names(schema=SCHEMA))
    for metadata in (R17Base.metadata, AuthBase.metadata):
        for table in metadata.sorted_tables:
            if table.name not in tables:
                raise MigrationError(f"Missing table: {table.name}")
            present = {
                c["name"] for c in inspector.get_columns(table.name, schema=SCHEMA)
            }
            if set(table.columns.keys()) - present:
                raise MigrationError(f"Missing columns: {table.name}")
    plans = []
    for table in sorted(model.__tablename__ for model in FEATURE_MODELS.values()):
        rename = plan_constraint(
            table, inspector.get_unique_constraints(table, schema=SCHEMA)
        )
        if rename:
            plans.append(rename)
    return plans


def upgrade(connection: Connection, *, apply: bool = False) -> list[Rename]:
    """Caller owns a transaction; failed inspection or DDL must roll it back."""
    if connection.dialect.name != "postgresql":
        raise MigrationError("This migration is PostgreSQL-only.")
    if apply:
        connection.exec_driver_sql("SET LOCAL lock_timeout = '5s'")
        connection.exec_driver_sql("SELECT pg_advisory_xact_lock(170001)")
    plans = plan_upgrade(connection)
    if apply:
        quote = connection.dialect.identifier_preparer.quote
        for rename in plans:
            connection.exec_driver_sql(
                f"ALTER TABLE {quote(SCHEMA)}.{quote(rename.table)} RENAME CONSTRAINT {quote(rename.old)} TO {quote(rename.new)}"
            )
        if plan_upgrade(connection):
            raise MigrationError("Post-migration constraint preflight failed.")
    return plans


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Rename in one transaction; requires checked backup and maintenance window.",
    )
    args = parser.parse_args()
    url = os.environ.get("R17_SCHEMA_MIGRATION_DSN")
    if not url:
        print(
            "Set R17_SCHEMA_MIGRATION_DSN for the intended existing database.",
            file=sys.stderr,
        )
        return 2
    try:
        engine = create_engine(url)
        try:
            with engine.begin() as connection:
                if not args.apply and connection.dialect.name == "postgresql":
                    connection.exec_driver_sql("SET TRANSACTION READ ONLY")
                plans = upgrade(connection, apply=args.apply)
        finally:
            engine.dispose()
    except MigrationError as exc:
        # Only our fixed diagnostic messages contain object names, never DSN.
        print(f"Migration aborted: {exc}", file=sys.stderr)
        return 1
    except (SQLAlchemyError, ImportError, ValueError):
        print(
            "Migration aborted; check driver, database access and locks.",
            file=sys.stderr,
        )
        return 2
    print(f"{'Renamed' if args.apply else 'Would rename'} {len(plans)} constraints.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
