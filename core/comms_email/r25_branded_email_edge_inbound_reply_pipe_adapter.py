"""Domain adapter for R17-F26 R25 Branded Email Edge & Inbound Reply Pipe."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_schema import (
    EmailEdgeCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_ENQUEUE_MS = 120.0
CONTRACT_REF_F26 = "OWN-18:contracts.download.rpc.v1"


class BrandedEmailEdgeAdapter:
    """Signed DKIM/MTA-STS relay dispatch and HMAC-verified inbound reply-to pipe."""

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

    def build_reply_token(self, *, tenant_id: str, thread_id: str) -> str:
        msg = f"{tenant_id}:reply:{thread_id}".encode("utf-8")
        return hmac.new(self.signing_secret, msg, hashlib.sha256).hexdigest()

    def verify_reply_token(self, *, tenant_id: str, thread_id: str, token: str) -> bool:
        expected = self.build_reply_token(tenant_id=tenant_id, thread_id=thread_id)
        return hmac.compare_digest(expected, token)

    def dispatch_email(
        self, *, tenant_id: str, req: EmailEdgeCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        recipient_hash = sha256_hex(req.recipient_email.strip().lower())
        dkim_body_hash = sha256_hex(req.body_text)
        thread_id = (
            req.reply_thread_id
            or sha256_hex(
                f"{tenant_id}:{req.from_domain}:{recipient_hash}:{req.subject}"
            )[:24]
        )
        reply_token = self.build_reply_token(tenant_id=tenant_id, thread_id=thread_id)
        sla_met = req.enqueue_latency_ms < SLA_ENQUEUE_MS

        dkim_canonical = canonical_json(
            {
                "d": req.from_domain.lower(),
                "s": req.dkim_selector,
                "bh": dkim_body_hash,
                "recipient_hash": recipient_hash,
                "subject_hash": sha256_hex(req.subject),
                "mta_sts_mode": req.mta_sts_mode,
            }
        )
        dkim_signature = hmac.new(
            self.signing_secret,
            dkim_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F26,
            "owner": "R25",
            "from_domain": req.from_domain.lower(),
            "recipient_hash": recipient_hash,
            "subject": req.subject,
            "dkim_selector": req.dkim_selector,
            "dkim_body_hash": dkim_body_hash,
            "dkim_signature": dkim_signature,
            "mta_sts_mode": req.mta_sts_mode,
            "reply_thread_id": thread_id,
            "reply_token": reply_token,
            "enqueue_latency_ms": req.enqueue_latency_ms,
            "sla_met": sla_met,
            "status": "enqueued",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["relay_mode"] = "signed_dkim_mta_sts_edge"
            if self.pool_fn is not None:
                result["relay_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "from_domain": req.from_domain.lower(),
                        "dkim_signature": dkim_signature,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["relay_mode"] = "local_spool_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
