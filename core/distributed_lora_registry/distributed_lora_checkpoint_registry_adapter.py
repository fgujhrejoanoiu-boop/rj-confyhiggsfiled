"""Domain adapter for R17-F71 Distributed LoRA & Checkpoint Registry.

Provides OCI-like content-addressed R2 registry manifest generation with
per-chunk BLAKE2b Merkle verification, SHA-256 manifest digesting, and
HMAC-SHA256 registry attestation.
"""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.distributed_lora_registry.distributed_lora_checkpoint_registry_schema import (
    DistributedLoraRegistryCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

ALLOWED_PUBLISH_ROLES = frozenset({"ml_publisher", "studio_admin", "ci_release_bot"})


class DistributedLoraRegistryAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_manifest(self, manifest_body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(manifest_body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_manifest_signature(
        self, manifest_body: dict[str, Any], signature: str
    ) -> bool:
        expected = self.sign_manifest(manifest_body)
        return hmac.compare_digest(expected, signature)

    def _compute_chunk_digests(
        self, req: DistributedLoraRegistryCreateRequest
    ) -> tuple[list[str], str, int]:
        chunk_digests: list[str] = []
        total_bytes = 0
        for idx, chunk_hex in enumerate(req.chunk_payloads_hex):
            try:
                raw = bytes.fromhex(chunk_hex)
            except ValueError as exc:
                raise ValueError(f"Chunk {idx} is not valid hex.") from exc
            total_bytes += len(raw)
            digest = hashlib.blake2b(raw, digest_size=32).hexdigest()
            chunk_digests.append(digest)

        if req.expected_chunk_blake2b:
            if len(req.expected_chunk_blake2b) != len(chunk_digests):
                raise ValueError(
                    "expected_chunk_blake2b length must match chunk_payloads_hex length."
                )
            for idx, (actual, expected) in enumerate(
                zip(chunk_digests, req.expected_chunk_blake2b)
            ):
                if not hmac.compare_digest(actual, expected.lower()):
                    raise ValueError(
                        f"Corrupt upload detected at chunk {idx}: BLAKE2b digest mismatch."
                    )

        merkle_root = hashlib.blake2b(
            "|".join(chunk_digests).encode("utf-8"), digest_size=32
        ).hexdigest()
        return chunk_digests, merkle_root, total_bytes

    def evaluate(
        self, *, tenant_id: str, req: DistributedLoraRegistryCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if req.r22_role not in ALLOWED_PUBLISH_ROLES:
            raise ValueError(f"Unauthorized R22 publish role: {req.r22_role}")

        chunk_digests, merkle_root, total_bytes = self._compute_chunk_digests(req)
        oci_descriptor = {
            "tenant_id": tenant_id,
            "artifact_name": req.artifact_name,
            "artifact_kind": req.artifact_kind,
            "r22_role": req.r22_role,
            "chunk_count": len(chunk_digests),
            "blake2b_merkle_root": merkle_root,
            "total_bytes": total_bytes,
        }
        manifest_sha256 = sha256_hex(canonical_json(oci_descriptor))
        signature = self.sign_manifest(
            {"manifest_sha256": manifest_sha256, **oci_descriptor}
        )

        result: dict[str, Any] = {
            "status": "published",
            "artifact_name": req.artifact_name,
            "artifact_kind": req.artifact_kind,
            "r22_role": req.r22_role,
            "oci_uri": f"oci://r2.atelier.internal/{tenant_id}/{req.artifact_name}@sha256:{manifest_sha256}",
            "manifest_sha256": manifest_sha256,
            "blake2b_merkle_root": merkle_root,
            "chunks_verified": len(chunk_digests),
            "total_bytes": total_bytes,
            "target_pull_gbps": req.target_pull_gbps,
            "pull_kpi_met": req.target_pull_gbps >= 10.0,
            "manifest_signature": signature,
            "metadata": dict(req.metadata),
        }

        if self._pool_fn is not None:
            if self.breaker.state(tenant_id) == "open":
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWN12_CIRCUIT_OPEN",
                        "message": "Registry replication pool circuit open; served local verified manifest.",
                    },
                )
            try:
                hook_out = self._pool_fn(dict(result))
                self.breaker.record_success(tenant_id)
                if isinstance(hook_out, dict):
                    result.update(hook_out)
            except Exception as exc:
                self.breaker.record_failure(tenant_id)
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWN12_REGISTRY_POOL_DEGRADED",
                        "message": str(exc),
                    },
                )

        return result, False, None
