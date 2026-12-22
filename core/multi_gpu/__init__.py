"""R17-F04 Multi-GPU Pipeline Parallelism package."""

from __future__ import annotations

from core.multi_gpu.multi_gpu_pipeline_parallelism_adapter import (
    MultiGPUPipelineAdapter,
)
from core.multi_gpu.multi_gpu_pipeline_parallelism_schema import (
    MultiGPUPipelineCreateRequest,
    MultiGPUPipelineUpdateRequest,
    PipelineStageSpec,
)
from core.multi_gpu.multi_gpu_pipeline_parallelism_service import (
    CLOUDEVENT_TYPE,
    FEATURE_CODE,
    MultiGPUPipelineService,
)

__all__ = [
    "CLOUDEVENT_TYPE",
    "FEATURE_CODE",
    "MultiGPUPipelineAdapter",
    "MultiGPUPipelineCreateRequest",
    "MultiGPUPipelineService",
    "MultiGPUPipelineUpdateRequest",
    "PipelineStageSpec",
]
