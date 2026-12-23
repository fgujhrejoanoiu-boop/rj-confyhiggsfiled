"""Encrypt local creator drafts; no publication, execution or settlement."""

from __future__ import annotations

import base64
import hashlib
import hmac
import secrets
import json
from decimal import Decimal, ROUND_HALF_EVEN
from typing import Any, Callable

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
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

    @staticmethod
    def aad(tenant_id: str, slug: str, creator: str, purpose: str) -> bytes:
        return canonical_json(["r17-f77-v2", tenant_id, slug, creator, purpose]).encode(
            "utf-8"
        )

    def seal_metadata(
        self, *, tenant_id: str, slug: str, creator: str, metadata: dict[str, Any]
    ) -> dict[str, str]:
        raw = json.dumps(
            metadata, ensure_ascii=False, sort_keys=True, allow_nan=False
        ).encode("utf-8")
        if len(raw) > 65536:
            raise ValueError("Metadata exceeds the encrypted draft limit.")
        salt, nonce = secrets.token_bytes(16), secrets.token_bytes(12)
        ciphertext = AESGCM(self._derive_key(tenant_id, salt)).encrypt(
            nonce, raw, self.aad(tenant_id, slug, creator, "metadata")
        )
        return {
            "salt_b64": base64.b64encode(salt).decode("ascii"),
            "nonce_b64": base64.b64encode(nonce).decode("ascii"),
            "ciphertext_b64": base64.b64encode(ciphertext).decode("ascii"),
        }

    def evaluate(
        self, *, tenant_id: str, req: SovereignWorkflowMarketplaceCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not req.hidden_graph_mode:
            raise ValueError(
                "Clone-theft protection requires hidden_graph_mode=True (server-only encrypted DAG)."
            )

        def reject_constant(_value: str) -> None:
            raise ValueError("Workflow must contain finite JSON.")

        def unique_object(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
            result: dict[str, Any] = {}
            for key, value in pairs:
                if key in result:
                    raise ValueError("Duplicate workflow JSON member.")
                result[key] = value
            return result

        try:
            graph = json.loads(
                req.workflow_dag_json,
                parse_constant=reject_constant,
                object_pairs_hook=unique_object,
            )
            json.dumps(graph, allow_nan=False)
            raw_buf = req.workflow_dag_json.encode("utf-8")
        except (ValueError, RecursionError) as exc:
            raise ValueError(
                "Workflow must be valid bounded JSON without duplicate members."
            ) from exc
        if not isinstance(graph, dict) or not graph or len(raw_buf) > 65536:
            raise ValueError(
                "Workflow must be a nonempty JSON object of at most 65536 bytes."
            )

        salt = secrets.token_bytes(16)
        nonce = secrets.token_bytes(12)
        key = self._derive_key(tenant_id, salt)
        aad = self.aad(tenant_id, req.listing_slug, req.creator_id, "workflow")
        dag_sha256 = hashlib.sha256(raw_buf).hexdigest()
        ciphertext = AESGCM(key).encrypt(nonce, raw_buf, aad)
        projected_royalty_usd = (
            Decimal(str(req.royalty_per_run_usd)) * req.run_count_estimate
        ).quantize(Decimal("0.0001"), rounding=ROUND_HALF_EVEN)
        descriptor = {
            "scope": "encrypted_draft_v2",
            "tenant_id": tenant_id,
            "listing_slug": req.listing_slug,
            "creator_id": req.creator_id,
            "dag_sha256": dag_sha256,
            "royalty_per_run_usd": req.royalty_per_run_usd,
        }
        listing_signature = self.sign_listing(descriptor)

        result: dict[str, Any] = {
            "status": "encrypted_draft",
            "envelope_version": 2,
            "publication_authorized": False,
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
            "projected_royalty_usd": float(projected_royalty_usd),
            "royalty_projection_only": True,
            "r20_royalty_settlement_id": None,
            "listing_signature": listing_signature,
            "encrypted_metadata": self.seal_metadata(
                tenant_id=tenant_id,
                slug=req.listing_slug,
                creator=req.creator_id,
                metadata=req.metadata,
            ),
        }

        return result, False, None
