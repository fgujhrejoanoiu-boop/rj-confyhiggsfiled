"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F71."""

from __future__ import annotations

import hashlib

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f71_routes import (
    build_f71_runtime,
    register_r17_f71_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f71-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/distributed-lora-and-checkpoint-registry"
SHORT_PREFIX = "/api/v2/r17/distributed-lora-registry"
CREATE_PAYLOAD = {
    "artifact_name": "brand-hero-flux-lora",
    "artifact_kind": "lora",
    "r22_role": "ml_publisher",
    "chunk_payloads_hex": ["deadbeef01020304", "cafebabe05060708"],
    "target_pull_gbps": 10.0,
    "metadata": {"series": "v1"},
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "deprecated"}


@pytest.mark.asyncio
async def test_f71_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f71_runtime(db_path=tmp_path / "f71_api.db", env=env)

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
    register_r17_f71_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f71")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F71" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f71",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f71",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f71",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f71",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F71"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        empty = await client.post(
            SHORT_PREFIX,
            json={**create_body, "chunk_payloads_hex": ["  "]},
            headers={"X-API-Key": token_a, "Idempotency-Key": "empty-chunk"},
        )
        assert empty.status == 400
        assert created_data["status"] == "manifest_draft"
        payload = created_data["payload"]
        assert payload["total_bytes"] == 16
        assert payload["matched_expected_chunks"] is False
        assert "manifest_signature" not in payload
        assert "oci_uri" not in payload
        assert "chunk_payloads_hex" not in payload
        assert "pull_kpi_met" not in payload
        mismatch = await client.post(
            SHORT_PREFIX,
            json={**create_body, "expected_chunk_blake2b": ["0" * 64, "1" * 64]},
            headers={"X-API-Key": token_a, "Idempotency-Key": "mismatch"},
        )
        assert mismatch.status == 400
        expected_digest = [
            hashlib.blake2b(bytes.fromhex(c), digest_size=32).hexdigest()
            for c in create_body["chunk_payloads_hex"]
        ]
        matched = await client.post(
            SHORT_PREFIX,
            json={**create_body, "expected_chunk_blake2b": expected_digest},
            headers={"X-API-Key": token_a, "Idempotency-Key": "matched"},
        )
        assert matched.status == 201
        assert (await matched.json())["payload"]["matched_expected_chunks"] is True

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f71",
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
async def test_f71_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f71_runtime(db_path=tmp_path / "f71_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f71_routes(app, runtime)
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
