"""Domain adapter for R17-F68 Dynamic Regional Model-License Router."""

from __future__ import annotations

from typing import Any, Callable

from core.regional_model_license_router.dynamic_regional_model_license_router_schema import (
    RegionalModelLicenseRouterCreateRequest,
)

GEO_EXCLUDED_MODELS: dict[str, frozenset[str]] = {
    "EU": frozenset({"hunyuan_video_1_5", "hunyuan3d_2x", "flux1_dev"}),
    "UK": frozenset({"hunyuan_video_1_5", "hunyuan3d_2x", "flux1_dev"}),
    "KR": frozenset({"hunyuan_video_1_5", "hunyuan3d_2x", "flux1_dev"}),
    "US": frozenset({"flux1_dev"}),
    "APAC": frozenset({"flux1_dev"}),
}

APPROVED_GEO_FALLBACK_MAP: dict[str, tuple[str, str]] = {
    "hunyuan_video_1_5": ("wan2_2", "Apache-2.0"),
    "hunyuan3d_2x": ("trellis_2", "MIT"),
    "flux1_dev": ("flux1_schnell", "Apache-2.0"),
}

_MODEL_LICENSES: dict[str, str] = {
    "flux1_schnell": "Apache-2.0",
    "flux2_klein_4b": "Apache-2.0",
    "qwen_image_v1": "Apache-2.0",
    "wan2_2": "Apache-2.0",
    "trellis_2": "MIT",
    "ace_step_1_5": "MIT",
}


class RegionalModelLicenseRouterAdapter:
    """Preview configured routing only; never attest a license or execute a route."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: RegionalModelLicenseRouterCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        requested = req.requested_model.strip().lower()
        excluded = GEO_EXCLUDED_MODELS[req.region_code]
        candidate = requested
        if requested in excluded:
            fallback = APPROVED_GEO_FALLBACK_MAP.get(requested)
            if not req.allow_approved_fallback or fallback is None:
                raise ValueError(
                    "No candidate under the requested region's local rules."
                )
            candidate = fallback[0]
        if candidate in excluded or candidate not in _MODEL_LICENSES:
            raise ValueError(
                "No candidate in the local model catalog for the requested region."
            )

        return (
            {
                "status": "review",
                "region_code": req.region_code,
                "requested_model": requested,
                "candidate_model": candidate,
                "fallback_proposed": candidate != requested,
                "execution_authorized": False,
                "license_verified": False,
            },
            False,
            None,
        )
