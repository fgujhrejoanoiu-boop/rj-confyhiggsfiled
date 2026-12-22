"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F06."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f06_routes import (
    build_f06_runtime,
    register_r17_f06_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f06-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/sandboxed-custom-node-security"
SHORT_PREFIX = "/api/v2/r17/sandboxed-nodes"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "node_pack_name": "safe_color_node",
    "source_code": "def apply_gain(v):\n    return v * 1.1\n",
    "sandbox_runtime": "gvisor",
    "memory_limit_mb": 256,
    "allow_network": False,
    "rebac_bitmap_tags": ["tenant_a", "color"],
    "query_terms": ["color"],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "retired"}


@pytest.mark.asyncio
async def test_f06_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f06_runtime(db_path=tmp_path / "f06_api.db", env=env)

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
    register_r17_f06_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f06")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F06" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f06",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f06",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f06",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f06",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F06"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f06",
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
async def test_f06_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f06_runtime(db_path=tmp_path / "f06_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f06_routes(app, runtime)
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


@pytest.mark.parametrize("use_provider", [False, True])
@pytest.mark.asyncio
async def test_f06_static_review_does_not_grant_runtime_admission(
    tmp_path, use_provider
):
    def scanner(_manifest):
        return {"scanner_status": "complete"}

    runtime = build_f06_runtime(
        db_path=tmp_path / "review.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=scanner if use_provider else None,
    )
    token, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="actor-a", roles=["operator"]
    )
    headers = {"X-API-Key": token, "Idempotency-Key": "runtime-review"}
    app = web.Application()
    register_r17_f06_routes(app, runtime)
    async with TestClient(TestServer(app)) as client:
        created = await client.post(SHORT_PREFIX, json=CREATE_PAYLOAD, headers=headers)
        assert created.status == 201
        record = await created.json()
        assert record["status"] == "quarantined"
        assert record["payload"]["ast_safe"] is True
        url = f"{SHORT_PREFIX}/{record['id']}"
        approval = await client.patch(
            url, json={"expected_version": 1, "status": "approved"}, headers=headers
        )
        assert approval.status == 409
        review = await client.post(f"{url}/verify", headers=headers)
        assert review.status == 200
        assert (await review.json())["admission_verified"] is False


def test_f06_signed_review_binds_scope_and_legacy_never_admitted(tmp_path):
    from dataclasses import replace
    from copy import deepcopy

    runtime = build_f06_runtime(
        db_path=tmp_path / "signed.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    current, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="review",
        raw_payload=CREATE_PAYLOAD,
    )
    assert svc.verify(tenant_id="tenant-a", resource_id=current["id"])[
        "manifest_signature_valid"
    ]
    stored = svc.repo.get_by_id(tenant_id="tenant-a", resource_id=current["id"])
    altered = deepcopy(stored.payload)
    altered["allow_network"] = True
    svc.repo.get_by_id = lambda **kwargs: replace(stored, payload=altered)
    assert not svc.verify(tenant_id="tenant-a", resource_id=current["id"])[
        "manifest_signature_valid"
    ]
    assert (
        svc.get(tenant_id="tenant-a", resource_id=current["id"])["status"]
        == "quarantined"
    )
    svc.repo.get_by_id = lambda **kwargs: replace(
        stored,
        status="approved",
        payload={"policy_decision": "approved", "runtime_isolation_verified": True},
    )
    result = svc.get(tenant_id="tenant-a", resource_id=current["id"])
    assert result["status"] == "quarantined"
    assert result["payload"]["runtime_isolation_verified"] is False
    assert not svc.verify(tenant_id="tenant-a", resource_id=current["id"])[
        "admission_verified"
    ]


def test_f06_network_request_and_duplicate_search_terms_are_not_trust(tmp_path):
    runtime = build_f06_runtime(
        db_path=tmp_path / "network.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    first, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="first",
        raw_payload=CREATE_PAYLOAD,
    )
    other, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="other",
        raw_payload={
            **CREATE_PAYLOAD,
            "allow_network": True,
            "query_terms": ["color", "color"],
        },
    )
    assert other["payload"]["ast_safe"] is False
    assert other["payload"]["rrf_rank_score"] == first["payload"]["rrf_rank_score"]
    assert other["payload"]["rebac_authorization_verified"] is False
