"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F13."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f13_routes import (
    build_f13_runtime,
    register_r17_f13_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f13-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r03-cloudevents-durable-workflow-bridge"
SHORT_PREFIX = "/api/v2/r17/cloudevents-bridge"
CREATE_PAYLOAD = {
    "workflow_name": "render-pipeline",
    "event_type": "com.atelier.r17.r03_cloudevents_durable_workflow_bridge.v1",
    "target_webhook_url": "https://hooks.example.com/r03",
    "steps": [
        {"step_id": "s1", "depends_on": [], "action": "prepare"},
        {"step_id": "s2", "depends_on": ["s1"], "action": "dispatch"},
    ],
    "event_data": {"job": "j-1"},
    "max_retries": 3,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "dlq",
    "delivery_note": "operator hold",
}


@pytest.mark.asyncio
async def test_f13_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    dispatcher_calls = []

    def dispatcher(event):
        dispatcher_calls.append(event)
        return {}

    runtime = build_f13_runtime(
        db_path=tmp_path / "f13_api.db", env=env, pool_fn=dispatcher
    )

    token_a, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="actor-a", roles=["operator"]
    )
    token_b, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-b", actor_id="actor-b", roles=["operator"]
    )
    token_ro, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="viewer-a", roles=["viewer"]
    )

    app = web.Application()
    register_r17_f13_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f13")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F13" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f13",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f13",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f13",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f13",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F13"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f13",
            },
        )
        assert replayed.status == 200
        replayed_data = await replayed.json()
        assert replayed_data["id"] == rid
        assert replayed_data["idempotent_replay"] is True
        assert created_data["status"] == replayed_data["status"] == "enqueued"
        assert (
            created_data["payload"]["cloudevent"]
            == replayed_data["payload"]["cloudevent"]
        )
        assert dispatcher_calls == []

        listed = await client.get(SHORT_PREFIX, headers={"X-API-Key": token_a})
        assert listed.status == 200
        assert any(item["id"] == rid for item in (await listed.json())["items"])

        fetched = await client.get(
            f"{SHORT_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert fetched.status == 200

        idor = await client.get(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_b}
        )
        assert idor.status == 404

        healthz = await client.get(
            f"{SHORT_PREFIX}/healthz", headers={"X-API-Key": token_a}
        )
        assert healthz.status == 200

        verified = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_a}
        )
        assert verified.status == 200

        sse = await client.get(
            f"{ROADMAP_PREFIX}/{rid}/stream", headers={"X-API-Key": token_a}
        )
        assert sse.status == 200
        assert "text/event-stream" in sse.headers.get("Content-Type", "")
        assert "com.atelier.r17." in await sse.text()

        unconfirmed_ack = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "acked"},
            headers={"X-API-Key": token_a},
        )
        assert unconfirmed_ack.status == 409

        patched = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json=PATCH_PAYLOAD,
            headers={"X-API-Key": token_a},
        )
        assert patched.status == 200
        assert (await patched.json())["version"] == 2

        stale = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json=PATCH_PAYLOAD,
            headers={"X-API-Key": token_a},
        )
        assert stale.status == 409

        deleted = await client.delete(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert deleted.status == 200

        gone = await client.get(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert gone.status == 404


@pytest.mark.asyncio
async def test_f13_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f13_runtime(db_path=tmp_path / "f13_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f13_routes(app, runtime)
    rl_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        first = await client.post(
            SHORT_PREFIX,
            json=rl_body,
            headers={
                "Authorization": f"Bearer {session_token}",
                "Idempotency-Key": "rl-1",
            },
        )
        assert first.status == 201
        second = await client.post(
            SHORT_PREFIX,
            json=rl_body,
            headers={
                "Authorization": f"Bearer {session_token}",
                "Idempotency-Key": "rl-2",
            },
        )
        assert second.status == 429
        assert second.headers.get("Cache-Control") == "no-store"


def _receipt(event):
    return {
        "accepted": True,
        "event_id": event["cloudevent"]["id"],
        "outbox_digest": event["outbox_digest"],
        "lease_token": event["lease_token"],
    }


def test_f13_worker_allowlist_retry_and_ack(tmp_path):
    from core.r17_platform.db import ConflictError
    from core.cloudevents_bridge import CloudEventsDurableWorkflowBridgeService
    from core.r17_platform.db import R17Batch1Database

    clock = [100.0]
    calls = []

    def transport(event):
        calls.append(event)
        return {} if len(calls) == 1 else _receipt(event)

    db = R17Batch1Database.from_sqlite_path(tmp_path / "worker.db")
    svc = CloudEventsDurableWorkflowBridgeService(
        db,
        signing_secret=TEST_SECRET.encode(),
        pool_fn=transport,
        allowed_targets={"a": frozenset([CREATE_PAYLOAD["target_webhook_url"]])},
        clock=lambda: clock[0],
    )
    body = dict(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="one",
        raw_payload=CREATE_PAYLOAD,
    )
    first, _ = svc.create_or_replay(**body)
    assert not calls and first["signed_plan_valid"]
    assert svc.create_or_replay(**body)[1]
    assert (
        svc.deliver_once(tenant_id="b", resource_id=first["id"], worker_id="worker")
        is None
    )
    result = svc.deliver_once(
        tenant_id="a", resource_id=first["id"], worker_id="worker"
    )
    assert (
        result["status"] == "enqueued" and result["payload"]["delivery_attempts"] == 1
    )
    assert (
        svc.deliver_once(tenant_id="a", resource_id=first["id"], worker_id="worker")
        is None
    )
    clock[0] += 1
    result = svc.poll_ready(tenant_id="a", worker_id="worker")[0]
    assert result["status"] == "acked" and result["payload"]["delivery_attempts"] == 2
    assert not result["payload"]["delivery_verified"]
    assert calls[0]["idempotency_key"] == calls[1]["idempotency_key"]
    assert calls[0]["lease_token"] != calls[1]["lease_token"]
    assert svc.poll_ready(tenant_id="a", worker_id="worker") == []
    assert svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
    with pytest.raises(ConflictError):
        svc.update_optimistic(
            tenant_id="a",
            actor_id="actor",
            resource_id=first["id"],
            raw_payload={"expected_version": result["version"], "status": "enqueued"},
        )


def test_f13_lease_recovery_and_exhaustion(tmp_path):
    from core.cloudevents_bridge import CloudEventsDurableWorkflowBridgeService
    from core.r17_platform.db import R17Batch1Database

    now = [100.0]
    calls = []

    def transport(event):
        calls.append(event)
        return {"accepted": True, "event_id": "wrong"}

    db = R17Batch1Database.from_sqlite_path(tmp_path / "recovery.db")
    kwargs = dict(
        signing_secret=TEST_SECRET.encode(),
        pool_fn=transport,
        allowed_targets={"a": frozenset([CREATE_PAYLOAD["target_webhook_url"]])},
        clock=lambda: now[0],
    )
    svc = CloudEventsDurableWorkflowBridgeService(db, **kwargs)
    first, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="one",
        raw_payload={**CREATE_PAYLOAD, "max_retries": 1},
    )
    claim = svc.claim_delivery(
        tenant_id="a", resource_id=first["id"], worker_id="dead", lease_seconds=5
    )
    assert claim.status == "delivering"
    db.engine.dispose()
    restarted = CloudEventsDurableWorkflowBridgeService(
        R17Batch1Database.from_sqlite_path(tmp_path / "recovery.db"), **kwargs
    )
    assert (
        restarted.deliver_once(tenant_id="a", resource_id=first["id"], worker_id="new")
        is None
    )
    now[0] += 5
    failed = restarted.deliver_once(
        tenant_id="a", resource_id=first["id"], worker_id="new"
    )
    assert (
        failed["status"] == "dlq"
        and len(calls) == 1
        and failed["payload"]["delivery_attempts"] == 2
    )
    assert calls[0]["idempotency_key"] == claim.payload["cloudevent"]["id"]
    assert restarted.poll_ready(tenant_id="a", worker_id="new") == []


def test_f13_unlisted_or_tampered_target_never_dispatched(tmp_path):
    from core.cloudevents_bridge import CloudEventsDurableWorkflowBridgeService
    from core.r17_platform.db import R17Batch1Database

    calls = []
    db = R17Batch1Database.from_sqlite_path(tmp_path / "blocked.db")
    svc = CloudEventsDurableWorkflowBridgeService(
        db, signing_secret=TEST_SECRET.encode(), pool_fn=lambda e: calls.append(e)
    )
    first, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="one",
        raw_payload=CREATE_PAYLOAD,
    )
    assert svc.poll_ready(tenant_id="a", worker_id="worker") == []
    authorized = CloudEventsDurableWorkflowBridgeService(
        db,
        signing_secret=TEST_SECRET.encode(),
        pool_fn=lambda e: calls.append(e),
        allowed_targets={
            "a": frozenset(
                [CREATE_PAYLOAD["target_webhook_url"], "https://other.example.com/hook"]
            )
        },
    )
    authorized.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first["id"],
        expected_version=1,
        new_status="enqueued",
        payload_updates={"target_webhook_url": "https://other.example.com/hook"},
        event_type="test",
    )
    assert not authorized.verify(tenant_id="a", resource_id=first["id"])["valid"]
    assert authorized.poll_ready(tenant_id="a", worker_id="worker") == [] and not calls


@pytest.mark.parametrize(
    "patch",
    [
        {"event_data": {"nonfinite": float("nan")}},
        {"target_webhook_url": "https://user:secret@hooks.example.com/r03"},
        {"target_webhook_url": "http://hooks.example.com/r03"},
    ],
)
def test_f13_invalid_event_or_target_rejected(patch):
    from pydantic import ValidationError
    from core.cloudevents_bridge import CloudEventsBridgeCreateRequest

    with pytest.raises(ValidationError):
        CloudEventsBridgeCreateRequest.model_validate({**CREATE_PAYLOAD, **patch})
