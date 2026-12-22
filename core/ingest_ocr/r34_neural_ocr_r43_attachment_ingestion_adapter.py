"""Domain adapter for R17-F30 R34 Neural OCR & R43 Attachment Ingestion."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_schema import (
    OcrExtractionCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF = "OWN-02:contracts.pdf.ops.http.v1"


def select_ocr_engine(confidence_score: float) -> tuple[str, str]:
    """Select OCR engine and default status based on confidence score."""
    if confidence_score >= 0.90:
        return "tesseract_fast", "extracted"
    if confidence_score >= 0.70:
        return "surya_paddle", "extracted"
    return "minicpm_v_fallback", "escalated_vlm"


def _table_text(value: str) -> str:
    # Encode Markdown punctuation so fields render as literal cell text.
    special = "&<>|[]()!_*`~#\\"
    return "".join(
        f"&#{ord(char)};" if char in special else char
        for char in " ".join(value.split())
    )


def build_markdown_table(
    document_name: str, routed_engine: str, words: list[str]
) -> str:
    """Build a deterministic markdown table summarizing extracted tokens."""
    header = "| index | document | engine | token |\n| --- | --- | --- | --- |"
    rows = [
        f"| {idx} | {_table_text(document_name)} | {_table_text(routed_engine)} | {_table_text(word)} |"
        for idx, word in enumerate(words)
    ]
    return "\n".join([header, *rows])


class NeuralOcrIngestAdapter:
    """Previews a route and caller-provided draft text without running OCR."""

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

    def extract(
        self, *, tenant_id: str, req: OcrExtractionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        routed_engine, _ = select_ocr_engine(req.confidence_score)
        words = req.sample_text.split()
        markdown_table = build_markdown_table(req.document_name, routed_engine, words)

        canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "document_name": req.document_name,
                "mime_type": req.mime_type,
                "page_count": req.page_count,
                "confidence_score": req.confidence_score,
                "sample_text": req.sample_text,
                "reported_ms_per_page": req.ms_per_page,
                "routed_engine": routed_engine,
                "markdown_table": markdown_table,
            }
        )
        content_digest = sha256_hex(canonical)
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF,
            "owner": "OWN-02",
            "document_name": req.document_name,
            "mime_type": req.mime_type,
            "page_count": req.page_count,
            "confidence_score": req.confidence_score,
            "routed_engine": routed_engine,
            "status": "pending",
            "reported_ms_per_page": req.ms_per_page,
            "reported_within_target": req.ms_per_page < 180.0,
            "markdown_table": markdown_table,
            "source": "caller_supplied_text",
            "content_digest": content_digest,
        }

        base_payload["eval_mode"] = "text_preview"
        base_payload["extraction_verified"] = False
        # Preview input is not a dispatch or deployment request.
        return base_payload, False, None
