"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F10."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f10_routes import (
    build_f10_runtime,
    register_r17_f10_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f10-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r38-unified-ai-router-dlp-guardrails"
SHORT_PREFIX = "/api/v2/r17/ai-router"
CREATE_PAYLOAD = {
    "schema_version": "contracts.ai.router.openai.v1",
    "prompt_text": "Generate lighting notes for studio shot",
    "dlp_mode": "redact",
    "priority": "balanced",
    "candidates": [
        {
            "model_id": "local-qwen",
            "provider": "local",
            "cost_per_1k_tokens_usd": 0.001,
            "latency_p95_ms": 60,
            "quality_score": 0.91,
        }
    ],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "completed"}


@pytest.mark.asyncio
async def test_f10_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f10_runtime(db_path=tmp_path / "f10_api.db", env=env)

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
    register_r17_f10_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f10")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F10" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f10",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f10",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f10",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f10",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F10"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f10",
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
async def test_f10_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f10_runtime(db_path=tmp_path / "f10_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f10_routes(app, runtime)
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


@pytest.mark.parametrize("result_kind", ["eligible", "out_of_budget", "malformed"])
def test_f10_pool_selection_is_limited_to_the_computed_frontier(result_kind):
    from core.ai_router import AIRouterCreateRequest, AIRouterDLPAdapter

    first = CREATE_PAYLOAD["candidates"][0]
    second = {
        **first,
        "model_id": "fast",
        "latency_p95_ms": 30,
        "cost_per_1k_tokens_usd": 0.002,
    }
    unbudgeted = {**second, "model_id": "premium", "cost_per_1k_tokens_usd": 2.0}
    req = AIRouterCreateRequest.model_validate(
        {
            **CREATE_PAYLOAD,
            "priority": "cost",
            "max_cost_per_1k_usd": 0.003,
            "candidates": [first, second, unbudgeted],
        }
    )

    def pool(data):
        data["pareto_frontier"].clear()
        if result_kind == "malformed":
            return None
        return {
            "selected_candidate": second if result_kind == "eligible" else unbudgeted
        }

    _, result = AIRouterDLPAdapter(pool_fn=pool).route_and_scan(
        tenant_id="tenant-a", request=req
    )
    assert {m["model_id"] for m in result["pareto_frontier"]} == {"local-qwen", "fast"}
    assert result["selected_candidate"] == (
        second if result_kind == "eligible" else first
    )
    assert result["degraded_fallback_used"] is (result_kind != "eligible")


@pytest.mark.parametrize("mode", ["block", "audit_only", "redact"])
def test_f10_detected_prompt_secrets_never_retained_or_forwarded(tmp_path, mode):
    from core.r17_platform.db import ConflictError

    calls = []
    secret = "sk-fixture-secret-0123456789"

    def selector(data):
        calls.append(data)
        assert secret not in str(data)
        assert "sanitized_prompt" not in data and "prompt_sha256" not in data
        return {"selected_candidate": data["selected_candidate"]}

    svc = build_f10_runtime(
        db_path=tmp_path / "dlp.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=selector,
    ).service
    body = {**CREATE_PAYLOAD, "prompt_text": f"my token {secret}", "dlp_mode": mode}
    result, replay = svc.create_or_replay("a", "actor", "one", body)
    assert not replay
    assert secret not in str(result)
    assert "sanitized_prompt" not in result["payload"]
    assert not result["payload"]["inference_execution_verified"]
    stored = svc.repo.get_by_id(tenant_id="a", resource_id=result["id"])
    assert secret not in str(stored.payload)
    if mode == "redact":
        assert result["status"] == "redacted" and len(calls) == 1
        assert svc.create_or_replay("a", "actor", "one", body)[1]
        assert len(calls) == 1
        with pytest.raises(ConflictError):
            svc.create_or_replay(
                "a", "actor", "one", {**body, "prompt_text": "changed"}
            )
        assert len(calls) == 1
    else:
        assert result["status"] == "blocked" and not calls
        with pytest.raises(ConflictError):
            svc.update_optimistic(
                "a",
                "actor",
                result["id"],
                {"expected_version": 1, "status": "completed"},
            )


def test_f10_candidate_validation_rejects_duplicate_and_infinite():
    from pydantic import ValidationError
    from core.ai_router import AIRouterCreateRequest

    candidate = CREATE_PAYLOAD["candidates"][0]
    for candidates in (
        [candidate, candidate],
        [{**candidate, "cost_per_1k_tokens_usd": float("inf")}],
    ):
        with pytest.raises(ValidationError):
            AIRouterCreateRequest.model_validate(
                {**CREATE_PAYLOAD, "candidates": candidates}
            )
