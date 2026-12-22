"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F19."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f19_routes import (
    build_f19_runtime,
    register_r17_f19_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f19-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = (
    "/api/v2/rj_confyhiggsfiled/zero-friction-importer-interactive-templates"
)
SHORT_PREFIX = "/api/v2/r17/onboarding-importer"
CREATE_PAYLOAD = {
    "source_format": "comfyui_json",
    "template_name": "studio-portrait-v1",
    "nodes": [
        {"node_id": "n1", "node_type": "CheckpointLoader", "depends_on": []},
        {"node_id": "n2", "node_type": "KSampler", "depends_on": ["n1"]},
    ],
    "disclosure_stage": "imported",
    "estimated_lcp_ms": 620.0,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "template_configured",
    "onboarding_note": "configured",
}


@pytest.mark.asyncio
async def test_f19_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f19_runtime(db_path=tmp_path / "f19_api.db", env=env)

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
    register_r17_f19_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f19")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F19" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f19",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f19",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f19",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f19",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F19"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f19",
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
async def test_f19_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f19_runtime(db_path=tmp_path / "f19_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f19_routes(app, runtime)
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


def test_f19_import_identity_tracks_node_types_and_dependencies():
    from core.onboarding_importer import (
        OnboardingImporterAdapter,
        OnboardingImporterCreateRequest,
    )

    original = [
        *CREATE_PAYLOAD["nodes"],
        {"node_id": "n3", "node_type": "Preview", "depends_on": ["n1", "n2"]},
    ]

    def fingerprint(nodes):
        req = OnboardingImporterCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "nodes": nodes}
        )
        return OnboardingImporterAdapter().import_template(
            tenant_id="tenant-a", req=req
        )[0]["import_digest"]

    reordered = [
        {**item, "depends_on": item["depends_on"][::-1]} for item in original[::-1]
    ]
    assert fingerprint(original) == fingerprint(reordered)
    assert fingerprint(original) != fingerprint(
        [{**original[0], "node_type": "OtherLoader"}, *original[1:]]
    )
    assert fingerprint(original) != fingerprint(
        [*original[:2], {**original[2], "depends_on": ["n2"]}]
    )


def _fixture_prompt():
    return {
        "1": {
            "class_type": "CheckpointLoaderSimple",
            "inputs": {"ckpt_name": "fixture.safetensors"},
        },
        "2": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "seed": 42}},
        "3": {"class_type": "UninstalledNode", "inputs": {"source": ["2", 0]}},
    }


def _prompt_png(prompt_bytes, compressed=False):
    import base64
    import struct
    import zlib

    def chunk(kind, data):
        return (
            struct.pack(">I", len(data))
            + kind
            + data
            + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
        )

    raw = b"\x89PNG\r\n\x1a\n" + chunk(
        b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)
    )
    raw += (
        chunk(b"zTXt", b"prompt\0\0" + zlib.compress(prompt_bytes))
        if compressed
        else chunk(b"tEXt", b"prompt\0" + prompt_bytes)
    )
    raw += chunk(b"IDAT", zlib.compress(b"\0\0\0\0")) + chunk(b"IEND", b"")
    return base64.b64encode(raw).decode()


@pytest.mark.asyncio
async def test_f19_real_file_graph_through_http(tmp_path):
    import json

    runtime = build_f19_runtime(
        db_path=tmp_path / "import.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    token, _ = runtime.auth_store.issue_api_key(
        tenant_id="a", actor_id="a", roles=["operator"]
    )
    app = web.Application()
    register_r17_f19_routes(app, runtime)
    prompt = json.dumps(_fixture_prompt())
    async with TestClient(TestServer(app)) as client:
        results = []
        for fmt, source in [
            ("comfyui_json", prompt),
            ("comfyui_png", _prompt_png(prompt.encode(), True)),
        ]:
            post = await client.post(
                SHORT_PREFIX,
                json={
                    "source_format": fmt,
                    "template_name": "fixture",
                    "source_payload": source,
                },
                headers={"X-API-Key": token, "Idempotency-Key": fmt},
            )
            assert post.status == 201, await post.text()
            result = await post.json()
            payload = result["payload"]
            assert payload["source_parsed"] and payload["topological_order"] == [
                "1",
                "2",
                "3",
            ]
            assert payload["unresolved_node_types"] == ["UninstalledNode"]
            assert (
                not payload["workflow_execution_verified"]
                and not payload["lcp_measured"]
            )
            assert "fixture.safetensors" not in json.dumps(payload)
            results.append(payload)
        assert results[0]["source_digest"] == results[1]["source_digest"]


@pytest.mark.parametrize(
    "raw",
    [
        '{"1":{},"1":{}}',
        '{"1":{"class_type":"KSampler","inputs":{"model":["missing",0]}}}',
    ],
)
def test_f19_invalid_source_json(raw):
    from core.onboarding_importer.source_parser import parse_comfyui_prompt

    with pytest.raises(ValueError):
        parse_comfyui_prompt("comfyui_json", raw)


def test_f19_png_metadata_decompression_limit_and_crc():
    import base64
    import json
    from core.onboarding_importer.source_parser import parse_comfyui_prompt

    with pytest.raises(ValueError):
        parse_comfyui_prompt("comfyui_png", _prompt_png(b"x" * 262145, True))
    png = bytearray(
        base64.b64decode(_prompt_png(json.dumps(_fixture_prompt()).encode()))
    )
    png[-1] ^= 1
    with pytest.raises(ValueError):
        parse_comfyui_prompt("comfyui_png", base64.b64encode(png).decode())


def test_f19_rejects_stage_skip_and_backwards(tmp_path):
    from core.r17_platform.db import ConflictError

    runtime = build_f19_runtime(
        db_path=tmp_path / "stages.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    result, _ = runtime.service.create_or_replay(
        tenant_id="a", actor_id="a", idempotency_key="one", raw_payload=CREATE_PAYLOAD
    )
    for status in ["completed", "discovered"]:
        with pytest.raises(ConflictError):
            runtime.service.update_optimistic(
                tenant_id="a",
                actor_id="a",
                resource_id=result["id"],
                raw_payload={"expected_version": 1, "status": status},
            )
