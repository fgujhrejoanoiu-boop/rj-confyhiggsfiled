"""Domain adapter for R17-F47 Automated Brand-LoRA Training Studio."""

from __future__ import annotations

from typing import Any, Callable

from core.brand_lora_studio.automated_brand_lora_training_studio_schema import (
    BrandLoraCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


class BrandLoraStudioAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy runtime arguments but do not dispatch a preview."""

    def plan_training_run(
        self,
        *,
        tenant_id: str,
        req: BrandLoraCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        estimated_minutes = round(max(4.0, (req.max_steps / 1200.0) * 11.5), 1)
        spec = {
            "tenant_id": tenant_id,
            "brand_key": req.brand_key,
            "base_model": req.base_model,
            "dataset_size": req.dataset_size,
            "auto_caption_vlm": req.auto_caption_vlm,
            "early_stop_metric": req.early_stop_metric,
            "max_steps": req.max_steps,
        }
        spec_digest = sha256_hex(canonical_json(spec))

        base_payload: dict[str, Any] = {
            "status": "preview",
            "evidence_scope": "local_preview",
            "training_started": False,
            "weights_generated": False,
            "brand_key": req.brand_key,
            "base_model": req.base_model,
            "dataset_size": req.dataset_size,
            "auto_caption_vlm": req.auto_caption_vlm,
            "early_stop_metric": req.early_stop_metric,
            "max_steps": req.max_steps,
            "estimated_train_minutes": estimated_minutes,
            "duration_basis": "step_count_heuristic",
            "training_spec_digest": spec_digest,
            "kpi_target": "<15m Flux LoRA",
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
