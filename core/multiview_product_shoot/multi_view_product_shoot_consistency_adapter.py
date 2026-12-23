"""Domain adapter for R17-F55 Multi-View Product-Shoot Consistency."""

from __future__ import annotations

from collections.abc import Callable
import hmac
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
        # No unmanaged provider dispatch from a proposal.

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
            "evidence_scope": "local_plan",
            "production_verified": False,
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

        return base_payload, False, None

    def verify_plan(self, payload: dict[str, Any], tenant_id: str) -> bool:
        try:
            if payload.get("evidence_scope") != "local_plan":
                return False
            lock = {
                key: payload[key]
                for key in (
                    "sku_id",
                    "brand_vault_id",
                    "camera_views",
                    "inpaint_mask_lock",
                )
            }
            lock["tenant_id"] = tenant_id
            if sha256_hex(canonical_json(lock)) != payload["sku_lock_sha256"]:
                return False
            manifest = {
                **lock,
                **{
                    key: payload[key]
                    for key in ("ic_light_preset", "logo_ocr_target", "sku_lock_sha256")
                },
            }
            signature = payload["shoot_signature_hmac"]
            return (
                isinstance(signature, str)
                and signature.isascii()
                and hmac.compare_digest(
                    signature,
                    hmac_sha256_hex(self._signing_secret, canonical_json(manifest)),
                )
            )
        except (KeyError, TypeError, ValueError):
            return False
