"""Domain adapter for R17-F55 Multi-View Product-Shoot Consistency."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.multiview_product_shoot.multi_view_product_shoot_consistency_schema import (
    MultiviewProductShootCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)


class MultiviewProductShootAdapter:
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
        req: MultiviewProductShootCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        views = sorted({v.strip().lower() for v in req.camera_views if v and v.strip()})
        if len(views) < 2:
            raise ValueError(
                "camera_views must contain at least 2 unique non-empty views."
            )

        warnings: list[str] = []
        if not req.inpaint_mask_lock:
            warnings.append("inpaint_mask_lock_disabled")

        lock_material = {
            "tenant_id": tenant_id,
            "sku_id": req.sku_id,
            "brand_vault_id": req.brand_vault_id,
            "camera_views": views,
            "inpaint_mask_lock": req.inpaint_mask_lock,
        }
        sku_lock_sha256 = sha256_hex(canonical_json(lock_material))

        manifest = {
            "tenant_id": tenant_id,
            "sku_id": req.sku_id,
            "brand_vault_id": req.brand_vault_id,
            "camera_views": views,
            "ic_light_preset": req.ic_light_preset,
            "inpaint_mask_lock": req.inpaint_mask_lock,
            "logo_ocr_target": req.logo_ocr_target,
            "sku_lock_sha256": sku_lock_sha256,
        }
        shoot_signature_hmac = hmac_sha256_hex(
            self._signing_secret, canonical_json(manifest)
        )

        base_payload: dict[str, Any] = {
            "status": "planned",
            "sku_id": req.sku_id,
            "brand_vault_id": req.brand_vault_id,
            "camera_views": views,
            "ic_light_preset": req.ic_light_preset,
            "inpaint_mask_lock": req.inpaint_mask_lock,
            "logo_ocr_target": req.logo_ocr_target,
            "sku_lock_sha256": sku_lock_sha256,
            "shoot_signature_hmac": shoot_signature_hmac,
            "warnings": warnings,
            "kpi_target": ">98% logo OCR match",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["render_pool_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
