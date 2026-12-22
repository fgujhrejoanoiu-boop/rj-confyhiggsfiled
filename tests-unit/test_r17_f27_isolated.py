"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F27."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f27_routes import (
    build_f27_runtime,
    register_r17_f27_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f27-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/sso-saml-oidc-scim-immutable-audit-log"
SHORT_PREFIX = "/api/v2/r17/enterprise-sso"
CREATE_PAYLOAD = {
    "idp_protocol": "oidc",
    "idp_issuer": "https://idp.atelier.example",
    "scim_group_id": "grp-eng",
    "member_principals": ["u1", "u2"],
    "rebac_relation": "editor",
    "group_edges": [["grp-root", "grp-eng"]],
    "propagation_latency_ms": 16.0,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "archived"}


@pytest.mark.asyncio
async def test_f27_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f27_runtime(db_path=tmp_path / "f27_api.db", env=env)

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
    register_r17_f27_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f27")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F27" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f27",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f27",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f27",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f27",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F27"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "pending"
        assert created_data["payload"]["permissions_applied"] is False
        assert created_data["payload"]["identity_verified"] is False
        assert "assertion_signature" not in created_data["payload"]
        assert "rebac_tuples" not in created_data["payload"]

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f27",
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
        assert (await healthz.json())["propagation_mode"] == "mapping_preview"

        verified = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_a}
        )
        assert verified.status == 200
        verification = await verified.json()
        assert verification["verification_scope"] == "local_audit_chain"
        assert verification["audit_verification_scope"] in {
            "legacy_local_chain",
            "v2_checkpoint_digests_and_current_state",
        }
        cross_tenant_verify = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_b}
        )
        assert cross_tenant_verify.status == 404

        sse = await client.get(
            f"{ROADMAP_PREFIX}/{rid}/stream", headers={"X-API-Key": token_a}
        )
        assert sse.status == 200
        assert "text/event-stream" in sse.headers.get("Content-Type", "")
        assert "com.atelier.r17." in await sse.text()

        unsupported = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "rebac_relation": "admin", "status": "synced"},
            headers={"X-API-Key": token_a},
        )
        assert unsupported.status == 400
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
async def test_f27_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f27_runtime(db_path=tmp_path / "f27_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f27_routes(app, runtime)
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


def test_mapping_is_preview_only_and_group_graph_is_bounded():
    from pydantic import ValidationError
    from core.enterprise_sso.sso_saml_oidc_scim_immutable_audit_log_adapter import (
        EnterpriseSsoScimAdapter,
        validate_group_hierarchy_dag,
    )
    from core.enterprise_sso.sso_saml_oidc_scim_immutable_audit_log_schema import (
        SsoScimSyncCreateRequest,
    )

    def provision(_payload):
        pytest.fail("unverified group mappings must not invoke provisioning")

    req = SsoScimSyncCreateRequest(
        **{**CREATE_PAYLOAD, "member_principals": ["u1", " u1 ", "u2"]}
    )
    result, _, _ = EnterpriseSsoScimAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=provision
    ).sync_scim_rebac(tenant_id="example-tenant", req=req)
    assert result["permissions_applied"] is False
    assert result["proposed_group_members"] == [
        {"principal_id": "u1", "relation": "editor"},
        {"principal_id": "u2", "relation": "editor"},
    ]
    assert validate_group_hierarchy_dag("a", [("a", "b"), ("a", "b")]) == ["a", "b"]
    with pytest.raises(ValueError, match="Cycle"):
        validate_group_hierarchy_dag("a", [("a", "b"), ("b", "a")])
    for update in [{"member_principals": [" "]}, {"group_edges": [("x", "y")] * 257}]:
        with pytest.raises(ValidationError):
            SsoScimSyncCreateRequest(**{**CREATE_PAYLOAD, **update})
