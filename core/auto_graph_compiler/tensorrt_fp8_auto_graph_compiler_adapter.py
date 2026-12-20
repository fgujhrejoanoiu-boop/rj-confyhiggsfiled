"""Domain adapter for R17-F41 TensorRT/FP8 Auto-Graph Compiler."""

from __future__ import annotations

from typing import Any, Callable

from core.auto_graph_compiler.tensorrt_fp8_auto_graph_compiler_schema import (
    AutoGraphCompileCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_SPEEDUP_BY_PRECISION = {
    "fp8": 2.4,
    "int8": 2.6,
    "fp16": 1.6,
    "bf16": 1.5,
}


def validate_profile_bucket(bucket: str) -> str:
    parts = bucket.lower().split("x")
    if len(parts) != 2 or not all(p.isdigit() for p in parts):
        raise ValueError(
            f"Invalid profile_bucket '{bucket}': expected WIDTHxHEIGHT (e.g. 1024x1024)."
        )
    w, h = int(parts[0]), int(parts[1])
    if w < 64 or h < 64 or w > 8192 or h > 8192:
        raise ValueError(f"Profile bucket dimensions out of range (64..8192): {w}x{h}.")
    return f"{w}x{h}"


class AutoGraphCompilerAdapter:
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

    def compile_engine(
        self,
        *,
        tenant_id: str,
        req: AutoGraphCompileCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        bucket = validate_profile_bucket(req.profile_bucket)
        engine_spec = {
            "tenant_id": tenant_id,
            "model_key": req.model_key,
            "precision_mode": req.precision_mode,
            "profile_bucket": bucket,
            "target_gpu": req.target_gpu,
            "enable_cuda_graphs": req.enable_cuda_graphs,
        }
        engine_cache_sha256 = sha256_hex(canonical_json(engine_spec))
        engine_signature_hmac = hmac_sha256_hex(
            self._signing_secret, f"{tenant_id}:{engine_cache_sha256}"
        )
        speedup = _SPEEDUP_BY_PRECISION[req.precision_mode]
        if req.enable_cuda_graphs:
            speedup = round(speedup + 0.15, 2)

        base_payload: dict[str, Any] = {
            "status": "compiled",
            "model_key": req.model_key,
            "precision_mode": req.precision_mode,
            "profile_bucket": bucket,
            "target_gpu": req.target_gpu,
            "enable_cuda_graphs": req.enable_cuda_graphs,
            "estimated_speedup_x": speedup,
            "engine_cache_sha256": engine_cache_sha256,
            "engine_signature_hmac": engine_signature_hmac,
            "kpi_target": "2.2x+ FPS on H100",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["compile_ack"] = self._pool_fn(engine_spec)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
