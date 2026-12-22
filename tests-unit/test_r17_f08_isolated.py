"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F08."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f08_routes import (
    build_f08_runtime,
    register_r17_f08_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f08-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/c2pa-provenance-alpha-layering"
SHORT_PREFIX = "/api/v2/r17/c2pa-provenance"
CREATE_PAYLOAD = {
    "schema_version": "contracts.video.timeline.json.v1",
    "asset_digest_sha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "abi_version": "microvm-v1",
    "alpha_layers": [
        {
            "layer_id": "fg",
            "blend_mode": "alpha_over",
            "opacity": 0.9,
            "mask_digest_sha256": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
        }
    ],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "verified"}


@pytest.mark.asyncio
async def test_f08_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f08_runtime(db_path=tmp_path / "f08_api.db", env=env)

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
    register_r17_f08_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f08")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F08" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f08",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f08",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f08",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f08",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F08"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f08",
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
        verification = await verified.json()
        assert verification["valid"] is True
        assert verification["verification_scope"] == "local_manifest_integrity"
        assert verification["c2pa_interoperability_verified"] is False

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
async def test_f08_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f08_runtime(db_path=tmp_path / "f08_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f08_routes(app, runtime)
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


def test_f08_workers_do_not_mutate_the_input_layer_plan():
    from copy import deepcopy
    from core.c2pa import C2PAProvenanceAdapter, C2PAProvenanceCreateRequest

    request = C2PAProvenanceCreateRequest.model_validate(CREATE_PAYLOAD).model_dump(
        mode="json"
    )
    original = deepcopy(request)

    def pool(work):
        work["alpha_layers"][0]["opacity"] = 0.0
        return {"job_id": "local-fixture"}

    adapter = C2PAProvenanceAdapter(signing_secret=TEST_SECRET.encode(), pool_fn=pool)
    result, degraded, _ = adapter.sign_and_layer(
        tenant_id="tenant-a", request_data=request
    )
    assert request == original
    assert not degraded and result["pool_metadata"] == {"job_id": "local-fixture"}


def test_f08_local_record_does_not_claim_isolate_execution():
    from core.c2pa import C2PAProvenanceAdapter, C2PAProvenanceCreateRequest

    request = C2PAProvenanceCreateRequest.model_validate(CREATE_PAYLOAD).model_dump(
        mode="json"
    )
    result, _, _ = C2PAProvenanceAdapter(
        signing_secret=TEST_SECRET.encode()
    ).sign_and_layer(tenant_id="tenant-a", request_data=request)
    assert result["execution_mode"] == "local_manifest"
    assert result["c2pa_interoperability_verified"] is False


@pytest.mark.parametrize(
    "change", ["asset_digest_sha256", "isolate_memory_mb", "alpha_layers", "manifest"]
)
def test_f08_signed_record_binding_detects_changed_payload(tmp_path, change):
    from copy import deepcopy
    from core.r17_platform.db import ConflictError

    runtime = build_f08_runtime(
        db_path=tmp_path / "binding.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    record, _ = svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)
    assert svc.verify("a", record["id"])["valid"]
    payload = deepcopy(record["payload"])
    replacement = {
        "asset_digest_sha256": "d" * 64,
        "isolate_memory_mb": 512,
        "alpha_layers": [],
        "manifest": {**payload["manifest"], "isolate_quota": {}},
    }
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=record["id"],
        expected_version=1,
        new_status="signed",
        payload_updates={change: replacement[change]},
        event_type="test",
    )
    assert not svc.verify("a", record["id"])["valid"]
    with pytest.raises(ConflictError):
        svc.update_optimistic(
            "a", "actor", record["id"], {"expected_version": 2, "status": "verified"}
        )


def test_f08_manifest_cannot_be_reused_for_another_record_or_revived(tmp_path):
    from core.r17_platform.db import ConflictError

    runtime = build_f08_runtime(
        db_path=tmp_path / "replay.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    one, _ = svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)
    two, _ = svc.create_or_replay("a", "actor", "two", CREATE_PAYLOAD)
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=two["id"],
        expected_version=1,
        new_status="signed",
        payload_updates={"manifest": one["payload"]["manifest"]},
        event_type="test",
    )
    assert not svc.verify("a", two["id"])["valid"]
    svc.update_optimistic(
        "a", "actor", one["id"], {"expected_version": 1, "status": "revoked"}
    )
    assert not svc.verify("a", one["id"])["valid"]
    with pytest.raises(ConflictError):
        svc.update_optimistic(
            "a", "actor", one["id"], {"expected_version": 2, "status": "signed"}
        )


def test_f08_duplicate_layers_rejected_and_exact_opacity_bound():
    from copy import deepcopy
    from pydantic import ValidationError
    from core.c2pa import C2PAProvenanceAdapter, C2PAProvenanceCreateRequest

    with pytest.raises(ValidationError):
        C2PAProvenanceCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "alpha_layers": CREATE_PAYLOAD["alpha_layers"] * 2}
        )
    adapter = C2PAProvenanceAdapter(TEST_SECRET.encode())
    layer = deepcopy(CREATE_PAYLOAD["alpha_layers"])
    digest = adapter.compute_alpha_composite_digest(
        CREATE_PAYLOAD["asset_digest_sha256"], layer
    )
    layer[0]["opacity"] += 0.00000001
    assert (
        adapter.compute_alpha_composite_digest(
            CREATE_PAYLOAD["asset_digest_sha256"], layer
        )
        != digest
    )


def test_f08_callback_runs_after_reservation_once(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def callback(work):
        calls.append(work)
        records = svc.repo.list_for_tenant(tenant_id="a")
        assert (
            len(records) == 1
            and records[0].payload["isolate_callback_state"] == "reserved"
        )
        return {"job": "fixture", "isolate_execution_verified": True}

    svc = build_f08_runtime(
        db_path=tmp_path / "callback.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=callback,
    ).service
    first, replay = svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)
    assert not replay and first["version"] == 2
    assert first["payload"]["isolate_callback_state"] == "callback_returned"
    assert first["payload"]["isolate_execution_verified"] is False
    assert svc.verify("a", first["id"])["valid"]
    assert svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)[1]
    with pytest.raises(ConflictError):
        svc.create_or_replay(
            "a", "actor", "one", {**CREATE_PAYLOAD, "isolate_memory_mb": 512}
        )
    assert len(calls) == 1
