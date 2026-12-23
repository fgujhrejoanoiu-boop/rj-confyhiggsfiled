"""Shared Layer 1 & Layer 2 production primitives for R17 features."""

from core.r17_platform.db import (
    ConflictError,
    NotFoundError,
    R17Batch1Database,
    R17FeatureRepository,
    StoredRecord,
)
from core.r17_platform.resilience import (
    CONNECT_TIMEOUT_MS,
    MEDIA_PDF_TIMEOUT_MS,
    SYNC_TIMEOUT_MS,
    CloudEventEnvelope,
    ObservabilityRingBuffer,
    OWN12ErrorEnvelope,
    RateLimitError,
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    compute_chained_checksum,
    hmac_sha256_hex,
    kahn_topological_sort,
    sha256_hex,
    validate_safe_external_url,
)

__all__ = [
    "CONNECT_TIMEOUT_MS",
    "MEDIA_PDF_TIMEOUT_MS",
    "SYNC_TIMEOUT_MS",
    "CloudEventEnvelope",
    "ConflictError",
    "NotFoundError",
    "OWN12ErrorEnvelope",
    "ObservabilityRingBuffer",
    "R17Batch1Database",
    "R17FeatureRepository",
    "RateLimitError",
    "StoredRecord",
    "TenantCircuitBreaker",
    "TenantTokenBucketLimiter",
    "canonical_json",
    "compute_chained_checksum",
    "hmac_sha256_hex",
    "kahn_topological_sort",
    "sha256_hex",
    "validate_safe_external_url",
]
