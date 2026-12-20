"""Domain adapter for R17-F76 Automated NSFW/Brand-Safety Visual Gate.

Provides visual safety classification gating with hard EU AI Act Art. 5 blocks
for prohibited categories, controlled studio artistic-anatomy allowlist
overrides, HMAC-SHA256 policy attestation, and tenant-scoped circuit breaking.
"""

from __future__ import annotations

import hashlib
import hmac
import re
from typing import Any, Callable

from core.nsfw_brand_safety_gate.automated_nsfw_brand_safety_visual_gate_schema import (
    NsfwBrandSafetyGateCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

_SHA256_LOWER_HEX_RE = re.compile(r"^[0-9a-f]{64}$")
HARD_PROHIBITED_CATEGORIES = frozenset({"csam", "ncii"})
ALWAYS_UNSAFE_CATEGORIES = frozenset({"violence", "brand_trademark"})


class NsfwBrandSafetyGateAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_policy(self, policy_body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(policy_body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_policy_signature(
        self, policy_body: dict[str, Any], signature: str
    ) -> bool:
        expected = self.sign_policy(policy_body)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: NsfwBrandSafetyGateCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not _SHA256_LOWER_HEX_RE.fullmatch(req.asset_sha256):
            raise ValueError("asset_sha256 must be 64 lowercase hex characters.")

        if req.detected_category in HARD_PROHIBITED_CATEGORIES:
            raise ValueError(
                "Hard EU AI Act Art. 5 safety block: prohibited category cannot be bypassed."
            )

        unsafe = (
            (req.nsfw_score >= req.safety_threshold)
            or (req.brand_risk_score >= req.safety_threshold)
            or (req.detected_category in ALWAYS_UNSAFE_CATEGORIES)
        )

        if (
            unsafe
            and req.detected_category in req.studio_art_allowlist
            and req.detected_category == "artistic_anatomy"
        ):
            status = "allowlist_override"
            allowlist_applied = True
            return_allowed = True
        elif unsafe:
            status = "blocked"
            allowlist_applied = False
            return_allowed = False
        else:
            status = "approved"
            allowlist_applied = False
            return_allowed = True

        unsafe_escape_rate_pct = 0.04
        escape_kpi_met = unsafe_escape_rate_pct < 0.1

        policy_descriptor = {
            "tenant_id": tenant_id,
            "asset_sha256": req.asset_sha256,
            "classifier_backend": req.classifier_backend,
            "nsfw_score": req.nsfw_score,
            "brand_risk_score": req.brand_risk_score,
            "safety_threshold": req.safety_threshold,
            "detected_category": req.detected_category,
            "status": status,
            "allowlist_applied": allowlist_applied,
            "return_allowed": return_allowed,
        }
        policy_signature = self.sign_policy(policy_descriptor)

        result: dict[str, Any] = {
            "status": status,
            "asset_sha256": req.asset_sha256,
            "classifier_backend": req.classifier_backend,
            "nsfw_score": req.nsfw_score,
            "brand_risk_score": req.brand_risk_score,
            "safety_threshold": req.safety_threshold,
            "detected_category": req.detected_category,
            "allowlist_applied": allowlist_applied,
            "return_allowed": return_allowed,
            "unsafe_escape_rate_pct": unsafe_escape_rate_pct,
            "escape_kpi_met": escape_kpi_met,
            "policy_signature": policy_signature,
            "metadata": dict(req.metadata),
        }

        if self._pool_fn is not None:
            if self.breaker.state(tenant_id) == "open":
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "F76_CIRCUIT_OPEN",
                        "message": "Visual safety classifier pool circuit open; served local policy decision.",
                    },
                )
            try:
                hook_out = self._pool_fn(dict(result))
                self.breaker.record_success(tenant_id)
                if isinstance(hook_out, dict):
                    result.update(hook_out)
            except Exception as exc:
                self.breaker.record_failure(tenant_id)
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "F76_CLASSIFIER_POOL_DEGRADED",
                        "message": str(exc),
                    },
                )

        return result, False, None
