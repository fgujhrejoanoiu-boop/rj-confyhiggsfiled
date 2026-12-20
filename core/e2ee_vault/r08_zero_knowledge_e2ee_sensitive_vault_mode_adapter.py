"""Domain adapter for R17-F18 R08 Zero-Knowledge E2EE Sensitive Vault Mode (OWN-19)."""

from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import time
from typing import Any, Callable

from core.e2ee_vault.r08_zero_knowledge_e2ee_sensitive_vault_mode_schema import (
    E2EEVaultCreateRequest,
    VaultReBACTuple,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

RELATION_HIERARCHY: dict[str, int] = {
    "viewer": 1,
    "auditor": 2,
    "editor": 3,
    "owner": 4,
}

PLAINTEXT_SECRET_MARKERS: tuple[str, ...] = (
    "sk-",
    "AKIA",
    "BEGIN PRIVATE KEY",
    "password=",
)

PBKDF2_ITERATIONS = 100_000


def evaluate_zanzibar_relation(
    subject_id: str,
    vault_id: str,
    required_relation: str,
    tuples: list[VaultReBACTuple],
) -> bool:
    """Evaluate Zanzibar-style relation hierarchy: owner > editor > auditor > viewer."""
    required_rank = RELATION_HIERARCHY.get(required_relation)
    if required_rank is None:
        return False
    for entry in tuples:
        if entry.subject_id != subject_id or entry.vault_id != vault_id:
            continue
        granted_rank = RELATION_HIERARCHY.get(entry.relation, 0)
        if granted_rank >= required_rank:
            return True
    return False


def derive_key_commitment(key_id: str, kdf_salt_hex: str) -> str:
    """Derive a deterministic PBKDF2-HMAC-SHA256 key commitment hex digest."""
    salt_bytes = bytes.fromhex(kdf_salt_hex)
    return hashlib.pbkdf2_hmac(
        "sha256",
        key_id.encode("utf-8"),
        salt_bytes,
        PBKDF2_ITERATIONS,
    ).hex()


def _validate_hex_field(field_name: str, value: str) -> bytes:
    try:
        return bytes.fromhex(value)
    except ValueError as exc:
        raise ValueError(f"Invalid hex encoding for '{field_name}'.") from exc


def _validate_ciphertext_b64(ciphertext_b64: str) -> bytes:
    try:
        decoded = base64.b64decode(ciphertext_b64, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Invalid base64 encoding for 'ciphertext_b64'.") from exc

    decoded_text = decoded.decode("utf-8", errors="ignore")
    for marker in PLAINTEXT_SECRET_MARKERS:
        if marker in ciphertext_b64 or marker in decoded_text:
            raise ValueError(
                "Zero-knowledge violation: raw plaintext secret marker detected in ciphertext."
            )
    return decoded


class ZeroKnowledgeE2EEVaultAdapter:
    """Validates E2EE envelopes, enforces ReBAC tuples, and signs vault commitments."""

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

    def seal_vault_envelope(
        self, *, tenant_id: str, req: E2EEVaultCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        nonce_bytes = _validate_hex_field("nonce_hex", req.nonce_hex)
        auth_tag_bytes = _validate_hex_field("auth_tag_hex", req.auth_tag_hex)
        salt_bytes = _validate_hex_field("kdf_salt_hex", req.kdf_salt_hex)
        ciphertext_bytes = _validate_ciphertext_b64(req.ciphertext_b64)

        started_ns = time.perf_counter_ns()
        rebac_allowed = evaluate_zanzibar_relation(
            req.subject_id,
            req.vault_id,
            req.required_relation,
            req.rebac_tuples,
        )
        rebac_decision_ms = round(
            (time.perf_counter_ns() - started_ns) / 1_000_000.0, 4
        )

        key_commitment = derive_key_commitment(req.key_id, req.kdf_salt_hex)
        ciphertext_sha256 = hashlib.sha256(ciphertext_bytes).hexdigest()
        nonce_sha256 = sha256_hex(nonce_bytes.hex())
        auth_tag_sha256 = sha256_hex(auth_tag_bytes.hex())
        salt_sha256 = sha256_hex(salt_bytes.hex())

        vault_status = "sealed" if rebac_allowed else "locked"

        base_payload: dict[str, Any] = {
            "contract": "contracts.auth.rebac.grpc.v1",
            "owner": "OWN-19",
            "vault_id": req.vault_id,
            "subject_id": req.subject_id,
            "required_relation": req.required_relation,
            "rebac_allowed": rebac_allowed,
            "rebac_decision_ms": rebac_decision_ms,
            "rebac_tuple_count": len(req.rebac_tuples),
            "cipher_suite": req.cipher_suite,
            "key_id": req.key_id,
            "key_commitment": key_commitment,
            "ciphertext_sha256": ciphertext_sha256,
            "ciphertext_bytes": len(ciphertext_bytes),
            "nonce_sha256": nonce_sha256,
            "auth_tag_sha256": auth_tag_sha256,
            "kdf_salt_sha256": salt_sha256,
            "kdf_iterations": PBKDF2_ITERATIONS,
            "status": vault_status,
        }
        vault_digest = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        base_payload["vault_digest"] = vault_digest

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["vault_mode"] = "zanzibar_rebac_enforced"
            if self.pool_fn is not None:
                remote = self.pool_fn({"tenant_id": tenant_id, "vault": result})
                result["rebac_ack"] = remote
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "locked"
            result["vault_mode"] = "fail_closed_locked"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
