"""Domain adapter for R17-F42 Zero-Cold-Start NVMe Model Mesh."""

from __future__ import annotations

from typing import Any, Callable

from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_schema import (
    NvmeModelMeshCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_TIER_GBPS = {
    "rdma_pinned": 25.0,
    "nvme_of": 18.0,
    "safetensors_mmap": 14.0,
}


class NvmeModelMeshAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

    def mount_model(
        self,
        *,
        tenant_id: str,
        req: NvmeModelMeshCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        bandwidth_gbps = _TIER_GBPS[req.storage_tier]
        estimated_load_ms = round((req.size_gb / bandwidth_gbps) * 1000.0, 1)
        manifest = {
            "tenant_id": tenant_id,
            "model_id": req.model_id,
            "size_gb": req.size_gb,
            "storage_tier": req.storage_tier,
            "eviction_policy": req.eviction_policy,
            "lora_encrypted": req.lora_encrypted,
        }
        shard_digest_sha256 = sha256_hex(canonical_json(manifest))
        mount_attestation_hmac = hmac_sha256_hex(
            self._signing_secret, f"{tenant_id}:{shard_digest_sha256}"
        )

        base_payload: dict[str, Any] = {
            "status": "warm",
            "model_id": req.model_id,
            "size_gb": req.size_gb,
            "storage_tier": req.storage_tier,
            "eviction_policy": req.eviction_policy,
            "lora_encrypted": req.lora_encrypted,
            "estimated_load_ms": estimated_load_ms,
            "shard_digest_sha256": shard_digest_sha256,
            "mount_attestation_hmac": mount_attestation_hmac,
            "kpi_target": "<1.5s 20GB load",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["mount_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
