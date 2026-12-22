"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F05."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f05_routes import (
    build_f05_runtime,
    register_r17_f05_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f05-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/character-brand-consistency-nodes"
SHORT_PREFIX = "/api/v2/r17/character-consistency"
CREATE_PAYLOAD = {
    "schema_version": "contracts.video.timeline.json.v1",
    "character_handle": "hero_alpha",
    "consent_grant_id": "grant-2026-01",
    "consent_signer": "legal@atelier.example",
    "rules": [
        {
            "node_id": "r1",
            "rule_kind": "face_id_lock",
            "reference_digest_sha256": "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
            "min_similarity": 0.9,
        }
    ],
    "edges": [],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "verified"}


@pytest.mark.asyncio
async def test_f05_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f05_runtime(
        db_path=tmp_path / "f05_api.db",
        env=env,
        pool_fn=lambda _tenant, _request: {
            "boundary_passed": True,
            "similarity_scores": {"r1": 0.95},
        },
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
    register_r17_f05_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f05")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F05" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f05",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f05",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f05",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f05",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F05"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f05",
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
        assert (await verified.json())["valid"] is True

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
async def test_f05_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f05_runtime(db_path=tmp_path / "f05_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f05_routes(app, runtime)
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


@pytest.mark.parametrize(
    "assessment", ["offline", "unavailable", "incomplete", "invalid"]
)
@pytest.mark.asyncio
async def test_f05_requires_evidence_before_approval(tmp_path, assessment):
    def evaluator(_tenant_id, _request):
        if assessment == "unavailable":
            raise TimeoutError
        return {
            "boundary_passed": True,
            "similarity_scores": {"r1": 2.0} if assessment == "invalid" else {},
        }

    runtime = build_f05_runtime(
        db_path=tmp_path / "consistency.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=None if assessment == "offline" else evaluator,
    )
    token, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="actor-a", roles=["operator"]
    )
    headers = {"X-API-Key": token, "Idempotency-Key": "evidence-case"}
    app = web.Application()
    register_r17_f05_routes(app, runtime)
    async with TestClient(TestServer(app)) as client:
        created = await client.post(SHORT_PREFIX, headers=headers, json=CREATE_PAYLOAD)
        assert created.status == 201
        record = await created.json()
        assert record["status"] == "quarantined"
        assert record["payload"]["boundary_passed"] is False
        url = f"{SHORT_PREFIX}/{record['id']}"
        promoted = await client.patch(url, headers=headers, json=PATCH_PAYLOAD)
        assert promoted.status == 409
        verified = await client.post(f"{url}/verify", headers=headers)
        assert verified.status == 200
        assert (await verified.json())["valid"] is False


def test_f05_legacy_records_require_new_evidence(tmp_path):
    runtime = build_f05_runtime(
        db_path=tmp_path / "legacy.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda _tenant, _request: {
            "boundary_passed": True,
            "similarity_scores": {"r1": 0.95},
        },
    )
    service = runtime.service
    current, _ = service.create_or_replay("tenant-a", "actor-a", "new", CREATE_PAYLOAD)
    legacy_payload = dict(current["payload"])
    legacy_payload.pop("boundary_evidence_version")
    legacy, _ = service.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="legacy",
        request_fingerprint="fixture",
        status="locked",
        payload=legacy_payload,
        event_type="fixture.created",
    )
    assert service.verify("tenant-a", legacy.id)["valid"] is False


def test_f05_evaluation_seal_binds_actual_scores_and_record(tmp_path):
    from dataclasses import replace
    from copy import deepcopy

    runtime = build_f05_runtime(
        db_path=tmp_path / "seal.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda *_: {"boundary_passed": True, "similarity_scores": {"r1": 0.95}},
    )
    svc = runtime.service
    rec, _ = svc.create_or_replay("tenant-a", "actor-a", "sealed", CREATE_PAYLOAD)
    assert svc.verify("tenant-a", rec["id"])["valid"]
    assert not rec["payload"]["consent_authority_verified"]
    stored = svc.repo.get_by_id(tenant_id="tenant-a", resource_id=rec["id"])
    changed = deepcopy(stored.payload)
    changed["node_evaluations"][0]["observed_similarity"] = 0.01
    svc.repo.get_by_id = lambda **kwargs: replace(stored, payload=changed)
    assert svc.get("tenant-a", rec["id"])["status"] == "quarantined"
    assert not svc.verify("tenant-a", rec["id"])["valid"]
    svc.repo.get_by_id = lambda **kwargs: replace(stored, idempotency_key="different")
    assert not svc.verify("tenant-a", rec["id"])["valid"]
