"""Domain adapter for R17-F48 3D Gaussian-Splat & PBR Mesh Pipeline."""

from __future__ import annotations

from typing import Any, Callable

from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_schema import (
    GaussianPbrCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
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
    """Prepare a local 3D asset plan without generating or signing artifacts."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without dispatching a preview."""

    def evaluate(
        self, *, tenant_id: str, req: GaussianPbrCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Describe the request and estimate latency without dispatching a worker."""
        asset_name = req.asset_name.strip()
        estimated_gen_sec = estimate_generation_seconds(
            req.backbone,
            req.output_format,
            req.quad_remesh,
            req.target_polycount,
        )

        plan_document = {
            "tenant_id": tenant_id,
            "asset_name": asset_name,
            "backbone": req.backbone,
            "output_format": req.output_format,
            "quad_remesh": req.quad_remesh,
            "target_polycount": req.target_polycount,
            "estimated_gen_sec": estimated_gen_sec,
            "metadata": req.metadata,
        }
        canonical_plan = canonical_json(plan_document)
        plan_digest = sha256_hex(canonical_plan)

        base_payload: dict[str, Any] = {
            "status": "preview",
            "evidence_scope": "local_preview",
            "artifacts_generated": False,
            "asset_name": asset_name,
            "backbone": req.backbone,
            "output_format": req.output_format,
            "quad_remesh": req.quad_remesh,
            "target_polycount": req.target_polycount,
            "estimated_gen_sec": estimated_gen_sec,
            "plan_digest": plan_digest,
            "estimate_basis": "configuration_heuristic",
            "kpi_target": KPI_TARGET_F48,
            "metadata": req.metadata,
        }

        return base_payload, False, None
