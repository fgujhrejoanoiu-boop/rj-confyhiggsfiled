"""Domain adapter for R17-F17 Postgres/Object-Store Partitioning & Backup."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.storage_partition.postgres_object_store_partitioning_backup_schema import (
    StoragePartitionCreateRequest,
)

P95_INDEXED_READ_SLA_MS = 90.0


def compute_tenant_hash_shard(tenant_id: str, shard_count: int) -> int:
    """Deterministic SHA-256 tenant hash shard bucket in [0, shard_count)."""
    return int(sha256_hex(tenant_id)[:8], 16) % shard_count


class StoragePartitionBackupAdapter:
    """Computes tenant-hash + time-range partition plans, backup prefixes, and signed manifests."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def plan_partition_and_backup(
        self, *, tenant_id: str, req: StoragePartitionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        shard_bucket = compute_tenant_hash_shard(tenant_id, req.shard_count)
        ym_slug = req.partition_month.replace("-", "_")
        partition_suffix = f"_p_{ym_slug}_s{shard_bucket:03d}"
        partition_name = f"{req.table_name}{partition_suffix}"
        if len(partition_name) > 63:
            fingerprint = sha256_hex(req.table_name)[:12]
            prefix_length = 63 - len(partition_suffix) - len(fingerprint) - 1
            partition_name = (
                f"{req.table_name[:prefix_length]}_{fingerprint}{partition_suffix}"
            )
        ddl_preview = (
            f'CREATE TABLE IF NOT EXISTS "{partition_name}" '
            f'PARTITION OF "{req.table_name}" '
            f"FOR VALUES WITH (MODULUS {req.shard_count}, REMAINDER {shard_bucket});"
        )
        backup_prefix = (
            f"s3://{req.object_store_bucket}/r17/{req.table_name}/"
            f"month={req.partition_month}/shard={shard_bucket:03d}/"
        )
        p95_ok = req.observed_p95_read_ms < P95_INDEXED_READ_SLA_MS
        status = "planned" if p95_ok else "degraded"

        base_payload: dict[str, Any] = {
            "contract": "internal.core.v1",
            "owner": "R17",
            "table_name": req.table_name,
            "partition_month": req.partition_month,
            "shard_count": req.shard_count,
            "shard_bucket": shard_bucket,
            "partition_name": partition_name,
            "ddl_preview": ddl_preview,
            "backup_prefix": backup_prefix,
            "retention_days": req.retention_days,
            "observed_p95_read_ms": req.observed_p95_read_ms,
            "p95_sla_within_budget": p95_ok,
            "status": status,
        }
        base_payload["partition_digest"] = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        # A catalog preview is not a backup execution or receipt.
        return {**base_payload, "storage_mode": "local_partition_plan"}, False, None
