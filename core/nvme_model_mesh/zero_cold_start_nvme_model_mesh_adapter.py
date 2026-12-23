"""Signed NVMe model inventory proposals and worker-side shard byte validation."""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP
import hashlib
import hmac
from typing import Any, BinaryIO, Callable

from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_schema import (
    ModelShard,
    NvmeModelMeshCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_TIER_GBPS = {"rdma_pinned": 25, "nvme_of": 18, "safetensors_mmap": 14}


def verify_shard_stream(stream: BinaryIO, expected: dict[str, Any]) -> bool:
    """Verify already opened, application-authorized bytes, never open a caller path."""
    shard = ModelShard.model_validate(expected)
    digest = hashlib.sha256()
    remaining = shard.size_bytes
    while remaining:
        chunk = stream.read(min(remaining, 1024 * 1024))
        if not chunk or len(chunk) > remaining:
            return False
        digest.update(chunk)
        remaining -= len(chunk)
    return not stream.read(1) and hmac.compare_digest(digest.hexdigest(), shard.sha256)


class NvmeModelMeshAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        # Keep legacy constructor compatibility; never mount from untrusted request.

    def mount_model(
        self, *, tenant_id: str, req: NvmeModelMeshCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        size = Decimal(str(req.size_gb)) * Decimal(1_000_000_000)
        if size != size.to_integral_value() or size < 1:
            raise ValueError("size_gb must represent whole decimal bytes.")
        shards = [s.model_dump() for s in sorted(req.shards, key=lambda s: s.name)]
        if len({s["name"].casefold() for s in shards}) != len(shards):
            raise ValueError("Duplicate shard names are not permitted.")
        if shards and sum(s["size_bytes"] for s in shards) != int(size):
            raise ValueError("Declared shard bytes must match model size.")
        bandwidth = _TIER_GBPS[req.storage_tier]
        estimated = (size / Decimal(bandwidth * 1_000_000)).quantize(
            Decimal("0.1"), rounding=ROUND_HALF_UP
        )
        manifest = {
            "manifest_version": 1,
            "tenant_id": tenant_id,
            "model_id": req.model_id,
            "size_gb": req.size_gb,
            "size_bytes": int(size),
            "storage_tier": req.storage_tier,
            "eviction_policy": req.eviction_policy,
            "lora_encryption_required": True,
            "encryption_verified": False,
            "mount_verified": False,
            "shard_bytes_verified": False,
            "shards": shards,
            "inventory_declared": bool(shards),
            "illustrative_bandwidth_gbps": bandwidth,
            "estimated_load_ms": float(estimated),
            "estimate_verified": False,
        }
        digest = sha256_hex(canonical_json(manifest))
        return (
            {
                **manifest,
                "status": "planned",
                "signed_manifest": manifest,
                "manifest_sha256": digest,
                "manifest_signature": hmac_sha256_hex(
                    self._signing_secret, f"r17-f42-manifest-v1:{digest}"
                ),
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )

    def verify_manifest(self, payload: dict[str, Any], tenant_id: str) -> bool:
        manifest = payload.get("signed_manifest")
        sig = payload.get("manifest_signature")
        if (
            not isinstance(manifest, dict)
            or manifest.get("manifest_version") != 1
            or manifest.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(manifest))
        return (
            all(payload.get(k) == v for k, v in manifest.items())
            and payload.get("manifest_sha256") == digest
            and hmac.compare_digest(
                sig,
                hmac_sha256_hex(self._signing_secret, f"r17-f42-manifest-v1:{digest}"),
            )
        )
