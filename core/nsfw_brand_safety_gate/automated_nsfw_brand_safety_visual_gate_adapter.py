"""Fail-closed intake of untrusted visual-safety reports, not a classifier."""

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
                "Hard safety block: prohibited category cannot be bypassed."
            )

        # Caller settings may tighten, but never relax, the provisional ceiling.
        threshold = min(req.safety_threshold, 0.25)
        unsafe = (
            req.nsfw_score >= threshold
            or req.brand_risk_score >= threshold
            or req.detected_category in ALWAYS_UNSAFE_CATEGORIES
        )
        status = "blocked" if unsafe else "review_required"
        allowlist_applied = False
        return_allowed = False

        policy_descriptor = {
            "tenant_id": tenant_id,
            "asset_sha256": req.asset_sha256,
            "classifier_backend": req.classifier_backend,
            "nsfw_score": req.nsfw_score,
            "brand_risk_score": req.brand_risk_score,
            "safety_threshold": threshold,
            "requested_threshold": req.safety_threshold,
            "detected_category": req.detected_category,
            "status": status,
            "allowlist_applied": allowlist_applied,
            "return_allowed": return_allowed,
            "classifier_verified": False,
            "signature_scope": "untrusted_intake_v1",
        }
        policy_signature = self.sign_policy(policy_descriptor)

        result: dict[str, Any] = {
            "status": status,
            "asset_sha256": req.asset_sha256,
            "classifier_backend": req.classifier_backend,
            "nsfw_score": req.nsfw_score,
            "brand_risk_score": req.brand_risk_score,
            "safety_threshold": threshold,
            "requested_threshold": req.safety_threshold,
            "detected_category": req.detected_category,
            "allowlist_applied": allowlist_applied,
            "return_allowed": return_allowed,
            "classifier_verified": False,
            "signature_scope": "untrusted_intake_v1",
            "unsafe_escape_rate_pct": None,
            "escape_kpi_met": None,
            "policy_signature": policy_signature,
            "metadata": dict(req.metadata),
        }

        return result, False, None
