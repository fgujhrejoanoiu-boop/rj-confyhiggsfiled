"""Domain adapter for R17-F23 R37 Embedded Analytics & Executive Dashboards."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time
from typing import Any, Callable

from core.analytics_bi.r37_embedded_analytics_executive_dashboards_schema import (
    AnalyticsEmbedCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def mint_embed_jwt_hs256(
    *,
    signing_secret: bytes,
    tenant_id: str,
    dashboard_id: str,
    widget_ids: list[str],
    ttl_seconds: int,
) -> dict[str, Any]:
    """Mint a real HS256 JWT without embedding raw secret material in the payload."""
    now = int(time.time())
    expires_at = now + ttl_seconds
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "iss": "atelier-r17-analytics-bi",
        "aud": "contracts.bi.embed.jwt.v1",
        "sub": f"{tenant_id}:{dashboard_id}",
        "tenant_id": tenant_id,
        "dashboard_id": dashboard_id,
        "widget_ids": sorted(set(widget_ids)),
        "iat": now,
        "exp": expires_at,
    }
    header_b64 = _b64url_encode(
        json.dumps(header, sort_keys=True, separators=(",", ":")).encode("utf-8")
    )
    payload_b64 = _b64url_encode(
        json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    )
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    signature = hmac.new(signing_secret, signing_input, hashlib.sha256).digest()
    signed_token = f"{header_b64}.{payload_b64}.{_b64url_encode(signature)}"
    return {
        "token_sha256": sha256_hex(signed_token),
        "expires_at": expires_at,
        "alg": "HS256",
        "token_preview": f"{signed_token[:24]}...",
        "signed_token": signed_token,
    }


class EmbeddedAnalyticsAdapter:
    """Prepares HS256-signed embedded dashboard configs with circuit-breaker fallback."""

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

    def prepare_embed_dashboard(
        self, *, tenant_id: str, req: AnalyticsEmbedCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        jwt_bundle = mint_embed_jwt_hs256(
            signing_secret=self.signing_secret,
            tenant_id=tenant_id,
            dashboard_id=req.dashboard_id,
            widget_ids=req.widget_ids,
            ttl_seconds=req.ttl_seconds,
        )
        render_sla_within_250ms = req.observed_p95_render_ms < 250.0
        status = "active" if render_sla_within_250ms else "degraded"

        digest_material = {
            "contract": "contracts.bi.embed.jwt.v1",
            "tenant_id": tenant_id,
            "dashboard_id": req.dashboard_id,
            "schedule_cron": req.schedule_cron,
            "ttl_seconds": req.ttl_seconds,
            "widget_ids": sorted(set(req.widget_ids)),
            "token_sha256": jwt_bundle["token_sha256"],
        }
        embed_digest = hmac.new(
            self.signing_secret,
            canonical_json(digest_material).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract": "contracts.bi.embed.jwt.v1",
            "owner": "OWN-15",
            "status": status,
            "dashboard_id": req.dashboard_id,
            "schedule_cron": req.schedule_cron,
            "ttl_seconds": req.ttl_seconds,
            "widget_ids": sorted(set(req.widget_ids)),
            "observed_p95_render_ms": req.observed_p95_render_ms,
            "render_sla_within_250ms": render_sla_within_250ms,
            "embed_digest": embed_digest,
            "embed_jwt": jwt_bundle,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["embed_mode"] = "live_jwt_embed"
            if self.pool_fn is not None:
                result["bi_pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "dashboard_id": req.dashboard_id,
                        "embed_digest": embed_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["embed_mode"] = "static_snapshot_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
