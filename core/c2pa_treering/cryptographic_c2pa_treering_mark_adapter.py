"""Adapter for R17-F50 Cryptographic C2PA 2.1 + Tree-Ring Mark."""

from __future__ import annotations

import string
from typing import Any, Callable

from core.c2pa_treering.cryptographic_c2pa_treering_mark_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    C2paTreeringCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_HEX_CHARS = frozenset(string.hexdigits)


def _validate_sha256_hex(asset_sha256: str) -> str:
    if (
        not isinstance(asset_sha256, str)
        or len(asset_sha256) != 64
        or not all(ch in _HEX_CHARS for ch in asset_sha256)
    ):
        raise ValueError("asset_sha256 must be a valid 64-character hexadecimal string")
    return asset_sha256.lower()


class C2paTreeringAdapter:
    """Prepare local provenance metadata without signing, embedding, or verifying an asset."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy arguments without issuing signatures or contacting providers."""

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: C2paTreeringCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Normalize a submitted asset digest and record requested provenance settings."""
        normalized_sha256 = _validate_sha256_hex(req.asset_sha256)
        draft: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "requested_c2pa_version": "2.1",
            "tenant_id": tenant_id,
            "asset_sha256": normalized_sha256,
            "claim_generator": req.claim_generator,
            "watermark_mode": req.watermark_mode,
            "eu_ai_act_disclosure": req.eu_ai_act_disclosure,
            "metadata": dict(req.metadata),
        }
        canonical_draft = canonical_json(draft)
        draft_metadata_digest = sha256_hex(canonical_draft)

        base_payload: dict[str, Any] = {
            "status": "draft",
            "evidence_scope": "local_metadata_draft",
            "asset_digest_checked_against_bytes": False,
            "manifest_embedded": False,
            "watermark_applied": False,
            "asset_sha256": normalized_sha256,
            "claim_generator": req.claim_generator,
            "watermark_mode": req.watermark_mode,
            "eu_ai_act_disclosure": req.eu_ai_act_disclosure,
            "draft_metadata_digest": draft_metadata_digest,
            "verified": False,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
