"""R17-F21 Edge Caching, Streaming & Latency Optimization package."""

from core.edge_perf.edge_caching_streaming_latency_optimization_adapter import (
    EdgePerfOptimizationAdapter,
    compute_latency_reduction_pct,
)
from core.edge_perf.edge_caching_streaming_latency_optimization_schema import (
    EdgePerfCreateRequest,
    EdgePerfUpdateRequest,
)
from core.edge_perf.edge_caching_streaming_latency_optimization_service import (
    EVENT_TYPE_F21,
    EdgePerfOptimizationService,
)

__all__ = [
    "EVENT_TYPE_F21",
    "EdgePerfCreateRequest",
    "EdgePerfOptimizationAdapter",
    "EdgePerfOptimizationService",
    "EdgePerfUpdateRequest",
    "compute_latency_reduction_pct",
]
