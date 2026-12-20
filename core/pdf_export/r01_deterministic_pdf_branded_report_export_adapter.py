"""Domain adapter for R17-F24 R01 Deterministic PDF & Branded Report Export."""

from __future__ import annotations

import hashlib
import hmac
import html
import re
from typing import Any, Callable

from core.pdf_export.r01_deterministic_pdf_branded_report_export_schema import (
    PDFExportCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")


def serialize_report_html_ast(req: PDFExportCreateRequest) -> dict[str, Any]:
    """Serialize a deterministic, XSS-escaped HTML AST and its SHA-256 digest."""
    escaped_template_id = html.escape(req.template_id, quote=True)
    escaped_title = html.escape(req.title, quote=True)
    escaped_color = html.escape(req.brand_color_hex, quote=True)
    escaped_sections = [
        {"index": idx, "html": html.escape(section, quote=True)}
        for idx, section in enumerate(req.sections, start=1)
    ]

    ast: dict[str, Any] = {
        "tag": "document",
        "attrs": {
            "data-template-id": escaped_template_id,
            "data-pdf-profile": req.pdf_profile,
            "data-brand-color": escaped_color,
        },
        "children": [
            {"tag": "header", "children": [{"tag": "h1", "text": escaped_title}]},
            {
                "tag": "main",
                "children": [
                    {
                        "tag": "section",
                        "attrs": {"data-index": str(item["index"])},
                        "text": item["html"],
                    }
                    for item in escaped_sections
                ],
            },
        ],
    }
    html_sha256 = sha256_hex(canonical_json(ast))
    return {"ast": ast, "html_sha256": html_sha256}


class DeterministicPDFExportAdapter:
    """Renders deterministic branded PDF/A reports with HMAC-SHA256 digests."""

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

    def render_branded_pdf(
        self, *, tenant_id: str, req: PDFExportCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not _HEX_COLOR_RE.fullmatch(req.brand_color_hex):
            raise ValueError(
                f"Invalid brand_color_hex '{req.brand_color_hex}': expected #RRGGBB."
            )

        serialized = serialize_report_html_ast(req)
        pdfa_sla_within_900ms = req.observed_p95_render_ms < 900.0
        status = "rendered" if pdfa_sla_within_900ms else "degraded"

        digest_material = {
            "tenant_id": tenant_id,
            "template_id": req.template_id,
            "title": req.title,
            "pdf_profile": req.pdf_profile,
            "brand_color_hex": req.brand_color_hex.lower(),
            "html_sha256": serialized["html_sha256"],
        }
        canonical = canonical_json(digest_material)
        export_digest = hmac.new(
            self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract": "contracts.pdf.render.http.v1",
            "owner": "OWN-01",
            "status": status,
            "template_id": req.template_id,
            "pdf_profile": req.pdf_profile,
            "brand_color_hex": req.brand_color_hex.lower(),
            "section_count": len(req.sections),
            "observed_p95_render_ms": req.observed_p95_render_ms,
            "pdfa_sla_within_900ms": pdfa_sla_within_900ms,
            "html_sha256": serialized["html_sha256"],
            "export_digest": export_digest,
            "html_ast": serialized["ast"],
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["render_mode"] = "deterministic_pdfa"
            if self.pool_fn is not None:
                result["renderer_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "export_digest": export_digest,
                        "pdf_profile": req.pdf_profile,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["render_mode"] = "html_print_fallback"
            result["status"] = "queued"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
