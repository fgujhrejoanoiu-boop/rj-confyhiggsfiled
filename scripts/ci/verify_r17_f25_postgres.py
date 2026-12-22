"""Rehearse the registry migration against an explicitly disposable PostgreSQL DB."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os

from sqlalchemy import select
from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.feature_flags.published_flags import PublishedFlagRegistry, revisions
from core.r17_platform.db import ConflictError, R17Batch1Database


def main():
    dsn = os.environ["R17_F25_DISPOSABLE_PG_DSN"]
    if os.environ.get("R17_F25_CONFIRM_DISPOSABLE") != "yes":
        raise ValueError("Require explicitly confirmed disposable test database")
    db = R17Batch1Database(dsn)
    with db.engine.begin() as conn:
        for statement in (
            Path("alembic_db/migrations/r17_f25_published_flags.sql")
            .read_text()
            .split(";")
        ):
            if statement.strip():
                conn.exec_driver_sql(statement)
    key = os.urandom(32)

    def auth(p, flag, action):
        return flag == "testflag" and p.actor_id == "fixture"

    a = PublishedFlagRegistry(db, signing_secret=key, authorize=auth)
    b = PublishedFlagRegistry(
        R17Batch1Database(dsn), signing_secret=key, authorize=auth
    )
    p = AuthenticatedPrincipal(
        "tenant-a", "fixture", frozenset({"operator"}), "api_key", "fixture", "fixture"
    )
    other = AuthenticatedPrincipal(
        "tenant-b", "fixture", frozenset({"operator"}), "api_key", "fixture", "fixture"
    )

    def publish(reg, version, kill):
        return reg.publish(
            p,
            "testflag",
            expected_version=version,
            rollout_percent=100,
            kill_switch=kill,
            variants=["control", "treatment"],
        )

    assert publish(a, 0, False) == 1 and b.evaluate(p, "testflag")["enabled"]
    assert not b.evaluate(other, "testflag")["enabled"]

    def race(reg):
        try:
            return publish(reg, 1, True)
        except ConflictError:
            return "conflict"

    with ThreadPoolExecutor(max_workers=2) as executor:
        assert sorted(executor.map(race, [a, b]), key=str) == [2, "conflict"]
    assert (
        a.evaluate(p, "testflag")["reason"] == "killed"
        and not b.evaluate(p, "testflag")["enabled"]
    )
    with db.engine.connect() as conn:
        assert len(conn.execute(select(revisions)).all()) == 2


if __name__ == "__main__":
    main()
