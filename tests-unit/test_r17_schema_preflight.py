from sqlalchemy import create_engine, inspect

from core.auth.r17_auth_guard import AuthBase
from core.r17_platform.db import R17Base
from scripts.ci.check_r17_schema import main, missing_schema_objects


def test_reports_existing_schema_drift_without_ddl(tmp_path) -> None:
    engine = create_engine(f"sqlite:///{tmp_path / 'legacy.db'}")
    legacy = next(iter(R17Base.metadata.tables.values()))
    with engine.begin() as connection:
        connection.exec_driver_sql(f'CREATE TABLE "{legacy.name}" (id TEXT)')
    with engine.connect() as connection:
        before = inspect(connection).get_table_names()
        findings = missing_schema_objects(connection)
        assert any(f.startswith(f"missing column: {legacy.name}.") for f in findings)
        assert any(f.startswith("missing table: ") for f in findings)
        assert inspect(connection).get_table_names() == before
        assert [
            col["name"] for col in inspect(connection).get_columns(legacy.name)
        ] == ["id"]
    engine.dispose()


def test_accepts_current_foundation_and_auth_tables(
    tmp_path, monkeypatch, capsys
) -> None:
    dsn = f"sqlite:///{tmp_path / 'current.db'}"
    engine = create_engine(dsn)
    R17Base.metadata.create_all(engine)
    AuthBase.metadata.create_all(engine)
    engine.dispose()
    monkeypatch.setenv("R17_SCHEMA_CHECK_DSN", dsn)
    assert main() == 0
    assert "tables and columns are present" in capsys.readouterr().out


def test_cli_does_not_print_connection_secrets(monkeypatch, capsys) -> None:
    monkeypatch.setenv("R17_SCHEMA_CHECK_DSN", "invalid://user:fixture-only@host")
    assert main() == 2
    output = capsys.readouterr()
    assert "fixture-only" not in output.err + output.out


def test_contract_rejects_present_but_wrong_schema(tmp_path):
    from scripts.ci.check_r17_schema import schema_contract_findings

    engine = create_engine(f"sqlite:///{tmp_path / 'wrong.db'}")
    R17Base.metadata.create_all(engine)
    AuthBase.metadata.create_all(engine)
    table = next(
        t for t in R17Base.metadata.tables.values() if "idempotency_key" in t.c
    )
    with engine.begin() as conn:
        conn.exec_driver_sql(f'DROP TABLE "{table.name}"')
        names = ", ".join(f'"{c.name}" TEXT' for c in table.columns)
        conn.exec_driver_sql(f'CREATE TABLE "{table.name}" ({names})')
        assert missing_schema_objects(conn) == []
        findings = schema_contract_findings(conn)
        assert f"type mismatch: {table.name}.version" in findings
        assert f"primary key mismatch: {table.name}" in findings
        assert any(
            f.startswith(f"required unique constraint missing: {table.name}")
            for f in findings
        )
        assert f"nullability mismatch: {table.name}.tenant_id" in findings
        assert missing_schema_objects(conn) == []
    engine.dispose()


def test_contract_clean_and_cli(tmp_path, monkeypatch, capsys):
    from scripts.ci.check_r17_schema import schema_contract_findings

    dsn = f"sqlite:///{tmp_path / 'contract.db'}"
    engine = create_engine(dsn)
    R17Base.metadata.create_all(engine)
    AuthBase.metadata.create_all(engine)
    with engine.connect() as conn:
        assert schema_contract_findings(conn) == []
    engine.dispose()
    monkeypatch.setenv("R17_SCHEMA_CHECK_DSN", dsn)
    monkeypatch.setenv("R17_SCHEMA_CHECK_CONTRACT", "1")
    assert main() == 0
    assert "required keys match" in capsys.readouterr().out
