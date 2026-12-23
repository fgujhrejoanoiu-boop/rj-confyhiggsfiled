"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F77."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f77_routes import (
    build_f77_runtime,
    register_r17_f77_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f77-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/sovereign-creator-workflow-marketplace"
SHORT_PREFIX = "/api/v2/r17/sovereign-workflow-marketplace"
CREATE_PAYLOAD = {
    "listing_slug": "cinematic-portrait-relit-v2",
    "creator_id": "creator-atelier-01",
    "workflow_dag_json": '{"nodes":["KSampler","RelightNet","VAEDecode"]}',
    "royalty_per_run_usd": 0.15,
    "run_count_estimate": 500,
    "hidden_graph_mode": True,
    "metadata": {"tier": "pro"},
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"reviewed": True}}


@pytest.mark.asyncio
async def test_f77_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f77_runtime(db_path=tmp_path / "f77_api.db", env=env)

    token_a, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="actor-a", roles=["operator"]
    )
    token_b, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-b", actor_id="actor-b", roles=["operator"]
    )
    token_peer, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="peer-a", roles=["operator"]
    )
    token_ro, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="viewer-a", roles=["viewer"]
    )

    app = web.Application()
    register_r17_f77_routes(app, runtime)
    create_body = {**CREATE_PAYLOAD, "creator_id": "actor-a"}

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f77")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F77" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f77",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f77",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f77",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f77",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F77"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "encrypted_draft"
        payload = created_data["payload"]
        assert "encrypted_dag_ciphertext_b64" not in payload
        assert "kdf_salt_b64" not in payload
        assert "dag_sha256" not in payload
        assert payload["r20_royalty_settlement_id"] is None
        assert payload["projected_royalty_usd"] == 75.0
        invalid = await client.post(
            SHORT_PREFIX,
            json={**create_body, "workflow_dag_json": "not json"},
            headers={"X-API-Key": token_a, "Idempotency-Key": "bad-graph"},
        )
        assert invalid.status == 400
        impersonated = await client.post(
            SHORT_PREFIX,
            json={**create_body, "creator_id": "someone-else"},
            headers={"X-API-Key": token_a, "Idempotency-Key": "wrong-creator"},
        )
        assert impersonated.status == 400
        false_status = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "published"},
            headers={"X-API-Key": token_a},
        )
        assert false_status.status == 400

        peer_patch = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json=PATCH_PAYLOAD,
            headers={"X-API-Key": token_peer},
        )
        assert peer_patch.status == 404
        peer_delete = await client.delete(
            f"{SHORT_PREFIX}/{rid}", headers={"X-API-Key": token_peer}
        )
        assert peer_delete.status == 404
        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f77",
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
        stream = await sse.text()
        assert "com.atelier.r17." in stream
        assert "encrypted_dag_ciphertext_b64" not in stream
        assert "KSampler" not in stream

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
async def test_f77_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f77_runtime(db_path=tmp_path / "f77_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f77_routes(app, runtime)
    rl_body = {**CREATE_PAYLOAD, "creator_id": "actor-rl"}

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


def test_f77_storage_roundtrip_and_actor_bound_metadata(tmp_path):
    import base64
    import json
    from cryptography.exceptions import InvalidTag
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    runtime = build_f77_runtime(
        db_path=tmp_path / "storage.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    calls = []
    runtime.service.adapter._pool_fn = lambda data: calls.append(data)
    body = {**CREATE_PAYLOAD, "creator_id": "creator-test"}
    public, _ = runtime.service.create_or_replay(
        tenant_id="tenant-test",
        actor_id="creator-test",
        idempotency_key="draft",
        raw_payload=body,
    )
    stored = runtime.service.repo.get_by_id(
        tenant_id="tenant-test", resource_id=public["id"]
    ).payload
    assert not calls
    assert "metadata" not in stored and "workflow_dag_json" not in stored
    assert "KSampler" not in json.dumps(stored)
    adapter = runtime.service.adapter
    key = adapter._derive_key("tenant-test", base64.b64decode(stored["kdf_salt_b64"]))
    nonce = base64.b64decode(stored["aes_nonce_b64"])
    encrypted = base64.b64decode(stored["encrypted_dag_ciphertext_b64"])
    aad = adapter.aad("tenant-test", body["listing_slug"], "creator-test", "workflow")
    assert (
        AESGCM(key).decrypt(nonce, encrypted, aad).decode() == body["workflow_dag_json"]
    )
    with pytest.raises(InvalidTag):
        AESGCM(key).decrypt(
            nonce,
            encrypted,
            adapter.aad("tenant-test", body["listing_slug"], "other", "workflow"),
        )
    md = stored["encrypted_metadata"]
    key_md = adapter._derive_key("tenant-test", base64.b64decode(md["salt_b64"]))
    assert (
        json.loads(
            AESGCM(key_md).decrypt(
                base64.b64decode(md["nonce_b64"]),
                base64.b64decode(md["ciphertext_b64"]),
                adapter.aad(
                    "tenant-test", body["listing_slug"], "creator-test", "metadata"
                ),
            )
        )
        == body["metadata"]
    )
