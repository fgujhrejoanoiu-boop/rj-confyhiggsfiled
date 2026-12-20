"""Domain adapter for R17-F54 Failed-Run Zero-Charge & Auto-Retry."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.zero_charge_retry.failed_run_zero_charge_auto_retry_schema import (
    ZeroChargeRetryCreateRequest,
)


class ZeroChargeRetryAdapter:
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

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: ZeroChargeRetryCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        defects = sorted({d.strip() for d in req.detected_defects if d.strip()})
        if req.user_override_accept or req.vlm_qa_score >= req.min_quality_threshold:
            status = "accepted"
            refund_credits = 0.0
            retry_scheduled = False
        else:
            refund_credits = round(req.billed_credits, 4)
            retry_scheduled = req.attempt_number < req.max_retries
            status = "refunded_retrying" if retry_scheduled else "refunded_exhausted"

        manifest = {
            "tenant_id": tenant_id,
            "run_id": req.run_id,
            "vlm_qa_score": req.vlm_qa_score,
            "min_quality_threshold": req.min_quality_threshold,
            "billed_credits": req.billed_credits,
            "refund_credits": refund_credits,
            "retry_scheduled": retry_scheduled,
            "attempt_number": req.attempt_number,
            "max_retries": req.max_retries,
            "user_override_accept": req.user_override_accept,
            "detected_defects": defects,
            "status": status,
        }
        canonical_manifest = canonical_json(manifest)
        refund_receipt_sha256 = sha256_hex(canonical_manifest)
        refund_ledger_hmac = hmac_sha256_hex(self._signing_secret, canonical_manifest)

        base_payload: dict[str, Any] = {
            "status": status,
            "run_id": req.run_id,
            "vlm_qa_score": req.vlm_qa_score,
            "min_quality_threshold": req.min_quality_threshold,
            "billed_credits": req.billed_credits,
            "refund_credits": refund_credits,
            "retry_scheduled": retry_scheduled,
            "attempt_number": req.attempt_number,
            "max_retries": req.max_retries,
            "user_override_accept": req.user_override_accept,
            "detected_defects": defects,
            "refund_receipt_sha256": refund_receipt_sha256,
            "refund_ledger_hmac": refund_ledger_hmac,
            "kpi_target": "<2% user-visible flops",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["retry_pool_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
