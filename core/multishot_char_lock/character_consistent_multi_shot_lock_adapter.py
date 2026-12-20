"""Domain adapter for R17-F43 Character-Consistent Multi-Shot Lock."""

from __future__ import annotations

from typing import Any, Callable

from core.multishot_char_lock.character_consistent_multi_shot_lock_schema import (
    MultiShotCharLockCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

KPI_TARGET_F43 = ">0.90 ArcFace sim"
CONTRACT_REF_F43 = "Core-Unique:internal.core.v1"


def validate_shot_ids(shot_ids: list[str]) -> list[str]:
    """Normalize, deduplicate, and validate non-empty shot identifiers."""
    seen: set[str] = set()
    normalized: list[str] = []
    for raw in shot_ids:
        shot_id = raw.strip()
        if not shot_id:
            continue
        if shot_id not in seen:
            seen.add(shot_id)
            normalized.append(shot_id)
    if not normalized:
        raise ValueError("At least one non-empty shot_id is required.")
    return normalized


class MultiShotCharLockAdapter:
    """Signs likeness consent envelopes and evaluates multi-shot character locks."""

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

    def evaluate_lock(
        self, *, tenant_id: str, req: MultiShotCharLockCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        character_key = req.character_key.strip()
        if len(character_key) < 2:
            raise ValueError(
                "character_key must contain at least 2 non-whitespace characters."
            )
        shot_ids = validate_shot_ids(req.shot_ids)

        consent_digest_sha256 = sha256_hex(req.consent_token_sha256.strip())
        envelope_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "character_key": character_key,
                "model_family": req.model_family,
                "arcface_threshold": req.arcface_threshold,
                "shot_ids": shot_ids,
                "pose_control_mode": req.pose_control_mode,
                "consent_digest_sha256": consent_digest_sha256,
            }
        )
        lock_signature_hmac = hmac_sha256_hex(self.signing_secret, envelope_canonical)

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F43,
            "owner": "R17",
            "character_key": character_key,
            "model_family": req.model_family,
            "arcface_threshold": req.arcface_threshold,
            "shot_ids": shot_ids,
            "shot_count": len(shot_ids),
            "pose_control_mode": req.pose_control_mode,
            "consent_digest_sha256": consent_digest_sha256,
            "lock_signature_hmac": lock_signature_hmac,
            "kpi_target": KPI_TARGET_F43,
            "metadata": dict(req.metadata),
            "status": "locked",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "character_key": character_key,
                        "model_family": req.model_family,
                        "arcface_threshold": req.arcface_threshold,
                        "shot_ids": shot_ids,
                        "pose_control_mode": req.pose_control_mode,
                        "consent_digest_sha256": consent_digest_sha256,
                        "lock_signature_hmac": lock_signature_hmac,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
