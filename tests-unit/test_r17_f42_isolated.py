"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F42."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f42_routes import (
    build_f42_runtime,
    register_r17_f42_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f42-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/zero-cold-start-nvme-model-mesh"
SHORT_PREFIX = "/api/v2/r17/nvme-model-mesh"
CREATE_PAYLOAD = {
    "model_id": "flux-schnell-v1",
    "size_gb": 19.5,
    "storage_tier": "nvme_of",
    "eviction_policy": "lru_pinned_ram",
    "lora_encrypted": True,
}
PATCH_PAYLOAD = {"expected_version": 1, "eviction_policy": "lfu_vram"}


@pytest.mark.asyncio
async def test_f42_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f42_runtime(db_path=tmp_path / "f42_api.db", env=env)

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
    register_r17_f42_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f42")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F42" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f42",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f42",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f42",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f42",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F42"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "planned"
        assert not created_data["payload"]["mount_verified"]
        assert not created_data["payload"]["encryption_verified"]
        forbidden_status = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "warm"},
            headers={"X-API-Key": token_a},
        )
        assert forbidden_status.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f42",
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
        assert (await verified.json())["manifest_signature_valid"]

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
        patched_data = await patched.json()
        assert patched_data["version"] == 2
        assert (
            patched_data["payload"]["manifest_sha256"]
            != created_data["payload"]["manifest_sha256"]
        )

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
async def test_f42_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f42_runtime(db_path=tmp_path / "f42_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f42_routes(app, runtime)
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


def test_f42_signed_shard_inventory_and_byte_verification(tmp_path):
    import hashlib
    from io import BytesIO
    from copy import deepcopy
    from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_schema import (
        NvmeModelMeshCreateRequest,
    )
    from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_adapter import (
        verify_shard_stream,
    )

    calls = []
    runtime = build_f42_runtime(
        db_path=tmp_path / "mesh.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda p: calls.append(p) or {"status": "warm"},
    )
    svc = runtime.service
    fixture = b"synthetic-shard"
    shard = {
        "name": "model-1.safetensors",
        "size_bytes": len(fixture),
        "sha256": hashlib.sha256(fixture).hexdigest(),
    }
    body = {
        **CREATE_PAYLOAD,
        "size_gb": len(fixture) / 1_000_000_000,
        "shards": [shard],
    }
    rec, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="mesh",
        raw_payload=body,
    )
    payload = rec["payload"]
    assert payload["size_bytes"] == len(fixture)
    assert svc.adapter.verify_manifest(
        payload, "tenant-a"
    ) and not svc.adapter.verify_manifest(payload, "tenant-b")
    altered = deepcopy(payload)
    altered["shards"][0]["size_bytes"] += 1
    assert not svc.adapter.verify_manifest(altered, "tenant-a")
    assert verify_shard_stream(BytesIO(fixture), shard)
    assert not verify_shard_stream(BytesIO(fixture[:-1]), shard)
    assert not verify_shard_stream(BytesIO(fixture + b"x"), shard)
    assert not verify_shard_stream(BytesIO(b"x" + fixture[1:]), shard)
    for changes in [
        {"shards": [shard, shard]},
        {"shards": [{**shard, "name": "../bad"}]},
        {"size_gb": 1},
        {"lora_encrypted": False},
    ]:
        with pytest.raises(ValueError):
            svc.adapter.mount_model(
                tenant_id="tenant-a",
                req=NvmeModelMeshCreateRequest.model_validate({**body, **changes}),
            )
    assert calls == []


def test_f42_legacy_mount_claim_unverified(tmp_path):
    runtime = build_f42_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="old",
        request_fingerprint="old",
        status="warm",
        payload={"status": "warm", "lora_encrypted": True},
        event_type="legacy",
    )
    projected = svc.get(tenant_id="tenant-a", resource_id=rec.id)
    assert projected["status"] == "legacy_unverified"
    assert not projected["payload"]["encryption_verified"]
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]
