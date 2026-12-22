"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F15."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f15_routes import (
    build_f15_runtime,
    register_r17_f15_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f15-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = (
    "/api/v2/rj_confyhiggsfiled/automated-contract-load-regression-ci-suite"
)
SHORT_PREFIX = "/api/v2/r17/ci-suite"
CREATE_PAYLOAD = {
    "pipeline_name": "r17-pr-gate",
    "commit_sha": "700e180e2f",
    "baseline_schema_fields": {"id": "str", "version": "int"},
    "candidate_schema_fields": {"id": "str", "version": "int", "tags": "list"},
    "latency_samples_ms": [15.0, 30.0, 42.0, 60.0],
    "p95_budget_ms": 200.0,
    "idor_probes": [
        {
            "probe_id": "p1",
            "owner_tenant_id": "t-a",
            "caller_tenant_id": "t-b",
            "observed_status_code": 404,
        }
    ],
    "coverage_percent": 90.0,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "waived", "triage_note": "reviewed"}


@pytest.mark.asyncio
async def test_f15_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f15_runtime(db_path=tmp_path / "f15_api.db", env=env)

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
    register_r17_f15_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f15")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F15" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f15",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f15",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f15",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f15",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F15"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f15",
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
async def test_f15_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f15_runtime(db_path=tmp_path / "f15_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f15_routes(app, runtime)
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


def test_f15_missing_cross_tenant_evidence_does_not_pass():
    from core.ci_quality import CIQualityCreateRequest, CIQualitySuiteAdapter

    req = CIQualityCreateRequest.model_validate({**CREATE_PAYLOAD, "idor_probes": []})
    result, _, _ = CIQualitySuiteAdapter().evaluate_quality_snapshot(
        tenant_id="tenant-a", req=req
    )
    assert result["gate_decision"] == "failed"
    assert result["idor_report"]["idor_safe"] is False
    assert result["idor_leak_count"] == 0


@pytest.mark.parametrize("latency", [-1.0, float("inf"), float("nan")])
def test_f15_rejects_invalid_latency_samples(latency):
    from pydantic import ValidationError
    from core.ci_quality import CIQualityCreateRequest

    with pytest.raises(ValidationError):
        CIQualityCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "latency_samples_ms": [latency]}
        )


def test_f15_runner_cannot_replace_the_computed_gate_decision():
    from core.ci_quality import CIQualityCreateRequest, CIQualitySuiteAdapter

    def runner(snapshot):
        snapshot["idor_report"]["idor_safe"] = True
        return {"gate_decision": "passed"}

    req = CIQualityCreateRequest.model_validate({**CREATE_PAYLOAD, "idor_probes": []})
    result, degraded, _ = CIQualitySuiteAdapter(
        pool_fn=runner
    ).evaluate_quality_snapshot(tenant_id="tenant-a", req=req)
    assert degraded
    assert result["gate_decision"] == "failed"
    assert result["idor_report"]["idor_safe"] is False


def test_f15_unrounded_latency_threshold():
    from core.ci_quality import CIQualityCreateRequest, CIQualitySuiteAdapter

    req = CIQualityCreateRequest.model_validate(
        {**CREATE_PAYLOAD, "latency_samples_ms": [200.00001]}
    )
    result, _, _ = CIQualitySuiteAdapter().evaluate_quality_snapshot(
        tenant_id="a", req=req
    )
    assert not result["p95_within_budget"]
    assert result["gate_decision"] == "failed"
    assert result["ci_execution_verified"] is False


def test_f15_empty_baseline_and_duplicate_probes_rejected():
    from core.ci_quality import CIQualityCreateRequest
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        CIQualityCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "baseline_schema_fields": {}}
        )
    with pytest.raises(ValidationError):
        CIQualityCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "idor_probes": CREATE_PAYLOAD["idor_probes"] * 2}
        )


def test_f15_replay_and_no_caller_promotion(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def pool(snapshot):
        calls.append(snapshot)
        return {"snapshot_digest": snapshot["snapshot_digest"]}

    runtime = build_f15_runtime(
        db_path=tmp_path / "pool.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=pool,
    )
    kwargs = dict(
        tenant_id="a",
        actor_id="a",
        idempotency_key="one",
        raw_payload={**CREATE_PAYLOAD, "coverage_percent": 20},
    )
    first, replay = runtime.service.create_or_replay(**kwargs)
    second, replay2 = runtime.service.create_or_replay(**kwargs)
    assert not replay and replay2 and first["id"] == second["id"]
    assert len(calls) == 1
    assert second["payload"]["ci_execution_verified"] is False
    with pytest.raises(ConflictError):
        runtime.service.update_optimistic(
            tenant_id="a",
            actor_id="a",
            resource_id=first["id"],
            raw_payload={"expected_version": second["version"], "status": "passed"},
        )


def test_f15_runner_cannot_claim_hosted_ci():
    from core.ci_quality import CIQualityCreateRequest, CIQualitySuiteAdapter

    def fake(snapshot):
        return {
            "snapshot_digest": snapshot["snapshot_digest"],
            "ci_execution_verified": True,
        }

    result, degraded, _ = CIQualitySuiteAdapter(pool_fn=fake).evaluate_quality_snapshot(
        tenant_id="a", req=CIQualityCreateRequest.model_validate(CREATE_PAYLOAD)
    )
    assert degraded and result["ci_execution_verified"] is False


def test_f15_digest_binds_original_measurements():
    from core.ci_quality import CIQualitySuiteAdapter, CIQualityCreateRequest

    a = CIQualityCreateRequest.model_validate(CREATE_PAYLOAD)
    b = CIQualityCreateRequest.model_validate(
        {**CREATE_PAYLOAD, "latency_samples_ms": [10, 35, 42, 60]}
    )
    adapter = CIQualitySuiteAdapter()
    first, _, _ = adapter.evaluate_quality_snapshot(tenant_id="a", req=a)
    second, _, _ = adapter.evaluate_quality_snapshot(tenant_id="a", req=b)
    assert first["p95_ms"] == second["p95_ms"] and first["mean_ms"] == second["mean_ms"]
    assert first["snapshot_digest"] != second["snapshot_digest"]
