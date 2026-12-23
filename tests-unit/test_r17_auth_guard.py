"""Regression tests for centralized fail-closed R17 auth, tenant isolation, and RBAC guard."""

from __future__ import annotations

import pytest
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer

from core.auth.r17_auth_guard import (
    R17_AUTH_SIGNING_SECRET_ENV,
    AuthError,
    R17AuthGuard,
    R17AuthStore,
    auth_error_response,
    load_validated_signing_secret,
)

TEST_SECRET = "r17-production-signing-secret-must-be-at-least-32-bytes-long!"


def _build_test_app(guard: R17AuthGuard) -> web.Application:
    app = web.Application()

    async def protected_read(request: web.Request) -> web.Response:
        try:
            principal = guard.authenticate_request(
                request,
                required_roles=("viewer", "operator", "admin"),
                target_tenant_id=request.query.get("tenant_id"),
            )
        except AuthError as err:
            return auth_error_response(err)
        return web.json_response(
            {
                "tenant_id": principal.tenant_id,
                "actor_id": principal.actor_id,
                "roles": sorted(principal.roles),
                "auth_method": principal.auth_method,
            },
            headers={"Cache-Control": "no-store", "X-Zed-Token": principal.zed_token},
        )

    async def protected_admin(request: web.Request) -> web.Response:
        try:
            principal = guard.authenticate_request(request, required_roles=("admin",))
        except AuthError as err:
            return auth_error_response(err)
        return web.json_response(
            {"ok": True, "actor_id": principal.actor_id},
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/test/read", protected_read)
    app.router.add_post("/test/admin", protected_admin)
    return app


def test_load_validated_signing_secret_fails_closed_when_missing_or_short() -> None:
    with pytest.raises(AuthError) as exc_missing:
        load_validated_signing_secret({})
    assert exc_missing.value.code == "AUTH_CONFIG_INVALID"

    with pytest.raises(AuthError) as exc_short:
        load_validated_signing_secret({R17_AUTH_SIGNING_SECRET_ENV: "too-short"})
    assert exc_short.value.code == "AUTH_CONFIG_INVALID"

    secret = load_validated_signing_secret({R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET})
    assert secret == TEST_SECRET.encode("utf-8")


@pytest.mark.asyncio
async def test_spoofed_headers_without_credentials_return_401_no_store(
    tmp_path,
) -> None:
    store = R17AuthStore.from_sqlite_path(tmp_path / "auth.db")
    guard = R17AuthGuard(store, env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET})
    async with TestClient(TestServer(_build_test_app(guard))) as client:
        resp = await client.get(
            "/test/read",
            headers={
                "X-Tenant-Id": "tenant-a",
                "X-Actor-Id": "spoofed-admin",
                "X-Actor-Roles": "admin",
                "X-Actor-Permissions": "*",
            },
        )
        assert resp.status == 401
        assert resp.headers.get("Cache-Control") == "no-store"
        body = await resp.json()
        assert body["error"]["code"] == "UNAUTHENTICATED"


@pytest.mark.asyncio
async def test_api_key_auth_tenant_isolation_and_revocation(tmp_path) -> None:
    store = R17AuthStore.from_sqlite_path(tmp_path / "auth.db")
    guard = R17AuthGuard(store, env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET})
    raw_key, rec = store.issue_api_key(
        tenant_id="tenant-alpha", actor_id="user-1", roles=["operator"]
    )

    async with TestClient(TestServer(_build_test_app(guard))) as client:
        # Valid API key
        ok = await client.get("/test/read", headers={"X-API-Key": raw_key})
        assert ok.status == 200
        assert ok.headers.get("Cache-Control") == "no-store"
        assert ok.headers.get("X-Zed-Token") == rec.zed_token
        data = await ok.json()
        assert data["tenant_id"] == "tenant-alpha"
        assert data["auth_method"] == "api_key"

        # Cross-tenant header mismatch -> 403 TENANT_HEADER_MISMATCH
        mismatch_hdr = await client.get(
            "/test/read",
            headers={"X-API-Key": raw_key, "X-Tenant-Id": "tenant-beta"},
        )
        assert mismatch_hdr.status == 403
        assert (await mismatch_hdr.json())["error"]["code"] == "TENANT_HEADER_MISMATCH"

        # Cross-tenant resource target -> 403 TENANT_MISMATCH
        mismatch_target = await client.get(
            "/test/read?tenant_id=tenant-beta", headers={"X-API-Key": raw_key}
        )
        assert mismatch_target.status == 403
        assert (await mismatch_target.json())["error"]["code"] == "TENANT_MISMATCH"

        # Insufficient role -> 403 FORBIDDEN_ROLE
        no_admin = await client.post(
            "/test/admin", headers={"Authorization": f"ApiKey {raw_key}"}
        )
        assert no_admin.status == 403
        assert (await no_admin.json())["error"]["code"] == "FORBIDDEN_ROLE"

        # Revoked API key -> 401
        assert store.revoke_api_key(rec.id) is True
        revoked = await client.get("/test/read", headers={"X-API-Key": raw_key})
        assert revoked.status == 401


@pytest.mark.asyncio
async def test_signed_session_bearer_cookie_empty_roles_and_tampering(tmp_path) -> None:
    store = R17AuthStore.from_sqlite_path(tmp_path / "auth.db")
    guard = R17AuthGuard(store, env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET})
    secret_bytes = TEST_SECRET.encode("utf-8")

    token_admin, ses_admin = store.issue_signed_session(
        tenant_id="tenant-alpha",
        actor_id="admin-1",
        roles=["admin"],
        signing_secret=secret_bytes,
    )
    token_empty, _ = store.issue_signed_session(
        tenant_id="tenant-alpha",
        actor_id="no-role-user",
        roles=[],
        signing_secret=secret_bytes,
    )

    async with TestClient(TestServer(_build_test_app(guard))) as client:
        # Bearer valid
        ok = await client.post(
            "/test/admin", headers={"Authorization": f"Bearer {token_admin}"}
        )
        assert ok.status == 200

        # Cookie valid
        ok_cookie = await client.get("/test/read", cookies={"r17_session": token_admin})
        assert ok_cookie.status == 200

        # Tampered signature -> 401
        tampered = token_admin[:-4] + "0000"
        bad_sig = await client.get(
            "/test/read", headers={"Authorization": f"Bearer {tampered}"}
        )
        assert bad_sig.status == 401

        # Empty roles -> 403 FORBIDDEN_ROLE
        empty_role = await client.get(
            "/test/read", headers={"Authorization": f"Bearer {token_empty}"}
        )
        assert empty_role.status == 403
        assert (await empty_role.json())["error"]["code"] == "FORBIDDEN_ROLE"

        # Revoked session -> 401
        assert store.revoke_session(ses_admin.id) is True
        revoked = await client.get(
            "/test/read", headers={"Authorization": f"Bearer {token_admin}"}
        )
        assert revoked.status == 401
