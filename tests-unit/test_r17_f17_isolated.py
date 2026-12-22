"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F17."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f17_routes import (
    build_f17_runtime,
    register_r17_f17_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f17-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/postgres-object-store-partitioning-backup"
SHORT_PREFIX = "/api/v2/r17/storage-partitions"
CREATE_PAYLOAD = {
    "table_name": "rj_confyhiggsfiled_workflows",
    "partition_month": "2026-12",
    "shard_count": 16,
    "object_store_bucket": "atelier-prod-backups",
    "retention_days": 90,
    "observed_p95_read_ms": 42.5,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "archived", "backup_note": "ok"}


@pytest.mark.asyncio
async def test_f17_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f17_runtime(db_path=tmp_path / "f17_api.db", env=env)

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
    register_r17_f17_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f17")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F17" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f17",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f17",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f17",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f17",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F17"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f17",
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

        unsupported_backup = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "backed_up"},
            headers={"X-API-Key": token_a},
        )
        assert unsupported_backup.status == 409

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
async def test_f17_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f17_runtime(db_path=tmp_path / "f17_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f17_routes(app, runtime)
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


def test_f17_local_catalog_does_not_claim_a_completed_backup():
    from core.storage_partition import (
        StoragePartitionBackupAdapter,
        StoragePartitionCreateRequest,
    )

    req = StoragePartitionCreateRequest.model_validate(CREATE_PAYLOAD)

    def backup(_plan):
        pytest.fail("Creating a planning record must not start a backup")

    result, _, _ = StoragePartitionBackupAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=backup
    ).plan_partition_and_backup(tenant_id="tenant-a", req=req)
    assert result["status"] == "planned"
    assert result["storage_mode"] == "local_partition_plan"
    assert "backup_ack" not in result


def test_f17_long_table_names_keep_distinct_partition_identifiers():
    from core.storage_partition import (
        StoragePartitionBackupAdapter,
        StoragePartitionCreateRequest,
    )

    adapter = StoragePartitionBackupAdapter(signing_secret=TEST_SECRET.encode())

    def name(suffix):
        req = StoragePartitionCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "table_name": "a" * 62 + suffix}
        )
        return adapter.plan_partition_and_backup(tenant_id="tenant-a", req=req)[0][
            "partition_name"
        ]

    assert name("x") != name("y")
    assert len(name("x").encode()) <= 63
    assert len(name("y").encode()) <= 63


@pytest.mark.parametrize(
    "field,value",
    [
        ("object_store_bucket", "bucket/path"),
        ("object_store_bucket", "127.0.0.1"),
        ("table_name", "workflows\n"),
        ("partition_month", "0000-01"),
    ],
)
def test_f17_rejects_unsafe_storage_plan(field, value):
    from pydantic import ValidationError
    from core.storage_partition import StoragePartitionCreateRequest

    with pytest.raises(ValidationError):
        StoragePartitionCreateRequest.model_validate({**CREATE_PAYLOAD, field: value})


def test_f17_partition_preview_month_bounds_and_tenant_prefix():
    from core.storage_partition import (
        StoragePartitionBackupAdapter,
        StoragePartitionCreateRequest,
    )

    adapter = StoragePartitionBackupAdapter(signing_secret=TEST_SECRET.encode())
    req = StoragePartitionCreateRequest.model_validate(CREATE_PAYLOAD)
    a = adapter.plan_partition_and_backup(tenant_id="a", req=req)[0]
    b = adapter.plan_partition_and_backup(tenant_id="b", req=req)[0]
    assert "FROM ('2026-12-01') TO ('2027-01-01')" in a["ddl_preview"]
    assert "PARTITION BY LIST (shard_bucket)" in a["ddl_preview"]
    assert a["backup_prefix"] != b["backup_prefix"]
    assert a["partition_digest"] != b["partition_digest"]
    assert not a["partition_execution_verified"] and not a["backup_execution_verified"]


def test_f17_operator_allowlist_denies_sqlite(tmp_path):
    from sqlalchemy import create_engine
    from core.storage_partition.partition_ddl import ensure_partition

    with pytest.raises(ValueError, match="PostgreSQL"):
        ensure_partition(
            create_engine(f"sqlite:///{tmp_path / 'db'}"),
            schema="public",
            table="workflows",
            tenant_id="a",
            month="2026-12",
            shard_count=16,
            allowed=frozenset({("a", "public", "workflows", 16)}),
        )
