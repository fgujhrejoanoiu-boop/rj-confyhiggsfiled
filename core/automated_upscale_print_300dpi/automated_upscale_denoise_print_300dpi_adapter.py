"""Domain adapter for R17-F73 Automated Upscale, Denoise & Print 300DPI."""

from __future__ import annotations

import hashlib
import hmac
import math
from typing import Any, Callable

from core.automated_upscale_print_300dpi.automated_upscale_denoise_print_300dpi_schema import (
    AutomatedUpscalePrintCreateRequest,
)
from core.r17_platform.resilience import TenantCircuitBreaker, canonical_json


def _build_signing_payload(data: dict[str, Any]) -> dict[str, Any]:
    return {
        "tenant_id": data["tenant_id"],
        "asset_id": data["asset_id"],
        "upscaler_engine": data["upscaler_engine"],
        "source_width_px": data["source_width_px"],
        "source_height_px": data["source_height_px"],
        "scale_factor": data["scale_factor"],
        "target_width_px": data["target_width_px"],
        "target_height_px": data["target_height_px"],
        "tile_size_px": data["tile_size_px"],
        "latent_overlap_px": data["latent_overlap_px"],
        "total_tiles": data["total_tiles"],
        "denoise_strength": data["denoise_strength"],
        "target_dpi": data["target_dpi"],
        "print_width_inches": data["print_width_inches"],
        "print_height_inches": data["print_height_inches"],
        "cmyk_icc_profile": data["cmyk_icc_profile"],
    }


class AutomatedUpscalePrintAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def _sign_proof(self, payload: dict[str, Any]) -> str:
        raw = canonical_json(_build_signing_payload(payload)).encode("utf-8")
        return hmac.new(self._signing_secret, raw, hashlib.sha256).hexdigest()

    def verify_proof_signature(self, payload: dict[str, Any], signature: str) -> bool:
        expected = self._sign_proof(payload)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: AutomatedUpscalePrintCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        max_overlap = req.tile_size_px // 2
        if req.latent_overlap_px >= max_overlap:
            raise ValueError(
                f"latent_overlap_px ({req.latent_overlap_px}) must be strictly less than "
                f"tile_size_px // 2 ({max_overlap})."
            )

        target_width_px = req.source_width_px * req.scale_factor
        target_height_px = req.source_height_px * req.scale_factor
        print_width_inches = round(target_width_px / req.target_dpi, 2)
        print_height_inches = round(target_height_px / req.target_dpi, 2)

        effective_stride = req.tile_size_px - req.latent_overlap_px
        tile_cols = math.ceil(target_width_px / effective_stride)
        tile_rows = math.ceil(target_height_px / effective_stride)
        total_tiles = tile_cols * tile_rows

        base_result: dict[str, Any] = {
            "tenant_id": tenant_id,
            "asset_id": req.asset_id,
            "upscaler_engine": req.upscaler_engine,
            "source_width_px": req.source_width_px,
            "source_height_px": req.source_height_px,
            "scale_factor": req.scale_factor,
            "target_width_px": target_width_px,
            "target_height_px": target_height_px,
            "tile_size_px": req.tile_size_px,
            "latent_overlap_px": req.latent_overlap_px,
            "effective_stride_px": effective_stride,
            "tile_cols": tile_cols,
            "tile_rows": tile_rows,
            "total_tiles": total_tiles,
            "tile_seam_delta": 0.0,
            "latent_overlap_blending_enabled": True,
            "halo_mitigation": "cosine_feathered_latent_overlap",
            "denoise_strength": req.denoise_strength,
            "target_dpi": req.target_dpi,
            "print_width_inches": print_width_inches,
            "print_height_inches": print_height_inches,
            "cmyk_icc_profile": req.cmyk_icc_profile,
            "status": "upscaled_print_ready",
            "metadata": dict(req.metadata),
        }
        base_result["print_proof_signature"] = self._sign_proof(base_result)

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "deterministic_tiled_cpu_fallback"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
