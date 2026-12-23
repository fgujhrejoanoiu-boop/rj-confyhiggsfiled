import asyncio

from aiohttp import ClientSession, web
from aiohttp.test_utils import TestServer
import pytest

from core.platform_integration.standalone_bridge import StandaloneBridge
from core.platform_integration.final_platform_integration_service import (
    PlatformIntegrationService,
)
from core.r17_platform.db import R17Batch1Database


@pytest.mark.asyncio
async def test_loopback_peer_and_timeout_fallback(tmp_path):
    svc = PlatformIntegrationService(
        R17Batch1Database.from_sqlite_path(tmp_path / "bridge.db"),
        signing_secret=b"fixture" * 8,
    )

    async def make(tenant):
        row, _ = svc.create_or_replay(
            tenant_id=tenant,
            actor_id="actor",
            idempotency_key="binding",
            raw_payload={
                "platform_id": "P5",
                "sdk_version": "1.0.0",
                "pipeline_stages": ["R17", "R05"],
                "stage_edges": [["R17", "R05"]],
            },
        )
        return row

    a, b = await make("a"), await make("b")
    allowed = True
    calls = []
    mode = "ok"

    def policy(t, actor, link, version, platform, digest):
        return (
            allowed
            and actor == "actor"
            and version == 1
            and platform == "P5"
            and (t, link, digest)
            in [
                ("a", a["id"], a["payload"]["proposal_digest"]),
                ("b", b["id"], b["payload"]["proposal_digest"]),
            ]
        )

    async def peer(req):
        payload = await req.json()
        calls.append(payload)
        if mode == "slow" and payload["tenant"] == "a":
            await asyncio.sleep(0.3)
        if mode == "mismatch":
            payload["tenant"] = "other"
        return web.json_response(payload | {"compatible": True})

    app = web.Application()
    app.router.add_post("/capabilities", peer)
    async with TestServer(app) as server, ClientSession() as client:

        async def probe(payload):
            async with client.post(
                server.make_url("/capabilities"), json=payload
            ) as response:
                return await response.json()

        worker = StandaloneBridge(
            svc.repo, authorize=policy, capability_probe=probe, deadline_ms=80
        )
        kw = dict(
            tenant="a", actor="actor", binding=a["id"], version=1, trace_id="1" * 32
        )
        ok = await worker.negotiate(**kw)
        assert (
            ok["mode"] == "peer_capability_confirmed"
            and ok["binding_performed"] is False
        )
        assert (
            ok["event"]["specversion"] == "1.0" and ok["event"]["traceid"] == "1" * 32
        )
        assert calls[0]["tenant"] == "a"
        mode = "mismatch"
        with pytest.raises(ValueError, match="scope"):
            await worker.negotiate(**kw)
        mode = "slow"
        fallback = await worker.negotiate(**kw)
        assert fallback["mode"] == "standalone_local" and fallback["elapsed_ms"] < 500
        print("Loopback timeout fallback ms:", fallback["elapsed_ms"])  # noqa: T201
        count = len(calls)
        assert (await worker.negotiate(**kw))["reason"] == "circuit_open"
        assert len(calls) == count
        assert (await worker.negotiate(**(kw | {"tenant": "b", "binding": b["id"]})))[
            "mode"
        ] == "peer_capability_confirmed"
        with pytest.raises(PermissionError):
            await worker.negotiate(**(kw | {"actor": "other"}))
        allowed = False
        with pytest.raises(PermissionError):
            await worker.negotiate(**kw)
        allowed = True
        svc.update(
            tenant_id="a",
            actor_id="actor",
            resource_id=a["id"],
            raw_payload={"expected_version": 1, "status": "unbound"},
        )
        with pytest.raises(PermissionError):
            await worker.negotiate(**kw)
