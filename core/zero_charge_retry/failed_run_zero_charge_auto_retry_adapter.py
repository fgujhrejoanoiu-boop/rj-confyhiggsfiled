"""Domain adapter for R17-F54 Failed-Run Zero-Charge & Auto-Retry."""

from __future__ import annotations

from decimal import Decimal
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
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
        """Accept legacy runtime arguments without dispatching side effects."""

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: ZeroChargeRetryCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        defects = sorted({d.strip() for d in req.detected_defects if d.strip()})
        accepted = (
            req.user_override_accept or req.vlm_qa_score >= req.min_quality_threshold
        )
        prior_retries = req.attempt_number - 1
        retry_eligible = not accepted and prior_retries < req.max_retries
        proposed_refund = Decimal("0") if accepted else req.billed_credits

        base_payload: dict[str, Any] = {
            "status": "preview",
            "evidence_scope": "local_preview",
            "quality_accepted_by_policy": accepted,
            "refund_applied": False,
            "retry_eligible": retry_eligible,
            "run_id": req.run_id,
            "vlm_qa_score": req.vlm_qa_score,
            "min_quality_threshold": req.min_quality_threshold,
            "reported_billed_credits": format(req.billed_credits, ".4f"),
            "proposed_refund_credits": format(proposed_refund, ".4f"),
            "retry_scheduled": False,
            "attempt_number": req.attempt_number,
            "max_retries": req.max_retries,
            "user_override_accept": req.user_override_accept,
            "detected_defects": defects,
            "kpi_target": "<2% user-visible flops",
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
