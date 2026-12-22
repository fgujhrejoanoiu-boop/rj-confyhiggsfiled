"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F21."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f21_routes import (
    build_f21_runtime,
    register_r17_f21_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f21-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = (
    "/api/v2/rj_confyhiggsfiled/edge-caching-streaming-latency-optimization"
)
SHORT_PREFIX = "/api/v2/r17/edge-perf"
CREATE_PAYLOAD = {
    "cache_key": "wf:portrait:v1",
    "baseline_p95_ms": 220.0,
    "cached_p95_ms": 95.0,
    "cache_tier": "lru_redis",
    "coalesce_requests": True,
    "ttl_seconds": 300,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "archived", "perf_note": "ok"}


@pytest.mark.asyncio
async def test_f21_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f21_runtime(db_path=tmp_path / "f21_api.db", env=env)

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
    register_r17_f21_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f21")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F21" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f21",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f21",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f21",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f21",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F21"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "degraded"
        assert created_data["payload"]["cache_mode"] == "local_preview"
        assert created_data["payload"]["sla_met"] is False
        assert created_data["payload"]["projected_sla_met"] is True

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f21",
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

        unsupported = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={**PATCH_PAYLOAD, "status": "warmed"},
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
async def test_f21_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f21_runtime(db_path=tmp_path / "f21_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f21_routes(app, runtime)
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


@pytest.mark.asyncio
async def test_f21_singleflight_and_canceled_waiter():
    import asyncio
    from core.edge_perf.local_cache import CacheKey, LocalSingleflightCache

    cache = LocalSingleflightCache()
    key = CacheKey("a", "role", "asset", "json")
    calls = 0
    entered = asyncio.Event()
    release = asyncio.Event()

    async def load():
        nonlocal calls
        calls += 1
        entered.set()
        await release.wait()
        return b"data"

    first = asyncio.create_task(cache.get_or_load(key, load))
    await entered.wait()
    others = [asyncio.create_task(cache.get_or_load(key, load)) for _ in range(8)]
    await asyncio.sleep(0)
    first.cancel()
    with pytest.raises(asyncio.CancelledError):
        await first
    release.set()
    assert await asyncio.gather(*others) == [b"data"] * 8 and calls == 1
    assert await cache.get_or_load(key, load) == b"data" and calls == 1
    await cache.close()


@pytest.mark.asyncio
async def test_f21_tenant_scope_ttl_and_lru_bounds():
    from core.edge_perf.local_cache import CacheKey, LocalSingleflightCache

    now = [0.0]
    cache = LocalSingleflightCache(
        max_entries=2,
        max_bytes=4,
        max_value_bytes=2,
        ttl_seconds=1,
        clock=lambda: now[0],
    )
    calls = []

    async def load():
        calls.append(1)
        return b"ab"

    keys = [
        CacheKey("a", "role", "asset", "json"),
        CacheKey("b", "role", "asset", "json"),
        CacheKey("a", "other", "asset", "json"),
    ]
    for k in keys[:2]:
        await cache.get_or_load(k, load)
    await cache.get_or_load(keys[0], load)
    await cache.get_or_load(keys[2], load)
    await cache.get_or_load(keys[1], load)
    assert len(calls) == 4
    now[0] = 2
    await cache.get_or_load(keys[1], load)
    assert len(calls) == 5
    await cache.close()


@pytest.mark.asyncio
async def test_f21_invalidation_cannot_repopulate_and_loader_bounds():
    import asyncio
    from core.edge_perf.local_cache import CacheKey, LocalSingleflightCache

    cache = LocalSingleflightCache(max_inflight=1, max_value_bytes=4)
    key = CacheKey("a", "role", "asset", "json")
    entered = asyncio.Event()

    async def resistant():
        entered.set()
        try:
            await asyncio.sleep(30)
        except asyncio.CancelledError:
            return b"old"
        return b"old"

    task = asyncio.create_task(cache.get_or_load(key, resistant))
    await entered.wait()
    with pytest.raises(RuntimeError):
        await cache.get_or_load(CacheKey("b", "role", "asset", "json"), resistant)
    cache.invalidate(key)
    with pytest.raises(asyncio.CancelledError):
        await task

    async def new():
        return b"new"

    assert await cache.get_or_load(key, new) == b"new"
    cache.invalidate(key)

    async def oversized():
        return b"12345"

    with pytest.raises(ValueError):
        await cache.get_or_load(key, oversized)
    assert await cache.get_or_load(key, new) == b"new"
    await cache.close()


@pytest.mark.asyncio
async def test_f21_timeout_does_not_cache_failed_load():
    import asyncio
    from core.edge_perf.local_cache import CacheKey, LocalSingleflightCache

    cache = LocalSingleflightCache(load_timeout=0.01)
    key = CacheKey("a", "scope", "asset", "json")

    async def slow():
        await asyncio.sleep(1)
        return b"late"

    with pytest.raises(TimeoutError):
        await cache.get_or_load(key, slow)

    async def fast():
        return b"fresh"

    assert await cache.get_or_load(key, fast) == b"fresh"
    await cache.close()


def test_f21_projection_disambiguates_tenant_and_cache_key():
    from core.edge_perf import EdgePerfCreateRequest, EdgePerfOptimizationAdapter
    from pydantic import ValidationError

    adapter = EdgePerfOptimizationAdapter(signing_secret=TEST_SECRET.encode())

    def project(tenant, key):
        req = EdgePerfCreateRequest.model_validate({**CREATE_PAYLOAD, "cache_key": key})
        return adapter.evaluate_benchmark(tenant_id=tenant, req=req)[0]

    assert (
        project("a:b", "cc")["cache_key_hash"] != project("a", "b:cc")["cache_key_hash"]
    )
    with pytest.raises(ValidationError):
        EdgePerfCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "baseline_p95_ms": 5e-324}
        )
