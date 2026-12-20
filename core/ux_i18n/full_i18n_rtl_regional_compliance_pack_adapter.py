"""Domain adapter for R17-F33 Full i18n, RTL & Regional Compliance Pack."""

from __future__ import annotations

import hashlib
import hmac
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
    """Locale direction detection, catalog digesting, signing, and compliance evaluation."""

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
        direction = (
            "rtl"
            if req.locale_code.split("-")[0].lower() in RTL_LANGUAGE_CODES
            else "ltr"
        )
        catalog_digest = sha256_hex(canonical_json(req.icu_messages))
        sla_met = req.gzip_bytes < SLA_MAX_GZIP_BYTES

        signature_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "locale_code": req.locale_code,
                "direction": direction,
                "region_profile": req.region_profile,
                "catalog_digest": catalog_digest,
                "gzip_bytes": req.gzip_bytes,
                "contract_ref": CONTRACT_REF_F33,
            }
        )
        bundle_signature = hmac.new(
            self.signing_secret,
            signature_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F33,
            "owner": "R17",
            "locale_code": req.locale_code,
            "direction": direction,
            "region_profile": req.region_profile,
            "icu_messages": req.icu_messages,
            "message_count": len(req.icu_messages),
            "catalog_digest": catalog_digest,
            "bundle_signature": bundle_signature,
            "gzip_bytes": req.gzip_bytes,
            "sla_met": sla_met,
            "status": "published",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["delivery_mode"] = "signed_i18n_compliance_bundle"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "locale_code": req.locale_code,
                        "direction": direction,
                        "region_profile": req.region_profile,
                        "catalog_digest": catalog_digest,
                        "bundle_signature": bundle_signature,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["delivery_mode"] = "local_catalog_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
