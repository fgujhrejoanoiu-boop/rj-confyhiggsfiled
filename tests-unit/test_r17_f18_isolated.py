"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F18."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f18_routes import (
    build_f18_runtime,
    register_r17_f18_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f18-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = (
    "/api/v2/rj_confyhiggsfiled/r08-zero-knowledge-e2ee-sensitive-vault-mode"
)
SHORT_PREFIX = "/api/v2/r17/e2ee-vault"
CREATE_PAYLOAD = {
    "vault_id": "vault-01",
    "subject_id": "user-alice",
    "required_relation": "owner",
    "cipher_suite": "AES-256-GCM",
    "ciphertext_b64": "ZW5jcnlwdGVkX3BheWxvYWRfYnl0ZXNfMTIzNDU2",
    "nonce_hex": "a1b2c3d4e5f6a1b2c3d4e5f6",
    "auth_tag_hex": "00112233445566778899aabbccddeeff",
    "key_id": "kms-key-01",
    "kdf_salt_hex": "11223344556677889900aabbccddeeff",
    "rebac_tuples": [
        {"subject_id": "user-alice", "relation": "owner", "vault_id": "vault-01"}
    ],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "revoked", "audit_note": "revoked"}


@pytest.mark.asyncio
async def test_f18_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f18_runtime(db_path=tmp_path / "f18_api.db", env=env)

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
    register_r17_f18_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f18")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F18" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f18",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f18",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f18",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f18",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F18"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f18",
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

        unsupported_rotation = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "rotated"},
            headers={"X-API-Key": token_a},
        )
        assert unsupported_rotation.status == 409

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
async def test_f18_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f18_runtime(db_path=tmp_path / "f18_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f18_routes(app, runtime)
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


def test_f18_local_envelope_is_metadata_only_without_provider():
    from core.e2ee_vault import E2EEVaultCreateRequest, ZeroKnowledgeE2EEVaultAdapter

    request = E2EEVaultCreateRequest.model_validate(CREATE_PAYLOAD)
    result, _, _ = ZeroKnowledgeE2EEVaultAdapter(
        signing_secret=TEST_SECRET.encode()
    ).seal_vault_envelope(tenant_id="tenant-a", req=request)
    assert result["status"] == "locked"
    assert result["vault_mode"] == "metadata_only"
    assert result["rebac_allowed"] is False
    assert "ciphertext_b64" not in result


@pytest.mark.parametrize(
    "change",
    [
        {"nonce_hex": "ab" * 24},
        {"auth_tag_hex": "ab" * 17},
        {"nonce_hex": "aa " * 8},
        {"cipher_suite": "XChaCha20-Poly1305"},
    ],
)
def test_f18_cipher_specific_dimensions(change):
    from core.e2ee_vault import E2EEVaultCreateRequest, ZeroKnowledgeE2EEVaultAdapter

    req = E2EEVaultCreateRequest.model_validate({**CREATE_PAYLOAD, **change})
    with pytest.raises(ValueError):
        ZeroKnowledgeE2EEVaultAdapter(
            signing_secret=TEST_SECRET.encode()
        ).seal_vault_envelope(tenant_id="a", req=req)


def test_f18_metadata_does_not_claim_a_secret_commitment():
    from core.e2ee_vault import E2EEVaultCreateRequest, ZeroKnowledgeE2EEVaultAdapter

    req = E2EEVaultCreateRequest.model_validate(CREATE_PAYLOAD)
    adapter = ZeroKnowledgeE2EEVaultAdapter(signing_secret=TEST_SECRET.encode())
    a = adapter.seal_vault_envelope(tenant_id="a", req=req)[0]
    b = adapter.seal_vault_envelope(tenant_id="b", req=req)[0]
    assert a["vault_digest"] != b["vault_digest"]
    assert adapter.verify_metadata("a", a)
    assert not adapter.verify_metadata("b", a)
    assert not adapter.verify_metadata("a", {**a, "ciphertext_bytes": 999})
    assert a["key_commitment"] is None and a["kdf_iterations"] is None
    assert (
        not a["encryption_verified"]
        and not a["ciphertext_stored"]
        and not a["authorization_current"]
    )


@pytest.mark.asyncio
async def test_f18_local_crypto_route_restricts_network(tmp_path):
    runtime = build_f18_runtime(
        db_path=tmp_path / "crypto.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    app = web.Application()
    register_r17_f18_routes(app, runtime)
    async with TestClient(TestServer(app)) as client:
        response = await client.get("/console/r17/f18/local-crypto")
        assert (
            response.status == 200
            and "connect-src 'none'" in response.headers["Content-Security-Policy"]
        )
        assert "/console/r17/f18/local-crypto.mjs" in await response.text()
        module = await client.get("/console/r17/f18/local-crypto.mjs")
        assert module.status == 200 and "crypto.subtle.encrypt" in await module.text()
