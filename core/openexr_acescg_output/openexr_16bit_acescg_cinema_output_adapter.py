"""Domain adapter for R17-F62 OpenEXR 16-Bit ACEScg Cinema Output."""

from __future__ import annotations

from typing import Any, Callable

from core.openexr_acescg_output.openexr_16bit_acescg_cinema_output_schema import (
    OpenexrAcescgOutputCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_COMPRESSION_RATIO: dict[str, float] = {
    "DWAA": 0.28,
    "PIZ": 0.55,
    "ZIP": 0.48,
}


class OpenexrAcescgOutputAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self, *, tenant_id: str, req: OpenexrAcescgOutputCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        raw_bytes_per_frame = req.width * req.height * len(req.channels) * 2
        compression_ratio = _COMPRESSION_RATIO[req.compression]
        estimated_compressed_mb = round(
            (raw_bytes_per_frame * compression_ratio * req.frame_count)
            / (1024.0 * 1024.0),
            3,
        )
        color_banding_delta = 0.0

        exr_header_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "shot_id": req.shot_id,
                    "width": req.width,
                    "height": req.height,
                    "bit_depth": req.bit_depth,
                    "color_space": req.color_space,
                    "compression": req.compression,
                    "channels": list(req.channels),
                }
            )
        )
        cinema_attestation_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "shot_id": req.shot_id,
                    "exr_header_sha256": exr_header_sha256,
                    "frame_count": req.frame_count,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "shot_id": req.shot_id,
            "width": req.width,
            "height": req.height,
            "bit_depth": req.bit_depth,
            "color_space": req.color_space,
            "compression": req.compression,
            "compression_ratio": compression_ratio,
            "frame_count": req.frame_count,
            "channels": list(req.channels),
            "raw_bytes_per_frame": raw_bytes_per_frame,
            "estimated_compressed_mb": estimated_compressed_mb,
            "color_banding_delta": color_banding_delta,
            "exr_header_sha256": exr_header_sha256,
            "cinema_attestation_hmac": cinema_attestation_hmac,
            "status": "encoded",
            "metadata": dict(req.metadata),
        }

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
            degraded_payload["fallback_mode"] = "cpu_zip_exr_encode"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
