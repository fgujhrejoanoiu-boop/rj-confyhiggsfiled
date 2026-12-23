"""Domain adapter for R17-F73 Automated Upscale, Denoise & Print 300DPI."""

from __future__ import annotations

import hashlib
import hmac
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

        def axis_intervals(length: int) -> list[list[int]]:
            # Start a new tile only when the previous tile cannot cover the edge.
            count = (
                1
                + max(0, length - req.tile_size_px + effective_stride - 1)
                // effective_stride
            )
            return [
                [
                    index * effective_stride,
                    min(length, index * effective_stride + req.tile_size_px),
                ]
                for index in range(count)
            ]

        x_intervals = axis_intervals(target_width_px)
        y_intervals = axis_intervals(target_height_px)
        tile_cols = len(x_intervals)
        tile_rows = len(y_intervals)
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
            "tile_x_intervals": x_intervals,
            "tile_y_intervals": y_intervals,
            "tile_seam_delta": None,
            "latent_overlap_blending_enabled": False,
            "halo_mitigation_requested": "cosine_feathered_latent_overlap",
            "halo_mitigation": None,
            "denoise_strength": req.denoise_strength,
            "target_dpi": req.target_dpi,
            "print_width_inches": print_width_inches,
            "print_height_inches": print_height_inches,
            "cmyk_icc_profile": req.cmyk_icc_profile,
            "status": "print_plan",
            "rendered": False,
            "icc_conversion_verified": False,
            "print_proof_signature": None,
            "metadata": dict(req.metadata),
        }
        # A signed plan is not a signed proof of rendered pixels.
        return base_result, False, None
