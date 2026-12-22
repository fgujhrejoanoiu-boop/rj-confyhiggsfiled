"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F80."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f80_routes import (
    build_f80_runtime,
    register_r17_f80_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f80-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/autonomous-natural-language-ai-execution"
SHORT_PREFIX = "/api/v2/r17/autonomous-nl-ai-execution"
CREATE_PAYLOAD = {
    "objective_prompt": "Generate 6 consistent studio product shots with soft key lighting",
    "mcp_tools": [
        "compile_node_graph",
        "bind_lora_and_controlnet",
        "dispatch_gpu_batch",
        "score_visual_consistency",
    ],
    "dag_edges": [
        {
            "source_node": "compile_node_graph",
            "target_node": "bind_lora_and_controlnet",
        },
        {
            "source_node": "bind_lora_and_controlnet",
            "target_node": "dispatch_gpu_batch",
        },
    ],
    "shot_count": 6,
    "estimated_gpu_usd": 4.5,
    "max_gpu_usd": 25.0,
    "max_retries_per_shot": 2,
    "nsfw_safety_filter": True,
    "hitl_approved": True,
    "metadata": {"workflow": "mcp-auto"},
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "cancelled"}


@pytest.mark.asyncio
async def test_f80_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f80_runtime(db_path=tmp_path / "f80_api.db", env=env)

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
    register_r17_f80_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f80")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F80" in html
        assert SHORT_PREFIX in html
        assert "Draft only" in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f80",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f80",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f80",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f80",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F80"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "awaiting_hitl_approval"
        assert created_data["payload"]["hitl_approved"] is False
        assert created_data["payload"]["execution_verified"] is False
        escalation = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "completed"},
            headers={"X-API-Key": token_a},
        )
        assert escalation.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f80",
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
        assert (await verified.json())["plan_signature_valid"] is True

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
async def test_f80_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f80_runtime(db_path=tmp_path / "f80_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f80_routes(app, runtime)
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


def test_f80_signed_draft_only_and_bounded_shots(tmp_path):
    from copy import deepcopy
    from pydantic import ValidationError
    from core.autonomous_nl_ai_execution.autonomous_natural_language_ai_execution_schema import (
        AutonomousNlAiExecutionCreateRequest,
    )

    calls = []
    runtime = build_f80_runtime(
        db_path=tmp_path / "draft.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda p: calls.append(p) or {"status": "completed"},
    )
    svc = runtime.service
    first, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="a",
        raw_payload=CREATE_PAYLOAD,
    )
    second, replay = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="a",
        raw_payload=CREATE_PAYLOAD,
    )
    assert replay and first["id"] == second["id"] and calls == []
    data = first["payload"]
    assert first["status"] == "awaiting_hitl_approval"
    assert data["hitl_gate_required"] and not data["hitl_approved"]
    assert not data["execution_verified"] and not data["safety_screened"]
    plan = data["signed_plan"]
    assert len(plan["shot_schedule"]) == 6
    assert len({s["seed"] for s in plan["shot_schedule"]}) == 6
    assert all(s["state"] == "planned" for s in plan["shot_schedule"])
    assert svc.adapter.verify_plan_signature(plan, data["plan_signature"])
    tampered = deepcopy(plan)
    tampered["max_retries_per_shot"] = 3
    assert not svc.adapter.verify_plan_signature(tampered, data["plan_signature"])
    for changes in [
        {"nsfw_safety_filter": False},
        {"estimated_gpu_usd": 26},
        {"mcp_tools": ["compile_node_graph", "compile_node_graph"]},
        {
            "dag_edges": [
                {"source_node": "arbitrary", "target_node": "compile_node_graph"}
            ]
        },
        {
            "dag_edges": [
                {
                    "source_node": "compile_node_graph",
                    "target_node": "bind_lora_and_controlnet",
                }
            ]
            * 2
        },
    ]:
        with pytest.raises((ValueError, ValidationError)):
            req = AutonomousNlAiExecutionCreateRequest.model_validate(
                {**CREATE_PAYLOAD, **changes}
            )
            svc.adapter.evaluate(tenant_id="tenant-a", req=req)
    assert calls == []


def test_f80_legacy_dispatch_not_verified(tmp_path):
    runtime = build_f80_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="legacy",
        request_fingerprint="legacy",
        status="completed",
        payload={"status": "completed", "hitl_approved": True},
        event_type="legacy",
    )
    projected = svc.get(tenant_id="tenant-a", resource_id=rec.id)
    assert projected["status"] == "legacy_unverified"
    assert projected["payload"]["execution_verified"] is False
    assert projected["payload"]["hitl_approved"] is False
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]
