"""Domain adapter for R17-F47 Automated Brand-LoRA Training Studio."""

from __future__ import annotations

from typing import Any, Callable

from core.brand_lora_studio.automated_brand_lora_training_studio_schema import (
    BrandLoraCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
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
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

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
        weights_sha256 = sha256_hex(canonical_json(spec))
        acl_hmac = hmac_sha256_hex(
            self._signing_secret, f"{tenant_id}:{weights_sha256}"
        )

        base_payload: dict[str, Any] = {
            "status": "scheduled",
            "brand_key": req.brand_key,
            "base_model": req.base_model,
            "dataset_size": req.dataset_size,
            "auto_caption_vlm": req.auto_caption_vlm,
            "early_stop_metric": req.early_stop_metric,
            "max_steps": req.max_steps,
            "estimated_train_minutes": estimated_minutes,
            "org_private_weights_sha256": weights_sha256,
            "rebac_acl_hmac": acl_hmac,
            "kpi_target": "<15m Flux LoRA",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["trainer_ack"] = self._pool_fn(spec)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
