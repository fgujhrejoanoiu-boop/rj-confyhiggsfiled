"""Domain adapter for R17-F66 E2EE Pre-Release Studio Vault using real AES-256-GCM + PBKDF2-HMAC."""

from __future__ import annotations

import base64
import hashlib
import secrets
from typing import Any, Callable

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from core.e2ee_prerelease_vault.e2ee_pre_release_studio_vault_schema import (
    E2eePrereleaseVaultCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_PBKDF2_ITERATIONS = 100_000


class E2eePrereleaseVaultAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self, *, tenant_id: str, req: E2eePrereleaseVaultCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        salt = secrets.token_bytes(16)
        nonce = secrets.token_bytes(12)
        derived_key = hashlib.pbkdf2_hmac(
            "sha256",
            self._signing_secret + tenant_id.encode("utf-8"),
            salt,
            _PBKDF2_ITERATIONS,
            dklen=32,
        )
        aad = f"{tenant_id}:{req.vault_id}:{req.asset_name}".encode("utf-8")
        plaintext_buf = bytearray(req.asset_plaintext.encode("utf-8"))
        plaintext_sha256 = hashlib.sha256(plaintext_buf).hexdigest()
        ciphertext = AESGCM(derived_key).encrypt(nonce, bytes(plaintext_buf), aad)
        # Zeroize in-memory plaintext buffer immediately after encryption
        for i in range(len(plaintext_buf)):
            plaintext_buf[i] = 0

        ciphertext_b64 = base64.b64encode(ciphertext).decode("ascii")
        nonce_b64 = base64.b64encode(nonce).decode("ascii")
        salt_b64 = base64.b64encode(salt).decode("ascii")
        envelope_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "vault_id": req.vault_id,
                    "asset_name": req.asset_name,
                    "plaintext_sha256": plaintext_sha256,
                    "ciphertext_sha256": sha256_hex(ciphertext_b64),
                }
            ),
        )

        base_result: dict[str, Any] = {
            "vault_id": req.vault_id,
            "asset_name": req.asset_name,
            "storage_bucket": req.storage_bucket,
            "cipher": "AES-256-GCM",
            "kdf": "PBKDF2-HMAC-SHA256",
            "ciphertext_b64": ciphertext_b64,
            "nonce_b64": nonce_b64,
            "salt_b64": salt_b64,
            "plaintext_sha256": plaintext_sha256,
            "zeroize_tensor_on_exit": True,
            "unencrypted_temp_files": 0,
            "envelope_hmac": envelope_hmac,
            "status": "encrypted",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "ram_only_encrypted_spool"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
