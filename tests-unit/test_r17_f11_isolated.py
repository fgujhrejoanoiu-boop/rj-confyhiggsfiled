"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F11."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f11_routes import (
    build_f11_runtime,
    register_r17_f11_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f11-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r07-telemetry-error-usage-metering-hook"
SHORT_PREFIX = "/api/v2/r17/telemetry"
CREATE_PAYLOAD = {
    "service_name": "comfy-worker",
    "window_seconds": 300,
    "slo_target_availability": 0.999,
    "latency_threshold_ms": 200.0,
    "cost_anomaly_threshold_usd": 25.0,
    "head_sample_rate": 0.1,
    "cpu_overhead_pct": 0.7,
    "spans": [
        {
            "trace_id": "tr-api-1",
            "latency_ms": 40.0,
            "is_error": False,
            "cost_usd": 0.1,
        },
        {
            "trace_id": "tr-api-2",
            "latency_ms": 380.0,
            "is_error": True,
            "cost_usd": 28.0,
        },
    ],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "acknowledged", "operator_note": "ok"}


@pytest.mark.asyncio
async def test_f11_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f11_runtime(db_path=tmp_path / "f11_api.db", env=env)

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
    register_r17_f11_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f11")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F11" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f11",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f11",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f11",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f11",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F11"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f11",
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
async def test_f11_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f11_runtime(db_path=tmp_path / "f11_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f11_routes(app, runtime)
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


@pytest.mark.parametrize("collector_mode", ["local", "ack", "unavailable"])
def test_f11_preserves_metering_data_and_reports_delivery_state(collector_mode):
    from core.telemetry import (
        TelemetryMeteringCreateRequest,
        TelemetryMeteringHookAdapter,
    )

    request = TelemetryMeteringCreateRequest.model_validate(CREATE_PAYLOAD)
    attempts = []

    def collector(envelope):
        telemetry = envelope["telemetry"]
        attempts.append(list(telemetry["retained_trace_ids"]))
        telemetry["retained_trace_ids"].clear()
        if collector_mode == "unavailable":
            raise TimeoutError
        return {"accepted": True, "telemetry_digest": telemetry["telemetry_digest"]}

    adapter = TelemetryMeteringHookAdapter(
        signing_secret=TEST_SECRET.encode(),
        pool_fn=None if collector_mode == "local" else collector,
    )
    result, degraded, _ = adapter.evaluate_window(tenant_id="tenant-a", req=request)
    assert "tr-api-2" in result["retained_trace_ids"]
    assert all("tr-api-2" in attempt for attempt in attempts)
    assert degraded is (collector_mode == "unavailable")
    assert (
        result["export_mode"]
        == {
            "local": "local_ring",
            "ack": "otel_collector",
            "unavailable": "local_ring_fallback",
        }[collector_mode]
    )
    assert ("collector_ack" in result) is (collector_mode == "ack")


def test_f11_trace_tail_sampling_retains_all_related_spans_and_exact_cost():
    from core.telemetry.r07_telemetry_error_usage_metering_hook_schema import (
        TelemetrySpanInput,
    )
    from core.telemetry.r07_telemetry_error_usage_metering_hook_adapter import (
        adaptive_head_tail_sample,
    )

    spans = [
        TelemetrySpanInput(trace_id="error", latency_ms=1, cost_usd=0.1),
        TelemetrySpanInput(trace_id="error", latency_ms=1, is_error=True, cost_usd=0.2),
        TelemetrySpanInput(trace_id="cost", latency_ms=1, cost_usd=0.6),
        TelemetrySpanInput(trace_id="cost", latency_ms=1, cost_usd=0.5),
        TelemetrySpanInput(trace_id="ordinary", latency_ms=1, cost_usd=0.1),
    ]
    result = adaptive_head_tail_sample(
        spans=spans,
        head_sample_rate=0,
        latency_threshold_ms=100,
        cost_anomaly_threshold_usd=1,
    )
    assert len(result["retained_spans"]) == 4
    assert result["retained_trace_ids"] == ["cost", "error"]
    assert result["total_cost_exact_usd"] == "1.5"
    assert result["cost_anomaly_count"] == 1


def test_f11_reserves_and_binds_metering_before_collector(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def collector(envelope):
        calls.append(envelope)
        reserved = svc.repo.list_for_tenant(tenant_id="a")
        assert (
            len(reserved) == 1 and reserved[0].payload["collector_state"] == "reserved"
        )
        return {
            "accepted": True,
            "telemetry_digest": envelope["telemetry"]["telemetry_digest"],
        }

    svc = build_f11_runtime(
        db_path=tmp_path / "reserve.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=collector,
    ).service
    args = dict(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="one",
        raw_payload=CREATE_PAYLOAD,
    )
    result, replay = svc.create_or_replay(**args)
    assert not replay and result["version"] == 2
    assert result["payload"]["collector_state"] == "callback_acknowledged"
    assert not result["payload"]["collector_delivery_verified"]
    assert svc.create_or_replay(**args)[1] and len(calls) == 1
    with pytest.raises(ConflictError):
        svc.create_or_replay(
            **{**args, "raw_payload": {**CREATE_PAYLOAD, "service_name": "changed"}}
        )
    assert len(calls) == 1
    assert svc.verify(tenant_id="a", resource_id=result["id"])["valid"]
    with pytest.raises(ConflictError):
        svc.update_optimistic(
            tenant_id="a",
            actor_id="actor",
            resource_id=result["id"],
            raw_payload={"expected_version": 2, "status": "healthy"},
        )
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=result["id"],
        expected_version=2,
        new_status="slo_breach",
        payload_updates={"total_cost_usd": 0},
        event_type="test",
    )
    assert not svc.verify(tenant_id="a", resource_id=result["id"])[
        "signed_window_valid"
    ]


def test_f11_mismatched_ack_is_not_retried_or_claimed_delivered(tmp_path):
    calls = []

    def collector(envelope):
        calls.append(envelope)
        return {"accepted": True, "telemetry_digest": "wrong"}

    svc = build_f11_runtime(
        db_path=tmp_path / "bad-ack.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=collector,
    ).service
    result, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="one",
        raw_payload=CREATE_PAYLOAD,
    )
    assert len(calls) == 1
    assert result["payload"]["collector_state"] == "unconfirmed"
    assert result["payload"]["collector_ack"] is None
    assert svc.verify(tenant_id="a", resource_id=result["id"])["signed_window_valid"]
