from types import SimpleNamespace

import pytest
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer

from core.auth.r17_auth_guard import R17AuthStore, R17AuthGuard

import api_server.routes as routes


def test_route_discovery_requires_complete_contract_before_mount(tmp_path, monkeypatch):
    for name in ("r17_f01_routes", "r17_f02_routes"):
        (tmp_path / f"{name}.py").touch()
    calls = []
    modules = {
        "api_server.routes.r17_f01_routes": SimpleNamespace(
            build_f01_runtime=lambda **kwargs: calls.append(kwargs),
            register_r17_f01_routes=lambda *_: None,
        ),
        "api_server.routes.r17_f02_routes": SimpleNamespace(),
    }
    monkeypatch.setattr(routes, "__file__", str(tmp_path / "__init__.py"))
    monkeypatch.setattr(
        routes, "importlib", SimpleNamespace(import_module=modules.__getitem__)
    )

    app = web.Application()
    with pytest.raises(
        RuntimeError, match=r"F02.*build_f02_runtime.*register_r17_f02_routes"
    ):
        routes.register_available_r17_feature_routes(
            app, db_path=tmp_path / "platform.db"
        )
    assert calls == []


def test_route_discovery_mounts_complete_modules_in_order(tmp_path, monkeypatch):
    modules = {}
    calls = []
    for feature in ("f24", "f01"):
        (tmp_path / f"r17_{feature}_routes.py").touch()
        modules[f"api_server.routes.r17_{feature}_routes"] = SimpleNamespace(
            **{
                f"build_{feature}_runtime": lambda *, db_path, feature=feature: (
                    feature,
                    db_path,
                ),
                f"register_r17_{feature}_routes": lambda _app, runtime: calls.append(
                    runtime
                ),
            }
        )
    monkeypatch.setattr(routes, "__file__", str(tmp_path / "__init__.py"))
    monkeypatch.setattr(
        routes, "importlib", SimpleNamespace(import_module=modules.__getitem__)
    )
    db_path = tmp_path / "platform.db"
    assert routes.register_available_r17_feature_routes(
        web.Application(), db_path=db_path
    ) == ["F01", "F24"]
    assert calls == [("f01", db_path), ("f24", db_path)]


@pytest.mark.asyncio
async def test_health_response_has_authenticated_scope_not_global_counts(tmp_path):
    store = R17AuthStore.from_sqlite_path(tmp_path / "health.db")
    token, _ = store.issue_api_key(
        tenant_id="tenant-a", actor_id="viewer", roles=["viewer"]
    )
    app = web.Application()
    service = SimpleNamespace(
        healthz=lambda **_: {
            "status": "degraded",
            "feature_id": "wrong",
            "tenant_id": "tenant-b",
            "recent_events": 23,
            "recent_events_count": 24,
        }
    )
    routes.register_feature_crud_routes(
        app,
        auth_guard=R17AuthGuard(store),
        service=service,
        feature_id="R17-F01",
        event_type="r17.test",
        prefixes=("/r17",),
    )
    async with TestClient(TestServer(app)) as client:
        denied = await client.get("/r17/healthz")
        assert denied.status == 401
        response = await client.get("/r17/healthz", headers={"X-API-Key": token})
        assert response.status == 200
        assert await response.json() == {
            "status": "degraded",
            "feature_id": "R17-F01",
            "tenant_id": "tenant-a",
        }
