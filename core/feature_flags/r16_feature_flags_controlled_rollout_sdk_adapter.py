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
)


_MASK32 = 0xFFFFFFFF
BUCKET_VERSION = "murmur3-x86-32-v1"


def _rotl(value: int, bits: int) -> int:
    return ((value << bits) | (value >> (32 - bits))) & _MASK32


def _murmur3(data: bytes) -> int:
    """MurmurHash3 x86/32, seed zero, for bucketing only."""
    h = 0
    limit = len(data) & ~3

    def mix(word: int) -> int:
        return (_rotl((word * 0xCC9E2D51) & _MASK32, 15) * 0x1B873593) & _MASK32

    for offset in range(0, limit, 4):
        h ^= mix(int.from_bytes(data[offset : offset + 4], "little"))
        h = (_rotl(h, 13) * 5 + 0xE6546B64) & _MASK32
    if limit != len(data):
        h ^= mix(int.from_bytes(data[limit:], "little"))
    h ^= len(data)
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & _MASK32
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & _MASK32
    return h ^ (h >> 16)


def _bucket_input(
    purpose: str, tenant_id: str, flag_key: str, subject_key: str
) -> bytes:
    return canonical_json(
        [BUCKET_VERSION, purpose, tenant_id, flag_key, subject_key]
    ).encode("utf-8")


def compute_sticky_bucket(tenant_id: str, flag_key: str, subject_key: str) -> int:
    """Compute a stable rollout bucket in [0, 99] for a scoped flag and subject."""
    return _murmur3(_bucket_input("rollout", tenant_id, flag_key, subject_key)) % 100


class FeatureFlagRolloutAdapter:
    """Evaluates local rollout previews; registry probes do not grant entitlements."""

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
            variant_bucket = _murmur3(
                _bucket_input("variant", tenant_id, req.flag_key, req.subject_key)
            )
            assigned_variant = req.variants[
                1 + (variant_bucket % (len(req.variants) - 1))
            ]
        else:
            enabled = False
            status = "active"
            assigned_variant = req.variants[0]

        eval_latency_ms = round((time.perf_counter() - t0) * 1000.0, 4)

        base_payload: dict[str, Any] = {
            "contract": "contracts.telemetry.otel.v1",
            "owner": "OWN-14",
            "flag_key": req.flag_key,
            "subject_key": req.subject_key,
            "bucket": bucket,
            "bucket_version": BUCKET_VERSION,
            "rollout_percent": req.rollout_percent,
            "variants": list(req.variants),
            "kill_switch": req.kill_switch,
            "enabled": enabled,
            "assigned_variant": assigned_variant,
            "status": status,
            "eval_latency_ms": eval_latency_ms,
            "local_eval_within_2ms": eval_latency_ms < 2.0,
        }

        def sign_decision(result: dict[str, Any]) -> dict[str, Any]:
            fields = (
                "flag_key",
                "subject_key",
                "bucket",
                "bucket_version",
                "rollout_percent",
                "enabled",
                "assigned_variant",
                "kill_switch",
                "variants",
                "status",
                "eval_mode",
            )
            canonical = canonical_json(
                {"tenant_id": tenant_id, **{key: result[key] for key in fields}}
            )
            result["flag_digest"] = hmac.new(
                self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
            ).hexdigest()
            return result

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["eval_mode"] = "local_rollout_preview"
            sign_decision(result)
            if self.pool_fn is not None:
                result["registry_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "flag_key": req.flag_key,
                        "flag_digest": result["flag_digest"],
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["enabled"] = False
            result["assigned_variant"] = req.variants[0]
            result["eval_mode"] = "safe_default_fallback"
            if result["status"] != "killed":
                result["status"] = "degraded"
            return sign_decision(result)

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
