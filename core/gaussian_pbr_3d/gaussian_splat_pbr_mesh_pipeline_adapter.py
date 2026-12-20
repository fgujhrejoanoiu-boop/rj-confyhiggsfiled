"""Domain adapter for R17-F48 3D Gaussian-Splat & PBR Mesh Pipeline."""

from __future__ import annotations

from typing import Any, Callable

from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_schema import (
    GaussianPbrCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

KPI_TARGET_F48 = "<45s textured glTF"

_BACKBONE_BASE_SEC: dict[str, float] = {
    "hunyuan3d": 28.0,
    "trellis": 24.0,
    "open3d": 14.0,
}

_FORMAT_MULT: dict[str, float] = {
    "gltf": 1.0,
    "usdz": 1.15,
    "ply_3dgs": 0.9,
}


def estimate_generation_seconds(
    backbone: str, output_format: str, quad_remesh: bool, target_polycount: int
) -> float:
    """Compute deterministic generation latency estimate in seconds."""
    base = _BACKBONE_BASE_SEC.get(backbone, 28.0)
    fmt_mult = _FORMAT_MULT.get(output_format, 1.0)
    poly_factor = 0.8 + (target_polycount / 500000.0) * 0.6
    remesh_bonus = 4.5 if quad_remesh else 0.0
    return round(base * fmt_mult * poly_factor + remesh_bonus, 2)


class GaussianPbr3dAdapter:
    """3D Gaussian-Splat & PBR mesh evaluator with SHA-256 provenance and HMAC signing."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def evaluate(
        self, *, tenant_id: str, req: GaussianPbrCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Compute canonical provenance digest, HMAC signature, and run via circuit breaker."""
        asset_name = req.asset_name.strip()
        estimated_gen_sec = estimate_generation_seconds(
            req.backbone,
            req.output_format,
            req.quad_remesh,
            req.target_polycount,
        )

        provenance_doc = {
            "tenant_id": tenant_id,
            "asset_name": asset_name,
            "backbone": req.backbone,
            "output_format": req.output_format,
            "quad_remesh": req.quad_remesh,
            "target_polycount": req.target_polycount,
            "estimated_gen_sec": estimated_gen_sec,
            "metadata": req.metadata,
        }
        provenance_canonical = canonical_json(provenance_doc)
        provenance_sha256 = sha256_hex(provenance_canonical)
        provenance_hmac = hmac_sha256_hex(self.signing_secret, provenance_canonical)

        base_payload: dict[str, Any] = {
            "status": "ready",
            "asset_name": asset_name,
            "backbone": req.backbone,
            "output_format": req.output_format,
            "quad_remesh": req.quad_remesh,
            "target_polycount": req.target_polycount,
            "estimated_gen_sec": estimated_gen_sec,
            "provenance_sha256": provenance_sha256,
            "provenance_hmac": provenance_hmac,
            "kpi_target": KPI_TARGET_F48,
            "metadata": req.metadata,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self.pool_fn is not None:
                result["pipeline_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "asset_name": asset_name,
                        "backbone": req.backbone,
                        "output_format": req.output_format,
                        "provenance_hmac": provenance_hmac,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
