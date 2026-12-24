"""Explicit all-feature smoke test; run only on a combined 80-feature snapshot."""

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes import register_available_r17_feature_routes
from core.auth.r17_auth_guard import R17AuthStore, R17_AUTH_SIGNING_SECRET_ENV

SECRET = "r17-full-stack-test-signing-secret-with-disposable-entropy-0123456789"


@pytest.mark.asyncio
async def test_all_feature_routes_share_auth_and_revocation(tmp_path, monkeypatch):
    monkeypatch.setenv(R17_AUTH_SIGNING_SECRET_ENV, SECRET)
    db_path = tmp_path / "stack.db"
    store = R17AuthStore.from_sqlite_path(db_path)
    token, row = store.issue_api_key(
        tenant_id="tenant-stack", actor_id="viewer-stack", roles=["viewer"]
    )
    app = web.Application()
    assert register_available_r17_feature_routes(app, db_path=db_path) == [
        f"F{i:02}" for i in range(1, 81)
    ]
    health_paths = sorted(
        {
            r.resource.canonical
            for r in app.router.routes()
            if r.method == "GET" and r.resource.canonical.endswith("/healthz")
        }
    )
    assert len(health_paths) == 160
    headers = {"X-API-Key": token}
    async with TestClient(TestServer(app)) as client:
        for i in range(1, 81):
            response = await client.get(f"/console/r17/f{i:02}")
            assert response.status == 200, i
            assert response.headers["Cache-Control"] == "no-store", i
            assert f"R17-F{i:02}" in await response.text(), i
        features = []
        for path in health_paths:
            unauth = await client.get(path)
            assert unauth.status == 401, path
            await unauth.read()
            response = await client.get(path, headers=headers)
            assert response.status == 200, path
            assert response.headers["Cache-Control"] == "no-store", path
            body = await response.json()
            assert body["tenant_id"] == "tenant-stack", path
            assert "recent_events" not in body and "recent_events_count" not in body, (
                path
            )
            features.append(body["feature_id"])
        assert sorted(features) == sorted([f"R17-F{i:02}" for i in range(1, 81)] * 2)
        assert store.revoke_api_key(row.id)
        for path in health_paths:
            response = await client.get(path, headers=headers)
            assert response.status == 401, path
            await response.read()
