"""Run only against a disposable, empty PostgreSQL database."""

import os

from sqlalchemy import create_engine

from core.auth.r17_auth_guard import AuthBase
from core.r17_platform.db import R17Base
from scripts.ci.check_r17_schema import missing_schema_objects, schema_contract_findings


def test_postgres_contract_drift():
    engine = create_engine(os.environ["R17_DISPOSABLE_POSTGRES_DSN"])
    assert engine.dialect.name == "postgresql"
    with engine.begin() as conn:
        assert (
            conn.exec_driver_sql(
                "SELECT count(*) FROM pg_tables WHERE schemaname=current_schema()"
            ).scalar()
            == 0
        )
        R17Base.metadata.create_all(conn)
        AuthBase.metadata.create_all(conn)
        assert schema_contract_findings(conn) == []
        table = next(
            t for t in R17Base.metadata.tables.values() if "idempotency_key" in t.c
        )
        unique = next(
            c for c in table.constraints if c.__class__.__name__ == "UniqueConstraint"
        )
        conn.exec_driver_sql(
            f'ALTER TABLE "{table.name}" DROP CONSTRAINT "{unique.name}"'
        )
        conn.exec_driver_sql(
            f'ALTER TABLE "{table.name}" ADD CONSTRAINT "{unique.name}" UNIQUE (tenant_id,idempotency_key) DEFERRABLE'
        )
        conn.exec_driver_sql(
            f'ALTER TABLE "{table.name}" ALTER COLUMN version TYPE bigint'
        )
        conn.exec_driver_sql(
            f'ALTER TABLE "{table.name}" ALTER COLUMN tenant_id DROP NOT NULL'
        )
        assert missing_schema_objects(conn) == []
        findings = schema_contract_findings(conn)
        assert f"type mismatch: {table.name}.version" in findings
        assert f"nullability mismatch: {table.name}.tenant_id" in findings
        assert f"non-immediate/unvalidated key: {table.name}.{unique.name}" in findings
        conn.exec_driver_sql(
            f'ALTER TABLE "{table.name}" DROP CONSTRAINT "{unique.name}"'
        )
        findings = schema_contract_findings(conn)
        assert any(
            f.startswith(f"required unique constraint missing: {table.name}")
            for f in findings
        )
    engine.dispose()
