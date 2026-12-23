"""Domain adapter for R17-F62 OpenEXR 16-Bit ACEScg Cinema Output."""

from __future__ import annotations

from typing import Any, Callable

from core.openexr_acescg_output.openexr_16bit_acescg_cinema_output_schema import (
    OpenexrAcescgOutputCreateRequest,
)


class OpenexrAcescgOutputAdapter:
    """Calculate uncompressed half-float pixel bytes, not encoded file size."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: OpenexrAcescgOutputCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        frame_bytes = req.width * req.height * len(req.channels) * 2
        return (
            {
                "status": "planned",
                "shot_id": req.shot_id,
                "width": req.width,
                "height": req.height,
                "bit_depth": req.bit_depth,
                "color_space": req.color_space,
                "compression": req.compression,
                "frame_count": req.frame_count,
                "channels": req.channels,
                "raw_bytes_per_frame": frame_bytes,
                "raw_bytes_total": frame_bytes * req.frame_count,
            },
            False,
            None,
        )
