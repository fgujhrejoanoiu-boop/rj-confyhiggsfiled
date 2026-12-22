"""Layer 2 C2PA 2.1 signing and alpha-layering adapter for R17-F08."""

from __future__ import annotations

import hmac
from copy import deepcopy
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

SUPPORTED_ABI_VERSIONS = frozenset({"wasi-preview2", "v8-isolate-v1", "microvm-v1"})
MIN_ISOLATE_MEMORY_MB = 16
MAX_ISOLATE_MEMORY_MB = 2048
MIN_ISOLATE_CPU_MS = 100
MAX_ISOLATE_CPU_MS = 30000


class IsolateQuotaError(ValueError):
    """Raised when requested capability-based isolate quotas exceed safety bounds."""


class C2PAProvenanceAdapter:
    """Signs C2PA 2.1 manifests and computes deterministic alpha-layer composite digests."""

    def __init__(
        self,
        signing_secret: bytes,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
        max_memory_mb: int = MAX_ISOLATE_MEMORY_MB,
        max_cpu_ms: int = MAX_ISOLATE_CPU_MS,
    ) -> None:
        if not isinstance(signing_secret, (bytes, bytearray)) or not bytes(
            signing_secret
        ):
            raise ValueError("signing_secret must be non-empty bytes.")
        self._signing_secret = bytes(signing_secret)
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()
        self.max_memory_mb = max_memory_mb
        self.max_cpu_ms = max_cpu_ms

    def check_isolate_quota(
        self,
        *,
        isolate_memory_mb: int,
        isolate_cpu_ms: int,
        abi_version: str,
    ) -> dict[str, Any]:
        """Validate capability-based isolate memory/CPU bounds and ABI version."""
        if abi_version not in SUPPORTED_ABI_VERSIONS:
            raise IsolateQuotaError(f"Unsupported isolate ABI version: {abi_version!r}")
        if not (MIN_ISOLATE_MEMORY_MB <= isolate_memory_mb <= self.max_memory_mb):
            raise IsolateQuotaError(
                f"isolate_memory_mb={isolate_memory_mb} outside allowed range "
                f"[{MIN_ISOLATE_MEMORY_MB}, {self.max_memory_mb}]."
            )
        if not (MIN_ISOLATE_CPU_MS <= isolate_cpu_ms <= self.max_cpu_ms):
            raise IsolateQuotaError(
                f"isolate_cpu_ms={isolate_cpu_ms} outside allowed range "
                f"[{MIN_ISOLATE_CPU_MS}, {self.max_cpu_ms}]."
            )
        return {
            "abi_version": abi_version,
            "memory_mb": isolate_memory_mb,
            "cpu_ms": isolate_cpu_ms,
            "host_isolation": "unverified",
            "capabilities": ["c2pa.manifest.sign", "alpha.composite.digest"],
        }

    def compute_alpha_composite_digest(
        self,
        asset_digest_sha256: str,
        alpha_layers: list[dict[str, Any]],
    ) -> str:
        """Compute deterministic SHA-256 composite digest across ordered alpha layers."""
        normalized_layers = [
            {
                "layer_id": str(layer["layer_id"]),
                "blend_mode": str(layer["blend_mode"]),
                "opacity": float(layer["opacity"]),
                "mask_digest_sha256": str(layer["mask_digest_sha256"]),
            }
            for layer in alpha_layers
        ]
        composite_material = {
            "asset_digest_sha256": asset_digest_sha256,
            "alpha_layers": normalized_layers,
        }
        return sha256_hex(canonical_json(composite_material))

    def _build_signed_manifest(
        self,
        *,
        tenant_id: str,
        request_data: dict[str, Any],
        isolate_quota: dict[str, Any],
        execution_mode: str,
        pool_metadata: dict[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        alpha_layers = list(request_data.get("alpha_layers", []))
        asset_digest = str(request_data["asset_digest_sha256"])
        alpha_composite_digest = self.compute_alpha_composite_digest(
            asset_digest,
            alpha_layers,
        )
        manifest_core = {
            "c2pa_version": "2.1",
            "local_manifest_version": 2,
            "tenant_id": tenant_id,
            "idempotency_key": idempotency_key,
            "request_digest_sha256": sha256_hex(canonical_json(request_data)),
            "isolate_quota": isolate_quota,
            "schema_version": str(request_data["schema_version"]),
            "claim_generator": str(request_data["claim_generator"]),
            "asset_digest_sha256": asset_digest,
            "alpha_composite_digest_sha256": alpha_composite_digest,
            "alpha_layer_count": len(alpha_layers),
            "abi_version": str(request_data["abi_version"]),
            "assertions": [
                {
                    "label": "c2pa.hash.data",
                    "alg": "sha256",
                    "digest": asset_digest,
                },
                {
                    "label": "com.atelier.alpha.layering",
                    "alg": "sha256",
                    "composite_digest": alpha_composite_digest,
                    "layer_count": len(alpha_layers),
                },
            ],
        }
        manifest_digest = sha256_hex(canonical_json(manifest_core))
        signature = hmac_sha256_hex(self._signing_secret, manifest_digest)
        result: dict[str, Any] = {
            "c2pa_version": "2.1",
            "manifest_core": manifest_core,
            "manifest_digest_sha256": manifest_digest,
            "signature_hmac_sha256": signature,
            "alpha_composite_digest_sha256": alpha_composite_digest,
            "isolate_quota": isolate_quota,
            "execution_mode": execution_mode,
            "c2pa_interoperability_verified": False,
        }
        if pool_metadata is not None:
            result["pool_metadata"] = pool_metadata
        return result

    def sign_and_layer(
        self,
        *,
        tenant_id: str,
        request_data: dict[str, Any],
        idempotency_key: str | None = None,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Execute C2PA signing + alpha layering with circuit breaker and offline fallback."""
        isolate_quota = self.check_isolate_quota(
            isolate_memory_mb=int(request_data["isolate_memory_mb"]),
            isolate_cpu_ms=int(request_data["isolate_cpu_ms"]),
            abi_version=str(request_data["abi_version"]),
        )

        def _primary() -> dict[str, Any]:
            if self.pool_fn is None:
                return self._build_signed_manifest(
                    tenant_id=tenant_id,
                    request_data=request_data,
                    isolate_quota=isolate_quota,
                    execution_mode="local_manifest",
                    idempotency_key=idempotency_key,
                )
            try:
                pool_output = self.pool_fn(deepcopy(request_data))
            except Exception as exc:
                raise RuntimeError(
                    f"Isolate fault contained ({type(exc).__name__}): {exc}"
                ) from exc
            pool_meta = (
                pool_output
                if isinstance(pool_output, dict)
                else {"result": pool_output}
            )
            return self._build_signed_manifest(
                tenant_id=tenant_id,
                request_data=request_data,
                isolate_quota=isolate_quota,
                execution_mode="primary_pool",
                idempotency_key=idempotency_key,
                pool_metadata=pool_meta,
            )

        def _fallback() -> dict[str, Any]:
            return self._build_signed_manifest(
                tenant_id=tenant_id,
                request_data=request_data,
                isolate_quota=isolate_quota,
                execution_mode="offline_fallback",
                idempotency_key=idempotency_key,
            )

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
        )

    def verify_manifest_signature(self, manifest: dict[str, Any]) -> dict[str, Any]:
        """Recompute SHA-256 digest and HMAC-SHA256 signature in constant time."""
        manifest_core = manifest.get("manifest_core")
        recorded_digest = str(manifest.get("manifest_digest_sha256", ""))
        recorded_sig = str(manifest.get("signature_hmac_sha256", ""))
        if (
            not isinstance(manifest_core, dict)
            or manifest_core.get("local_manifest_version") != 2
        ):
            return {
                "valid": False,
                "digest_valid": False,
                "signature_valid": False,
                "reason": "Missing or invalid manifest_core.",
            }
        expected_digest = sha256_hex(canonical_json(manifest_core))
        expected_sig = hmac_sha256_hex(self._signing_secret, expected_digest)
        digest_valid = hmac.compare_digest(
            recorded_digest.encode(), expected_digest.encode()
        )
        signature_valid = hmac.compare_digest(
            recorded_sig.encode(), expected_sig.encode()
        )
        return {
            "valid": digest_valid and signature_valid,
            "digest_valid": digest_valid,
            "signature_valid": signature_valid,
            "manifest_digest_sha256": expected_digest,
        }

    def circuit_state(self, tenant_id: str) -> str:
        """Return current per-tenant circuit breaker state."""
        return self.circuit_breaker.state(tenant_id)
