"""Domain adapter for R17-F33 Full i18n, RTL & Regional Compliance Pack."""

from __future__ import annotations

import gzip
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.ux_i18n.full_i18n_rtl_regional_compliance_pack_schema import (
    I18nBundleCreateRequest,
)

SLA_MAX_GZIP_BYTES = 15360
CONTRACT_REF_F33 = "Core-Unique:internal.core.v1"
RTL_LANGUAGE_CODES = frozenset({"ar", "he", "fa", "ur"})


class I18nComplianceAdapter:
    """Generate local catalog measurements without publishing or certifying compliance."""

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

    def build_bundle(
        self, *, tenant_id: str, req: I18nBundleCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        subtags = req.locale_code.lower().split("-")
        script = (
            subtags[1]
            if len(subtags) > 1 and len(subtags[1]) == 4 and subtags[1].isalpha()
            else None
        )
        rtl = (
            script in {"arab", "hebr", "syrc", "thaa", "nkoo", "adlm"}
            if script
            else subtags[0] in RTL_LANGUAGE_CODES
        )
        direction = "rtl" if rtl else "ltr"
        canonical_catalog = canonical_json(req.icu_messages)
        catalog_digest = sha256_hex(canonical_catalog)
        measured_bytes = len(gzip.compress(canonical_catalog.encode("utf-8"), mtime=0))

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F33,
            "owner": "R17",
            "locale_code": req.locale_code,
            "direction": direction,
            "region_profile": req.region_profile,
            "compliance_verified": False,
            "icu_messages": req.icu_messages,
            "message_count": len(req.icu_messages),
            "catalog_digest": catalog_digest,
            "gzip_bytes": measured_bytes,
            "within_local_catalog_budget": measured_bytes < SLA_MAX_GZIP_BYTES,
            "status": "draft",
        }

        base_payload["delivery_mode"] = "local_catalog_preview"
        base_payload["publication_verified"] = False
        return base_payload, False, None
