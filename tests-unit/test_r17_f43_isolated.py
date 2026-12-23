"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F43."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f43_routes import (
    build_f43_runtime,
    register_r17_f43_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f43-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/character-consistent-multi-shot-lock"
SHORT_PREFIX = "/api/v2/r17/multishot-char-lock"
CREATE_PAYLOAD = {
    "character_key": "hero-alice",
    "model_family": "flux",
    "arcface_threshold": 0.92,
    "shot_ids": ["shot_01", "shot_02"],
    "pose_control_mode": "depth_openpose_fuse",
    "consent_token_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
}
PATCH_PAYLOAD = {"expected_version": 1, "shot_ids": ["shot_01"]}


@pytest.mark.asyncio
async def test_f43_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f43_runtime(db_path=tmp_path / "f43_api.db", env=env)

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
    register_r17_f43_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f43")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F43" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f43",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f43",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f43",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f43",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F43"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "awaiting_consent"
        assert not created_data["payload"]["consent_signature_verified"]
        rejected = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "locked"},
            headers={"X-API-Key": token_a},
        )
        assert rejected.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f43",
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
        assert (await verified.json())["proposal_signature_valid"] is True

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
async def test_f43_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f43_runtime(db_path=tmp_path / "f43_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f43_routes(app, runtime)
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


def test_f43_trusted_consent_scope_signature_and_expiration(tmp_path, monkeypatch):
    import json
    import time
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
    from core.r17_platform.resilience import canonical_json

    private = Ed25519PrivateKey.generate()
    other = Ed25519PrivateKey.generate()
    keys = {
        "tenant-a": private.public_key().public_bytes_raw().hex(),
        "tenant-b": other.public_key().public_bytes_raw().hex(),
    }
    calls = []
    runtime = build_f43_runtime(
        db_path=tmp_path / "proof.db",
        env={
            R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET,
            "R17_F43_CONSENT_PUBLIC_KEYS_JSON": json.dumps(keys),
        },
        pool_fn=lambda x: calls.append(x) or {"status": "locked"},
    )
    svc = runtime.service
    scope = {
        "purpose": "r17-f43-character-consent-v1",
        "tenant_id": "tenant-a",
        "character_key": CREATE_PAYLOAD["character_key"],
        "model_family": CREATE_PAYLOAD["model_family"],
        "arcface_threshold": CREATE_PAYLOAD["arcface_threshold"],
        "shot_ids": CREATE_PAYLOAD["shot_ids"],
        "pose_control_mode": CREATE_PAYLOAD["pose_control_mode"],
        "consent_token_sha256": CREATE_PAYLOAD["consent_token_sha256"],
        "project_id": "synthetic-project",
        "reference_sha256": "b" * 64,
        "expires_at": int(time.time()) + 600,
    }
    proof = {k: scope[k] for k in ("project_id", "reference_sha256", "expires_at")}
    proof["signature"] = private.sign(canonical_json(scope).encode()).hex()
    body = {**CREATE_PAYLOAD, "consent_proof": proof}
    rec, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="signed",
        raw_payload=body,
    )
    assert rec["payload"]["consent_signature_verified"] is True
    assert not rec["payload"]["render_verified"] and not calls
    for tenant, changed in [
        ("tenant-b", body),
        ("tenant-a", {**body, "shot_ids": ["shot_03"]}),
        (
            "tenant-a",
            {**body, "consent_proof": {**proof, "reference_sha256": "c" * 64}},
        ),
        ("tenant-a", {**body, "consent_proof": {**proof, "expires_at": 1}}),
    ]:
        with pytest.raises(ValueError):
            svc.create_or_replay(
                tenant_id=tenant,
                actor_id="actor-a",
                idempotency_key="bad",
                raw_payload=changed,
            )
    with monkeypatch.context() as m:
        m.setattr(time, "time", lambda: scope["expires_at"] + 1)
        expired = svc.get(tenant_id="tenant-a", resource_id=rec["id"])
        assert expired["status"] == "awaiting_consent"
        assert not expired["payload"]["consent_signature_verified"]
    amended = svc.update(
        tenant_id="tenant-a",
        actor_id="actor-a",
        resource_id=rec["id"],
        raw_payload=PATCH_PAYLOAD,
    )
    assert (
        amended["status"] == "awaiting_consent"
        and not amended["payload"]["consent_signature_verified"]
    )
    assert not calls


def test_f43_legacy_claim_unverified(tmp_path):
    runtime = build_f43_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="legacy",
        request_fingerprint="legacy",
        status="locked",
        payload={"status": "locked"},
        event_type="legacy",
    )
    assert (
        svc.get(tenant_id="tenant-a", resource_id=rec.id)["status"]
        == "legacy_unverified"
    )
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]


def test_f43_persistent_issuer_revocation(tmp_path):
    import json
    import time
    from concurrent.futures import ThreadPoolExecutor
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
    from core.r17_platform.resilience import canonical_json

    key = Ed25519PrivateKey.generate()
    env = {
        R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET,
        "R17_F43_CONSENT_PUBLIC_KEYS_JSON": json.dumps(
            {
                "tenant-a": key.public_key().public_bytes_raw().hex(),
                "tenant-b": key.public_key().public_bytes_raw().hex(),
            }
        ),
    }
    db_path = tmp_path / "revocations.db"
    svc = build_f43_runtime(db_path=db_path, env=env).service

    def body(tenant):
        proof = {
            "project_id": "synthetic",
            "reference_sha256": "b" * 64,
            "expires_at": int(time.time()) + 600,
        }
        scope = {
            "purpose": "r17-f43-character-consent-v1",
            "tenant_id": tenant,
            **CREATE_PAYLOAD,
            **proof,
        }
        return {
            **CREATE_PAYLOAD,
            "consent_proof": {
                **proof,
                "signature": key.sign(canonical_json(scope).encode()).hex(),
            },
        }

    signed = body("tenant-a")
    kwargs = dict(
        tenant_id="tenant-a",
        actor_id="alice",
        idempotency_key="approved",
        raw_payload=signed,
    )
    rec, _ = svc.create_or_replay(**kwargs)
    assert rec["payload"]["consent_eligible_for_review"] is True
    digest = signed["consent_token_sha256"]
    with ThreadPoolExecutor(max_workers=4) as executor:
        assert sorted(
            executor.map(
                lambda _: svc.consent_revocations.revoke("tenant-a", digest), range(4)
            )
        ) == [False, False, False, True]
    restarted = build_f43_runtime(db_path=db_path, env=env).service
    record = restarted.get(tenant_id="tenant-a", resource_id=rec["id"])
    assert record["status"] == "awaiting_consent"
    assert record["payload"]["consent_signature_verified"] is True
    assert record["payload"]["consent_revoked"] is True
    assert not record["payload"]["consent_eligible_for_review"]
    assert not restarted.verify(tenant_id="tenant-a", resource_id=rec["id"])[
        "consent_eligible_for_review"
    ]
    for idem in ("approved", "new"):
        with pytest.raises(ValueError, match="revoked"):
            restarted.create_or_replay(**{**kwargs, "idempotency_key": idem})
    other, _ = restarted.create_or_replay(
        **{**kwargs, "tenant_id": "tenant-b", "raw_payload": body("tenant-b")}
    )
    assert other["payload"]["consent_eligible_for_review"] is True
