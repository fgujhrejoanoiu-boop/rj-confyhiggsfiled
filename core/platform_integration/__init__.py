"""R17-F40 Final Platform Integration package."""

from core.platform_integration.final_platform_integration_adapter import (
    CONTRACT_REF_F40,
    SLA_FALLBACK_LATENCY_MS,
    PlatformIntegrationAdapter,
    validate_platform_pipeline_dag,
)
from core.platform_integration.final_platform_integration_schema import (
    PlatformBindingCreateRequest,
    PlatformBindingUpdateRequest,
)
from core.platform_integration.final_platform_integration_service import (
    EVENT_TYPE_F40,
    PlatformIntegrationService,
)

__all__ = [
    "CONTRACT_REF_F40",
    "EVENT_TYPE_F40",
    "SLA_FALLBACK_LATENCY_MS",
    "PlatformBindingCreateRequest",
    "PlatformBindingUpdateRequest",
    "PlatformIntegrationAdapter",
    "PlatformIntegrationService",
    "validate_platform_pipeline_dag",
]
