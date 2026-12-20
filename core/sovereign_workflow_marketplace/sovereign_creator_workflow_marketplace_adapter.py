"""Domain adapter for R17-F77 Sovereign Creator Workflow Marketplace.

Encrypts creator ComfyUI DAG JSON server-side with AES-256-GCM (PBKDF2-HMAC-SHA256
key derivation) so plaintext node graphs are never persisted or exposed (preventing
clone theft), and computes R20 per-run creator royalty projections.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import secrets
from typing import Any, Callable

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.sovereign_workflow_marketplace.sovereign_creator_workflow_marketplace_schema import (
    SovereignWorkflowMarketplaceCreateRequest,
)


class SovereignWorkflowMarketplaceAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def _derive_key(self, tenant_id: str, salt: bytes) -> bytes:
        return hashlib.pbkdf2_hmac(
            "sha256",
            self._signing_secret + b":" + tenant_id.encode("utf-8"),
            salt,
            100_000,
            dklen=32,
        )

    def sign_listing(self, body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_listing_signature(self, body: dict[str, Any], signature: str) -> bool:
        expected = self.sign_listing(body)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: SovereignWorkflowMarketplaceCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not req.hidden_graph_mode:
            raise ValueError(
                "Clone-theft protection requires hidden_graph_mode=True (server-only encrypted DAG)."
            )

        salt = secrets.token_bytes(16)
        nonce = secrets.token_bytes(12)
        key = self._derive_key(tenant_id, salt)
        aad = f"{tenant_id}:{req.listing_slug}:{req.creator_id}".encode("utf-8")

        raw_buf = bytearray(req.workflow_dag_json.encode("utf-8"))
        try:
            dag_sha256 = hashlib.sha256(bytes(raw_buf)).hexdigest()
            ciphertext = AESGCM(key).encrypt(nonce, bytes(raw_buf), aad)
        finally:
            for idx in range(len(raw_buf)):
                raw_buf[idx] = 0

        projected_royalty_usd = round(
            req.royalty_per_run_usd * req.run_count_estimate, 4
        )
        descriptor = {
            "tenant_id": tenant_id,
            "listing_slug": req.listing_slug,
            "creator_id": req.creator_id,
            "dag_sha256": dag_sha256,
            "royalty_per_run_usd": req.royalty_per_run_usd,
        }
        listing_signature = self.sign_listing(descriptor)

        result: dict[str, Any] = {
            "status": "encrypted_listed",
            "listing_slug": req.listing_slug,
            "creator_id": req.creator_id,
            "hidden_graph_enforced": True,
            "cipher": "AES-256-GCM",
            "kdf": "PBKDF2-HMAC-SHA256",
            "dag_sha256": dag_sha256,
            "kdf_salt_b64": base64.b64encode(salt).decode("ascii"),
            "aes_nonce_b64": base64.b64encode(nonce).decode("ascii"),
            "encrypted_dag_ciphertext_b64": base64.b64encode(ciphertext).decode(
                "ascii"
            ),
            "royalty_per_run_usd": req.royalty_per_run_usd,
            "run_count_estimate": req.run_count_estimate,
            "projected_royalty_usd": projected_royalty_usd,
            "r20_royalty_settlement_id": f"r20_roy_{sha256_hex(canonical_json(descriptor))[:16]}",
            "listing_signature": listing_signature,
            "metadata": dict(req.metadata),
        }

        if self._pool_fn is not None:
            if self.breaker.state(tenant_id) == "open":
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWN12_CIRCUIT_OPEN",
                        "message": "Marketplace royalty broker circuit open; stored encrypted listing locally.",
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
                        "code": "OWN12_MARKETPLACE_DEGRADED",
                        "message": str(exc),
                    },
                )

        return result, False, None
