"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F46."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f46_routes import (
    build_f46_runtime,
    register_r17_f46_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f46-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/sandboxed-custom-node-security-gate"
SHORT_PREFIX = "/api/v2/r17/custom-node-gate"
CREATE_PAYLOAD = {
    "pack_name": "safe-nodes-v1",
    "python_source": "def run(x):\n    return x + 1\n",
    "egress_allowlist": ["mirror.internal"],
    "sandbox_runtime": "gvisor",
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "quarantined"}


@pytest.mark.asyncio
async def test_f46_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f46_runtime(db_path=tmp_path / "f46_api.db", env=env)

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
    register_r17_f46_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f46")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F46" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f46",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f46",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f46",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f46",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F46"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "quarantined"
        assert not created_data["payload"]["runtime_isolation_verified"]
        assert created_data["payload"]["effective_egress_allowlist"] == []
        rejected = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "approved"},
            headers={"X-API-Key": token_a},
        )
        assert rejected.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f46",
            },
        )
        assert replayed.status == 200
        replayed_data = await replayed.json()
        assert replayed_data["id"] == rid
        assert replayed_data["idempotent_replay"] is True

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
        assert (await verified.json())["review_signature_valid"] is True

        sse = await client.get(
            f"{ROADMAP_PREFIX}/{rid}/stream", headers={"X-API-Key": token_a}
        )
        assert sse.status == 200
        assert "text/event-stream" in sse.headers.get("Content-Type", "")
        assert "com.atelier.r17." in await sse.text()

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
async def test_f46_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f46_runtime(db_path=tmp_path / "f46_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f46_routes(app, runtime)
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


def test_f46_tenant_digest_registry_is_not_runtime_admission(tmp_path):
    import json
    import hashlib
    from copy import deepcopy

    calls = []
    source = CREATE_PAYLOAD["python_source"]
    pin = hashlib.sha256(source.encode()).hexdigest()
    registry = {"tenant-a": {CREATE_PAYLOAD["pack_name"]: pin}}
    runtime = build_f46_runtime(
        db_path=tmp_path / "registry.db",
        env={
            R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET,
            "R17_F46_REVIEWED_SOURCE_DIGESTS_JSON": json.dumps(registry),
        },
        pool_fn=lambda x: calls.append(x) or {"status": "approved"},
    )
    svc = runtime.service
    rec, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="known",
        raw_payload=CREATE_PAYLOAD,
    )
    payload = rec["payload"]
    assert payload["operator_source_digest_match"]
    assert (
        not payload["runtime_isolation_verified"]
        and payload["effective_egress_allowlist"] == []
    )
    assert rec["status"] == "quarantined" and not calls
    assert svc.adapter.verify_review(payload, "tenant-a")
    assert not svc.adapter.verify_review(payload, "tenant-b")
    altered = deepcopy(payload)
    altered["effective_egress_allowlist"] = ["mirror.internal"]
    assert not svc.adapter.verify_review(altered, "tenant-a")
    for tenant, changes in [
        ("tenant-b", {}),
        ("tenant-a", {"python_source": source + "\n# changed"}),
    ]:
        other, _ = svc.create_or_replay(
            tenant_id=tenant,
            actor_id="actor-a",
            idempotency_key="different",
            raw_payload={**CREATE_PAYLOAD, **changes},
        )
        assert (
            not other["payload"]["operator_source_digest_match"]
            and other["status"] == "quarantined"
        )
    changed = svc.update(
        tenant_id="tenant-a",
        actor_id="actor-a",
        resource_id=rec["id"],
        raw_payload={"expected_version": 1, "egress_allowlist": []},
    )
    assert svc.adapter.verify_review(changed["payload"], "tenant-a")
    assert changed["payload"]["review_sha256"] != payload["review_sha256"]
    from core.r17_platform.db import ConflictError
    from core.custom_node_gate.sandboxed_custom_node_security_gate_schema import (
        CustomNodeGateCreateRequest,
    )

    for host in ["*.example.net", "https://example.net", "example.net:80", "127.0.0.1"]:
        with pytest.raises(ValueError):
            CustomNodeGateCreateRequest.model_validate(
                {**CREATE_PAYLOAD, "egress_allowlist": [host]}
            )
    with pytest.raises(ConflictError):
        svc.update(
            tenant_id="tenant-a",
            actor_id="actor-a",
            resource_id=rec["id"],
            raw_payload={"expected_version": 2, "egress_allowlist": ["example.net"]},
        )
    assert not calls


def test_f46_legacy_approval_masked(tmp_path):
    runtime = build_f46_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="legacy",
        request_fingerprint="old",
        status="approved",
        payload={"status": "approved"},
        event_type="legacy",
    )
    projected = svc.get(tenant_id="tenant-a", resource_id=rec.id)
    assert projected["status"] == "quarantined"
    assert not projected["payload"]["runtime_isolation_verified"]
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)[
        "admission_verified"
    ]
