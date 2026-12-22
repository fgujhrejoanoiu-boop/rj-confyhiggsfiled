"""Sign a creative character proposal and verify tenant-pinned consent signatures."""

from __future__ import annotations

import hmac
import time
from typing import Any, Callable

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

from core.multishot_char_lock.character_consistent_multi_shot_lock_schema import (
    ConsentProof,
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
    normalized = [s.strip() for s in shot_ids]
    if (
        not normalized
        or len(normalized) > 64
        or any(not s or len(s) > 128 for s in normalized)
    ):
        raise ValueError("Expected 1-64 nonempty bounded shot identifiers.")
    if len(set(normalized)) != len(normalized):
        raise ValueError("Duplicate shot IDs are not permitted.")
    return normalized


class MultiShotCharLockAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
        consent_public_keys: dict[str, bytes] | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.consent_public_keys = {
            tenant: Ed25519PublicKey.from_public_bytes(key)
            for tenant, key in (consent_public_keys or {}).items()
        }
        # Legacy callback is deliberately not invoked without governed execution.

    def verify_consent(self, proposal: dict[str, Any]) -> bool:
        proof_data = proposal.get("consent_proof")
        if proof_data is None:
            return False
        try:
            proof = ConsentProof.model_validate(proof_data)
            if proof.expires_at <= int(time.time()):
                return False
            key = self.consent_public_keys.get(proposal["tenant_id"])
            if key is None:
                return False
            scope = {
                k: proposal[k]
                for k in (
                    "tenant_id",
                    "character_key",
                    "model_family",
                    "arcface_threshold",
                    "shot_ids",
                    "pose_control_mode",
                    "consent_token_sha256",
                )
            }
            scope.update(
                purpose="r17-f43-character-consent-v1",
                project_id=proof.project_id,
                reference_sha256=proof.reference_sha256,
                expires_at=proof.expires_at,
            )
            key.verify(bytes.fromhex(proof.signature), canonical_json(scope).encode())
            return True
        except (InvalidSignature, ValueError, KeyError, TypeError):
            return False

    def evaluate_lock(
        self, *, tenant_id: str, req: MultiShotCharLockCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        character_key = req.character_key.strip()
        if len(character_key) < 2:
            raise ValueError(
                "character_key must contain at least 2 non-whitespace characters."
            )
        shot_ids = validate_shot_ids(req.shot_ids)
        proposal = {
            "proposal_version": 1,
            "tenant_id": tenant_id,
            "character_key": character_key,
            "model_family": req.model_family,
            "arcface_threshold": req.arcface_threshold,
            "shot_ids": shot_ids,
            "shot_count": len(shot_ids),
            "pose_control_mode": req.pose_control_mode,
            "consent_token_sha256": req.consent_token_sha256,
            "consent_proof": req.consent_proof.model_dump()
            if req.consent_proof
            else None,
            "render_verified": False,
        }
        signature_valid = self.verify_consent(proposal)
        if req.consent_proof and not signature_valid:
            raise ValueError(
                "Consent proof is expired, untrusted, or does not match this proposal."
            )
        digest = sha256_hex(canonical_json(proposal))
        return (
            {
                **proposal,
                "contract_ref": CONTRACT_REF_F43,
                "owner": "R17",
                "signed_proposal": proposal,
                "proposal_sha256": digest,
                "proposal_signature": hmac_sha256_hex(
                    self.signing_secret, f"r17-f43-proposal-v1:{digest}"
                ),
                "status": "awaiting_review" if signature_valid else "awaiting_consent",
                "consent_signature_verified": signature_valid,
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )

    def verify_proposal(self, payload: dict[str, Any], tenant_id: str) -> bool:
        body = payload.get("signed_proposal")
        sig = payload.get("proposal_signature")
        if (
            not isinstance(body, dict)
            or body.get("proposal_version") != 1
            or body.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(body))
        return (
            all(payload.get(k) == v for k, v in body.items())
            and payload.get("proposal_sha256") == digest
            and hmac.compare_digest(
                sig,
                hmac_sha256_hex(self.signing_secret, f"r17-f43-proposal-v1:{digest}"),
            )
        )
