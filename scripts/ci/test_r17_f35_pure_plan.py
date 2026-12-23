from concurrent.futures import ThreadPoolExecutor

import pytest
from sqlalchemy import update

from core.autonomous_v2.pure_plan import PurePlanWorker, results
from core.autonomous_v2.self_optimizing_autonomous_domain_agent_v2_adapter import (
    validate_agent_plan_dag,
)
from core.autonomous_v2.self_optimizing_autonomous_domain_agent_v2_service import (
    AutonomousAgentV2Service,
)
from core.r17_platform.db import R17Batch1Database


def test_exact_dag():
    assert validate_agent_plan_dag(["a", "b"], [("a", "b")]) == ["a", "b"]
    for steps, edges in [
        (["a", "a"], []),
        (["a"], [("a", "b")]),
        (["a", "b"], [("a", "b"), ("a", "b")]),
        (["a", "b"], [("a", "b"), ("b", "a")]),
    ]:
        with pytest.raises(ValueError):
            validate_agent_plan_dag(steps, edges)


def test_pure_plan_receipt(tmp_path):
    db = R17Batch1Database.from_sqlite_path(tmp_path / "plan.db")
    svc = AutonomousAgentV2Service(db, signing_secret=b"fixture" * 8)
    row, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="plan",
        raw_payload={
            "goal_id": "fixture",
            "plan_steps": ["a", "b", "total"],
            "step_edges": [["a", "total"], ["b", "total"]],
            "max_iterations": 3,
        },
    )
    run = row["id"]
    permitted = True

    def policy(t, a, r, v, p, d):
        return permitted and (t, a, r, v, p) == (
            "a",
            "alice",
            run,
            1,
            row["payload"]["plan_digest"],
        )

    secret = b"test-key" * 8
    worker = PurePlanWorker(svc.repo, secret=secret, authorize=policy)
    recipe = {
        "a": {"op": "literal", "value": 20},
        "b": {"op": "literal", "value": 22},
        "total": {"op": "sum"},
    }
    kw = dict(tenant="a", actor="alice", run=run, version=1, recipe=recipe)
    with pytest.raises(ValueError):
        worker.evaluate(**(kw | {"recipe": recipe | {"total": {"op": "shell"}}}))
    with ThreadPoolExecutor(2) as pool:
        got = list(pool.map(lambda _: worker.evaluate(**kw), range(2)))
    assert sorted(x["replay"] for x in got) == [False, True]
    assert got[0]["checkpoints"][-1] == {"step": "total", "value": 42}
    print("Pure plan fixture elapsed ms:", got[0]["elapsed_ms"])  # noqa: T201
    assert (
        svc.get(tenant_id="a", resource_id=run)["payload"]["execution_started"] is False
    )
    reopened_service = AutonomousAgentV2Service(
        R17Batch1Database.from_sqlite_path(tmp_path / "plan.db"),
        signing_secret=b"fixture" * 8,
    )
    reopened = PurePlanWorker(reopened_service.repo, secret=secret, authorize=policy)
    assert reopened.evaluate(**kw)["replay"] is True
    with pytest.raises(ValueError, match="another recipe"):
        reopened.evaluate(
            **(kw | {"recipe": recipe | {"a": {"op": "literal", "value": 21}}})
        )
    for change in [{"tenant": "b"}, {"actor": "mallory"}, {"version": 2}]:
        with pytest.raises(PermissionError):
            reopened.evaluate(**(kw | change))
    permitted = False
    with pytest.raises(PermissionError):
        reopened.evaluate(**kw)
    permitted = True
    with db.engine.begin() as conn:
        conn.execute(update(results).values(receipt="{}"))
    with pytest.raises(ValueError, match="integrity"):
        reopened.evaluate(**kw)
    svc.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=run,
        raw_payload={"expected_version": 1, "status": "halted"},
    )
    with pytest.raises(PermissionError):
        reopened.evaluate(**kw)
