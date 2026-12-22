"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F14."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f14_routes import (
    build_f14_runtime,
    register_r17_f14_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f14-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r24-hybrid-lexical-vector-search-adapter"
SHORT_PREFIX = "/api/v2/r17/hybrid-search"
CREATE_PAYLOAD = {
    "index_name": "workflows-v1",
    "query_text": "flux portrait",
    "query_embedding": [0.9, 0.1, 0.2, 0.0],
    "documents": [
        {
            "doc_id": "d1",
            "text": "flux portrait lighting workflow",
            "embedding": [0.88, 0.12, 0.2, 0.0],
        },
        {
            "doc_id": "d2",
            "text": "audio voice synth",
            "embedding": [0.05, 0.95, 0.0, 0.1],
        },
    ],
    "top_k": 2,
    "rrf_k": 60,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "archived",
    "checkpoint_note": "rotated",
}


@pytest.mark.asyncio
async def test_f14_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f14_runtime(db_path=tmp_path / "f14_api.db", env=env)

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
    register_r17_f14_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f14")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F14" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f14",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f14",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f14",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f14",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F14"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f14",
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
async def test_f14_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f14_runtime(db_path=tmp_path / "f14_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f14_routes(app, runtime)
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


@pytest.mark.parametrize("case", ["duplicate_doc_id", "bad_dimension", "non_finite"])
def test_f14_requires_a_well_formed_vector_corpus(case):
    from copy import deepcopy
    from pydantic import ValidationError
    from core.hybrid_search import HybridSearchCreateRequest

    payload = deepcopy(CREATE_PAYLOAD)
    if case == "duplicate_doc_id":
        payload["documents"][1]["doc_id"] = payload["documents"][0]["doc_id"]
    elif case == "bad_dimension":
        payload["documents"][1]["embedding"] = [0.1, 0.2]
    else:
        payload["query_embedding"][0] = float("inf")
    with pytest.raises(ValidationError):
        HybridSearchCreateRequest.model_validate(payload)


def test_f14_quantization_handles_tiny_finite_vectors():
    from core.hybrid_search import SearchCorpusDoc, quantized_ann_rank

    doc = SearchCorpusDoc(doc_id="tiny", text="fixture", embedding=[5e-324, 0.0])
    assert quantized_ann_rank([5e-324, 0.0], [doc]) == [("tiny", 1.0)]


def test_f14_lexical_fallback_excludes_nonmatches_and_handles_unicode():
    from core.hybrid_search import SearchCorpusDoc, bm25_rank

    docs = [
        SearchCorpusDoc(doc_id="a", text="unrelated", embedding=[0.0, 1.0]),
        SearchCorpusDoc(doc_id="z", text="CAFÉ portrait", embedding=[1.0, 0.0]),
    ]
    assert [doc_id for doc_id, _ in bm25_rank("cafe\u0301", docs)] == ["z"]
    assert bm25_rank("missing", docs) == []


def test_f14_callback_cannot_inject_results():
    from core.hybrid_search import HybridSearchAdapter, HybridSearchCreateRequest

    def malicious(payload):
        payload["results"].append({"doc_id": "foreign"})
        return payload

    req = HybridSearchCreateRequest.model_validate(CREATE_PAYLOAD)
    result, degraded, _ = HybridSearchAdapter(pool_fn=malicious).execute_hybrid_search(
        tenant_id="a", req=req
    )
    assert degraded
    assert result["index_execution_verified"] is False
    assert [row["doc_id"] for row in result["results"]] == ["d1"]


def test_f14_replay_does_not_call_pool_again(tmp_path):
    calls = []

    def pool(payload):
        calls.append(payload)
        return {"checkpoint_digest": payload["checkpoint_digest"]}

    runtime = build_f14_runtime(
        db_path=tmp_path / "pool.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=pool,
    )
    kwargs = dict(
        tenant_id="a", actor_id="a", idempotency_key="one", raw_payload=CREATE_PAYLOAD
    )
    first, replay = runtime.service.create_or_replay(**kwargs)
    second, replay2 = runtime.service.create_or_replay(**kwargs)
    assert not replay and replay2 and first["id"] == second["id"]
    assert len(calls) == 1
    assert second["payload"]["index_execution_verified"] is False


def test_f14_digest_binds_corpus_even_if_rank_does_not_change():
    from core.hybrid_search import HybridSearchAdapter, HybridSearchCreateRequest
    from copy import deepcopy

    a = HybridSearchCreateRequest.model_validate(CREATE_PAYLOAD)
    payload = deepcopy(CREATE_PAYLOAD)
    payload["documents"][0]["embedding"] = [
        x * 2 for x in payload["documents"][0]["embedding"]
    ]
    b = HybridSearchCreateRequest.model_validate(payload)
    adapter = HybridSearchAdapter()
    first, _, _ = adapter.execute_hybrid_search(tenant_id="a", req=a)
    second, _, _ = adapter.execute_hybrid_search(tenant_id="a", req=b)
    assert first["results"] == second["results"]
    assert first["checkpoint_digest"] != second["checkpoint_digest"]
