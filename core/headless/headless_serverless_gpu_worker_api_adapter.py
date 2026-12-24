"""R17-F02 Headless Serverless GPU Worker adapter with adaptive backpressure & deterministic fallback."""

from __future__ import annotations

from copy import deepcopy
import hashlib
import hmac
import re
from collections.abc import Iterator
from decimal import Decimal
from typing import Any, Callable

from core.headless.headless_serverless_gpu_worker_api_schema import (
    HeadlessWorkerCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


def iter_verified_windows(
    data: bytes, expected_sha256: str, *, chunk_bytes: int, window: int
) -> Iterator[tuple[memoryview, ...]]:
    """Verify an already available immutable buffer, then yield bounded shared views."""
    if type(data) is not bytes or len(data) > 512 * 1024 * 1024:
        raise ValueError("Expected a bounded immutable byte buffer.")
    if not (1 <= chunk_bytes <= 1024 * 1024 and 1 <= window <= 64):
        raise ValueError("Invalid chunk size or backpressure window.")
    if not re.fullmatch(r"[0-9a-f]{64}", expected_sha256) or not hmac.compare_digest(
        hashlib.sha256(data).hexdigest(), expected_sha256
    ):
        raise ValueError("Worker input checksum mismatch.")
    view = memoryview(data)
    for offset in range(0, len(view), chunk_bytes * window):
        yield tuple(
            view[i : min(i + chunk_bytes, len(view))]
            for i in range(
                offset, min(offset + chunk_bytes * window, len(view)), chunk_bytes
            )
        )


def effective_window(concurrency: int, watermark: float) -> int:
    return max(1, int(Decimal(concurrency) * Decimal(str(watermark))))


def cache_key(plan: dict[str, Any]) -> str:
    return sha256_hex(
        canonical_json(
            {
                key: plan[key]
                for key in (
                    "tenant_id",
                    "schema_version",
                    "lockfile_digest",
                    "gpu_class",
                    "inputs_sha256",
                )
            }
        )
    )


class HeadlessWorkerAdapter:
    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    @property
    def has_pool(self) -> bool:
        return self._pool_fn is not None

    def plan_local(
        self, *, tenant_id: str, req: HeadlessWorkerCreateRequest
    ) -> dict[str, Any]:
        plan = {
            "tenant_id": tenant_id,
            "schema_version": req.schema_version,
            "lockfile_digest": req.lockfile_digest,
            "gpu_class": req.gpu_class,
            "inputs_sha256": sha256_hex(canonical_json(req.inputs)),
            "max_concurrency": req.max_concurrency,
            "backpressure_watermark": req.backpressure_watermark,
            "effective_batch_window": effective_window(
                req.max_concurrency, req.backpressure_watermark
            ),
            "zero_copy_stream_ready": False,
            "execution_verified": False,
            "execution_mode": "deterministic_offline_worker_plan",
        }
        return {**plan, "cache_key_sha256": cache_key(plan)}

    def dispatch_worker_job(
        self, *, tenant_id: str, req: HeadlessWorkerCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self.plan_local(tenant_id=tenant_id, req=req)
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
