"""R17-F02 Headless Serverless GPU Worker adapter with adaptive backpressure & deterministic fallback."""

from __future__ import annotations

from copy import deepcopy
from typing import Any, Callable

from core.headless.headless_serverless_gpu_worker_api_schema import (
    HeadlessWorkerCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


class HeadlessWorkerAdapter:
    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _plan_offline(self, req: HeadlessWorkerCreateRequest) -> dict[str, Any]:
        input_digest = sha256_hex(
            canonical_json(
                {
                    "schema_version": req.schema_version,
                    "lockfile_digest": req.lockfile_digest,
                    "gpu_class": req.gpu_class,
                    "inputs": req.inputs,
                }
            )
        )
        effective_batch = max(1, int(req.max_concurrency * req.backpressure_watermark))
        return {
            "schema_version": req.schema_version,
            "lockfile_digest": req.lockfile_digest,
            "gpu_class": req.gpu_class,
            "max_concurrency": req.max_concurrency,
            "backpressure_watermark": req.backpressure_watermark,
            "effective_batch_window": effective_batch,
            "cache_key_sha256": input_digest,
            "zero_copy_stream_ready": True,
            "execution_mode": "deterministic_offline_worker_plan",
        }

    def dispatch_worker_job(
        self, *, tenant_id: str, req: HeadlessWorkerCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self._plan_offline(req)
        pool_fn = self._pool_fn
        if pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            extra = pool_fn(deepcopy(baseline))
            if not isinstance(extra, dict) or any(
                key in extra and extra[key] != value
                for key, value in baseline.items()
                if key != "execution_mode"
            ):
                raise RuntimeError("GPU pool returned an inconsistent dispatch plan.")
            merged = {**extra, **baseline}
            merged["execution_mode"] = "serverless_gpu_pool"
            return merged

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
        )
