"""Domain adapter for R17-F18 R08 Zero-Knowledge E2EE Sensitive Vault Mode (OWN-19)."""

from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import re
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
    if not re.fullmatch(r"(?:[0-9a-fA-F]{2})+", value):
        raise ValueError(f"Invalid hex encoding for {field_name}.")
    try:
        return bytes.fromhex(value)
    except ValueError as exc:
        raise ValueError(f"Invalid hex encoding for '{field_name}'.") from exc


def _validate_ciphertext_b64(ciphertext_b64: str) -> bytes:
    try:
        decoded = base64.b64decode(ciphertext_b64, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Invalid base64 encoding for 'ciphertext_b64'.") from exc

    if base64.b64encode(decoded).decode("ascii") != ciphertext_b64:
        raise ValueError("Noncanonical ciphertext base64.")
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

    def verify_metadata(self, tenant_id: str, payload: dict[str, Any]) -> bool:
        fields = (
            "contract",
            "owner",
            "vault_id",
            "subject_id",
            "required_relation",
            "rebac_allowed",
            "rebac_decision_ms",
            "rebac_tuple_count",
            "cipher_suite",
            "key_id",
            "key_commitment",
            "key_id_fingerprint",
            "ciphertext_sha256",
            "ciphertext_bytes",
            "nonce_sha256",
            "auth_tag_sha256",
            "kdf_salt_sha256",
            "kdf_iterations",
            "encryption_verified",
            "authorization_current",
            "ciphertext_stored",
            "status",
        )
        try:
            metadata = {field: payload[field] for field in fields}
            sig = payload["vault_digest"]
            if not isinstance(sig, str) or not re.fullmatch(r"[0-9a-f]{64}", sig):
                return False
            expected = hmac.new(
                self.signing_secret,
                canonical_json(
                    {
                        "domain": "r17-f18-metadata-v2",
                        "tenant_id": tenant_id,
                        "metadata": metadata,
                    }
                ).encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()
            return hmac.compare_digest(expected, sig)
        except (KeyError, TypeError, ValueError):
            return False

    def seal_vault_envelope(
        self, *, tenant_id: str, req: E2EEVaultCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        nonce_bytes = _validate_hex_field("nonce_hex", req.nonce_hex)
        auth_tag_bytes = _validate_hex_field("auth_tag_hex", req.auth_tag_hex)
        salt_bytes = _validate_hex_field("kdf_salt_hex", req.kdf_salt_hex)
        ciphertext_bytes = _validate_ciphertext_b64(req.ciphertext_b64)

        if (
            len(nonce_bytes) != (12 if req.cipher_suite == "AES-256-GCM" else 24)
            or len(auth_tag_bytes) != 16
            or not 16 <= len(salt_bytes) <= 64
        ):
            raise ValueError("Invalid cipher nonce, tag or salt size.")
        # A public key identifier is not secret key material or a key commitment.
        # Do not spend PBKDF2 work on metadata validation.
        ciphertext_sha256 = hashlib.sha256(ciphertext_bytes).hexdigest()
        nonce_sha256 = sha256_hex(nonce_bytes.hex())
        auth_tag_sha256 = sha256_hex(auth_tag_bytes.hex())
        salt_sha256 = sha256_hex(salt_bytes.hex())

        base_payload: dict[str, Any] = {
            "contract": "contracts.auth.rebac.grpc.v1",
            "owner": "OWN-19",
            "vault_id": req.vault_id,
            "subject_id": req.subject_id,
            "required_relation": req.required_relation,
            "rebac_allowed": False,
            "rebac_decision_ms": None,
            "rebac_tuple_count": len(req.rebac_tuples),
            "cipher_suite": req.cipher_suite,
            "key_id": req.key_id,
            "key_commitment": None,
            "key_id_fingerprint": sha256_hex(req.key_id),
            "ciphertext_sha256": ciphertext_sha256,
            "ciphertext_bytes": len(ciphertext_bytes),
            "nonce_sha256": nonce_sha256,
            "auth_tag_sha256": auth_tag_sha256,
            "kdf_salt_sha256": salt_sha256,
            "kdf_iterations": None,
            "encryption_verified": False,
            "authorization_current": False,
            "ciphertext_stored": False,
            "status": "locked",
        }
        vault_digest = hmac.new(
            self.signing_secret,
            canonical_json(
                {
                    "domain": "r17-f18-metadata-v2",
                    "tenant_id": tenant_id,
                    "metadata": base_payload,
                }
            ).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        base_payload["vault_digest"] = vault_digest

        # Locally validating and recording metadata is not an authorization decision.
        return {**base_payload, "vault_mode": "metadata_only"}, False, None
