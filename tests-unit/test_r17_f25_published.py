from concurrent.futures import ThreadPoolExecutor
import pytest
from sqlalchemy import select, update

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.feature_flags.published_flags import PublishedFlagRegistry, revisions
from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_service import (
    FeatureFlagRolloutService,
)
from core.r17_platform.db import ConflictError, R17Batch1Database

SECRET = b"disposable-flag-fixture-secret-0123456789"


def p(tenant, actor):
    return AuthenticatedPrincipal(
        tenant, actor, frozenset({"operator"}), "api_key", "fixture", "fixture"
    )


def setup(tmp_path):
    path = tmp_path / "flags.db"
    allowed = {"owner", "reader"}

    def authorize(principal, flag, action):
        return (
            principal.actor_id in allowed
            and flag == "preview"
            and (action == "evaluate" or principal.actor_id == "owner")
        )

    service = FeatureFlagRolloutService(
        R17Batch1Database.from_sqlite_path(path), signing_secret=SECRET
    )
    return (
        path,
        allowed,
        authorize,
        service.open_published_registry(authorize=authorize),
    )


def publish(registry, version, percent, kill=False, tenant="a"):
    return registry.publish(
        p(tenant, "owner"),
        "preview",
        expected_version=version,
        rollout_percent=percent,
        kill_switch=kill,
        variants=["control", "treatment"],
    )


def test_two_instances_restart_kill_and_policy_denial(tmp_path):
    path, allowed, authorize, first = setup(tmp_path)
    second = PublishedFlagRegistry(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=SECRET,
        authorize=authorize,
    )
    assert not second.evaluate(p("a", "reader"), "preview")["enabled"]
    assert publish(first, 0, 100) == 1
    result = second.evaluate(p("a", "reader"), "preview")
    assert (
        result["enabled"]
        and result["assigned_variant"] == "treatment"
        and result["policy_version"] == 1
    )
    assert result["entitlement_authority"] is False
    assert not second.evaluate(p("b", "reader"), "preview")["enabled"]
    assert publish(second, 0, 100, tenant="b") == 1
    assert publish(first, 1, 100, True) == 2
    assert second.evaluate(p("a", "reader"), "preview")["reason"] == "killed"
    assert not second.evaluate(p("a", "reader"), "preview")["enabled"]
    assert second.evaluate(p("b", "reader"), "preview")["enabled"]
    with pytest.raises(PermissionError):
        first.publish(
            p("a", "reader"),
            "preview",
            expected_version=2,
            rollout_percent=100,
            kill_switch=False,
            variants=["control", "treatment"],
        )
    allowed.remove("reader")
    with pytest.raises(PermissionError):
        second.evaluate(p("a", "reader"), "preview")


def test_conflicting_publication_and_revision_integrity(tmp_path):
    path, _, authorize, first = setup(tmp_path)
    second = PublishedFlagRegistry(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=SECRET,
        authorize=authorize,
    )
    publish(first, 0, 50)

    def race(registry):
        try:
            return publish(registry, 1, 100)
        except ConflictError:
            return "conflict"

    with ThreadPoolExecutor(max_workers=2) as executor:
        assert sorted(executor.map(race, [first, second]), key=str) == [2, "conflict"]
    with first.engine.connect() as conn:
        assert len(conn.execute(select(revisions)).all()) == 2
    with first.engine.begin() as conn:
        conn.execute(
            update(revisions).where(revisions.c.version == 2).values(rollout_percent=0)
        )
    assert not second.evaluate(p("a", "reader"), "preview")["enabled"]
    assert (
        second.evaluate(p("a", "reader"), "preview")["reason"]
        == "unavailable_or_invalid"
    )


def test_strict_inputs_and_fail_closed_database(tmp_path):
    _, _, _, registry = setup(tmp_path)
    with pytest.raises(ValueError):
        publish(registry, False, 100)
    with pytest.raises(ValueError):
        publish(registry, 0, True)
    publish(registry, 0, 100)
    with registry.engine.begin() as conn:
        revisions.drop(conn)
    assert not registry.evaluate(p("a", "reader"), "preview")["enabled"]
