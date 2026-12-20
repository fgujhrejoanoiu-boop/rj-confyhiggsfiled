"""Domain adapter for R17-F25 R16 Feature Flags & Controlled Rollout SDK."""

from __future__ import annotations

import hashlib
import hmac
import time
from typing import Any, Callable

from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_schema import (
    FeatureFlagCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


def compute_sticky_bucket(tenant_id: str, flag_key: str, subject_key: str) -> int:
    """Compute a deterministic SHA-256 sticky bucket in [0, 99]."""
    return int(sha256_hex(f"{tenant_id}:{flag_key}:{subject_key}")[:8], 16) % 100


class FeatureFlagRolloutAdapter:
    """Evaluates deterministic SHA-256 sticky rollouts with HMAC-SHA256 digests."""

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

    def evaluate_flag(
        self, *, tenant_id: str, req: FeatureFlagCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        t0 = time.perf_counter()
        bucket = compute_sticky_bucket(tenant_id, req.flag_key, req.subject_key)

        if req.kill_switch:
            enabled = False
            status = "killed"
            assigned_variant = req.variants[0]
        elif bucket < req.rollout_percent:
            enabled = True
            status = "rolled_out" if req.rollout_percent == 100 else "active"
            assigned_variant = req.variants[1 + (bucket % (len(req.variants) - 1))]
        else:
            enabled = False
            status = "active"
            assigned_variant = req.variants[0]

        eval_latency_ms = round((time.perf_counter() - t0) * 1000.0, 4)

        canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "flag_key": req.flag_key,
                "subject_key": req.subject_key,
                "bucket": bucket,
                "rollout_percent": req.rollout_percent,
                "enabled": enabled,
                "assigned_variant": assigned_variant,
                "kill_switch": req.kill_switch,
                "variants": req.variants,
            }
        )
        flag_digest = hmac.new(
            self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract": "contracts.telemetry.otel.v1",
            "owner": "OWN-14",
            "flag_key": req.flag_key,
            "subject_key": req.subject_key,
            "bucket": bucket,
            "rollout_percent": req.rollout_percent,
            "variants": list(req.variants),
            "kill_switch": req.kill_switch,
            "enabled": enabled,
            "assigned_variant": assigned_variant,
            "status": status,
            "eval_latency_ms": eval_latency_ms,
            "sla_within_2ms": eval_latency_ms < 2.0,
            "flag_digest": flag_digest,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["eval_mode"] = "local_sdk_deterministic"
            if self.pool_fn is not None:
                result["registry_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "flag_key": req.flag_key,
                        "flag_digest": flag_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["enabled"] = False
            result["assigned_variant"] = req.variants[0]
            result["eval_mode"] = "safe_default_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
