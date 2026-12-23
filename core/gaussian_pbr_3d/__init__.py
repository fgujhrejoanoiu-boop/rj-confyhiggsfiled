"""R17-F48 3D Gaussian-Splat & PBR Mesh Pipeline package."""

from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_adapter import (
    KPI_TARGET_F48,
    GaussianPbr3dAdapter,
    estimate_generation_seconds,
)
from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_schema import (
    GaussianPbrCreateRequest,
    GaussianPbrUpdateRequest,
)
from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_service import (
    EVENT_TYPE_F48,
    SOURCE_F48,
    GaussianPbr3dService,
)

__all__ = [
    "EVENT_TYPE_F48",
    "KPI_TARGET_F48",
    "SOURCE_F48",
    "GaussianPbr3dAdapter",
    "GaussianPbr3dService",
    "GaussianPbrCreateRequest",
    "GaussianPbrUpdateRequest",
    "estimate_generation_seconds",
]
