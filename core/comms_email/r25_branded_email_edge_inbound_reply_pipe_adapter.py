"""Domain adapter for R17-F26 R25 Branded Email Edge & Inbound Reply Pipe."""

from __future__ import annotations

from typing import Any, Callable

from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_schema import (
    EmailEdgeCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    sha256_hex,
)

SLA_ENQUEUE_MS = 120.0
CONTRACT_REF_F26 = "OWN-18:contracts.download.rpc.v1"


class BrandedEmailEdgeAdapter:
    """Builds local mail metadata without submitting mail to a relay."""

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

    def verify_reply_token(self, **_unused: str) -> bool:
        """Legacy local HMAC tokens are not authenticated inbound credentials."""
        return False

    def dispatch_email(
        self, *, tenant_id: str, req: EmailEdgeCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        # A transport must not run until the sender and R25 contract are verified.
        return (
            {
                "contract_ref": CONTRACT_REF_F26,
                "owner": "R25",
                "from_domain": req.from_domain,
                "recipient_hash": sha256_hex(req.recipient_email),
                "subject": req.subject,
                "message_body_hash": sha256_hex(req.body_text),
                "dkim_selector": req.dkim_selector,
                "mta_sts_mode": req.mta_sts_mode,
                "reply_thread_id": req.reply_thread_id,
                "reported_enqueue_latency_ms": req.enqueue_latency_ms,
                "reported_enqueue_within_target": req.enqueue_latency_ms
                < SLA_ENQUEUE_MS,
                "relay_mode": "metadata_preview",
                "delivery_verified": False,
                "status": "draft",
            },
            False,
            None,
        )
