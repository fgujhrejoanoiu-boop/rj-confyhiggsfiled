from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest
from sqlalchemy import select

from api_server.routes.r17_f27_routes import build_f27_runtime
from api_server.routes.r17_f27_scim_users import register_scim_user_routes
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.enterprise_sso.scim_users import USER_SCHEMA, PATCH_SCHEMA, events
from core.r17_platform.resilience import TenantTokenBucketLimiter

SECRET = "disposable-test-fixture-signing-secret-long-enough-123456789"


@pytest.mark.asyncio
async def test_scim_http_lifecycle_etag_tenant_policy_and_restart(tmp_path):
    path = tmp_path / "scim.db"
    runtime = build_f27_runtime(db_path=path, env={R17_AUTH_SIGNING_SECRET_ENV: SECRET})
    allowed = {"provisioner"}

    def authorize(p, action, resource):
        return p.actor_id in allowed

    directory = runtime.service.open_scim_users(authorize=authorize)
    app = web.Application()
    register_scim_user_routes(
        app,
        auth_guard=runtime.auth_guard,
        directory=directory,
        limiter=TenantTokenBucketLimiter(capacity=100, refill_per_sec=100),
    )
    async with TestClient(TestServer(app)) as client:
        token, _ = runtime.auth_store.issue_api_key(
            tenant_id="a", actor_id="provisioner", roles=["admin"]
        )
        other, _ = runtime.auth_store.issue_api_key(
            tenant_id="b", actor_id="provisioner", roles=["admin"]
        )
        denied, _ = runtime.auth_store.issue_api_key(
            tenant_id="a", actor_id="other", roles=["admin"]
        )
        h = {"X-API-Key": token}
        url = "/scim/v2/Users"
        body = {
            "schemas": [USER_SCHEMA],
            "userName": "FixtureUser",
            "externalId": "fixture-1",
            "active": True,
        }
        assert (await client.post(url, json=body)).status == 401
        assert (
            await client.post(url, json=body, headers={"X-API-Key": denied})
        ).status == 403
        r = await client.post(url, json=body, headers=h)
        assert r.status == 201 and r.headers["ETag"] == 'W/"1"'
        user = await r.json()
        path_url = url + "/" + user["id"]
        assert (await client.get(path_url, headers={"X-API-Key": other})).status == 404
        assert (
            await client.post(
                url,
                json={**body, "externalId": "other", "userName": "fixtureuser"},
                headers=h,
            )
        ).status == 409
        patch = {
            "schemas": [PATCH_SCHEMA],
            "Operations": [{"op": "replace", "path": "active", "value": False}],
        }
        assert (await client.patch(path_url, json=patch, headers=h)).status == 428
        assert (
            await client.patch(path_url, json=patch, headers={**h, "If-Match": 'W/"9"'})
        ).status == 412
        r = await client.patch(path_url, json=patch, headers={**h, "If-Match": 'W/"1"'})
        assert (
            r.status == 200
            and r.headers["ETag"] == 'W/"2"'
            and not (await r.json())["active"]
        )
        assert (
            await client.patch(path_url, json=patch, headers={**h, "If-Match": 'W/"1"'})
        ).status == 412
        assert (
            await client.patch(
                path_url,
                json={
                    **patch,
                    "Operations": [
                        {"op": "replace", "path": "roles", "value": ["admin"]}
                    ],
                },
                headers={**h, "If-Match": 'W/"2"'},
            )
        ).status == 400
        with directory.engine.connect() as conn:
            assert len(conn.execute(select(events)).all()) == 2
        reopened = build_f27_runtime(
            db_path=path, env={R17_AUTH_SIGNING_SECRET_ENV: SECRET}
        ).service.open_scim_users(authorize=authorize)
        principal = runtime.auth_guard._verify_api_key(token)
        assert reopened.read(principal, user["id"])["active"] is False
        allowed.clear()
        assert (await client.get(path_url, headers=h)).status == 403


def test_scim_concurrent_deactivation_one_revision(tmp_path):
    from concurrent.futures import ThreadPoolExecutor
    from core.auth.r17_auth_guard import AuthenticatedPrincipal
    from core.r17_platform.db import ConflictError

    runtime = build_f27_runtime(
        db_path=tmp_path / "scim-cas.db", env={R17_AUTH_SIGNING_SECRET_ENV: SECRET}
    )
    directory = runtime.service.open_scim_users(authorize=lambda *args: True)
    principal = AuthenticatedPrincipal(
        "a", "fixture", frozenset({"admin"}), "api_key", "fixture", "fixture"
    )
    user = directory.create(
        principal, {"schemas": [USER_SCHEMA], "externalId": "x", "userName": "fixture"}
    )

    def deactivate(_):
        try:
            return directory.set_active(
                principal, user["id"], expected_version=1, active=False
            )["meta"]["version"]
        except ConflictError:
            return "conflict"

    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(deactivate, [1, 2])) == ['W/"2"', "conflict"]
    with directory.engine.connect() as conn:
        assert len(conn.execute(select(events)).all()) == 2
