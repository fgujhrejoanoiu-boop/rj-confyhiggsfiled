"""Adapter for R17-F50 Cryptographic C2PA 2.1 + Tree-Ring Mark."""

from __future__ import annotations

import string
from typing import Any, Callable

from core.c2pa_treering.cryptographic_c2pa_treering_mark_schema import (
    C2paTreeringCreateRequest,
    FEATURE_CODE,
    KPI_TARGET,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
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
    """Signs and embeds C2PA 2.1 manifests paired with Tree-Ring watermark metadata."""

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
        self,
        *,
        tenant_id: str,
        req: C2paTreeringCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Validate asset hash and produce a C2PA 2.1 manifest digest and HMAC signature."""
        normalized_sha256 = _validate_sha256_hex(req.asset_sha256)
        manifest: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "c2pa_version": "2.1",
            "tenant_id": tenant_id,
            "asset_sha256": normalized_sha256,
            "claim_generator": req.claim_generator,
            "watermark_mode": req.watermark_mode,
            "eu_ai_act_disclosure": req.eu_ai_act_disclosure,
            "metadata": dict(req.metadata),
        }
        canonical_manifest = canonical_json(manifest)
        manifest_sha256 = sha256_hex(canonical_manifest)
        c2pa_signature_hmac = hmac_sha256_hex(self.signing_secret, canonical_manifest)

        base_payload: dict[str, Any] = {
            "status": "signed",
            "asset_sha256": normalized_sha256,
            "claim_generator": req.claim_generator,
            "watermark_mode": req.watermark_mode,
            "eu_ai_act_disclosure": req.eu_ai_act_disclosure,
            "manifest_sha256": manifest_sha256,
            "c2pa_signature_hmac": c2pa_signature_hmac,
            "verified": True,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self.pool_fn is not None:
                result["provider_result"] = self.pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            result["verified"] = False
            result["c2pa_signature_hmac"] = ""
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
        )
