"""Domain adapter for R17-F68 Dynamic Regional Model-License Router."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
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
        self, *, tenant_id: str, req: RegionalModelLicenseRouterCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        requested = req.requested_model.strip().lower()
        excluded = GEO_EXCLUDED_MODELS.get(req.region_code, frozenset())
        fallback_applied = False
        if requested in excluded:
            if (
                not req.allow_approved_fallback
                or requested not in APPROVED_GEO_FALLBACK_MAP
            ):
                raise ValueError(
                    f"Model '{req.requested_model}' is excluded in region '{req.region_code}' "
                    "and approved fallback is disabled or unavailable."
                )
            routed_model, license_spdx = APPROVED_GEO_FALLBACK_MAP[requested]
            fallback_applied = True
        else:
            routed_model = requested
            license_spdx = _MODEL_LICENSES.get(routed_model, "Apache-2.0")

        route_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "region_code": req.region_code,
                    "requested_model": requested,
                    "routed_model": routed_model,
                    "fallback_applied": fallback_applied,
                }
            )
        )
        route_attestation_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "region_code": req.region_code,
                    "route_sha256": route_sha256,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "region_code": req.region_code,
            "requested_model": requested,
            "routed_model": routed_model,
            "license_spdx": license_spdx,
            "fallback_applied": fallback_applied,
            "geo_rule_compliant": True,
            "route_sha256": route_sha256,
            "route_attestation_hmac": route_attestation_hmac,
            "status": "routed",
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
            degraded_payload["fallback_mode"] = "static_geo_policy_table"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
