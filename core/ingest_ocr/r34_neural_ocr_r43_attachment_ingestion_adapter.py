"""Domain adapter for R17-F30 R34 Neural OCR & R43 Attachment Ingestion."""

from __future__ import annotations

import hashlib
import hmac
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


def build_word_bounding_boxes(sample_text: str) -> list[dict[str, Any]]:
    """Build deterministic normalized word bounding boxes in [0.0, 1.0]."""
    words = sample_text.split()
    if not words:
        return []
    count = len(words)
    step = 0.90 / count
    boxes: list[dict[str, Any]] = []
    for idx, word in enumerate(words):
        x0 = round(0.05 + idx * step, 4)
        x1 = round(min(1.0, x0 + step * 0.85), 4)
        boxes.append(
            {
                "word": word,
                "bbox": [x0, 0.1, x1, 0.16],
            }
        )
    return boxes


def build_markdown_table(
    document_name: str, routed_engine: str, words: list[str]
) -> str:
    """Build a deterministic markdown table summarizing extracted tokens."""
    header = "| index | document | engine | token |\n| --- | --- | --- | --- |"
    rows = [
        f"| {idx} | {document_name} | {routed_engine} | {word} |"
        for idx, word in enumerate(words)
    ]
    return "\n".join([header, *rows])


class NeuralOcrIngestAdapter:
    """Routes OCR extraction by confidence with HMAC-SHA256 signing and CB fallback."""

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
        routed_engine, default_status = select_ocr_engine(req.confidence_score)
        word_boxes = build_word_bounding_boxes(req.sample_text)
        words = [entry["word"] for entry in word_boxes]
        markdown_table = build_markdown_table(req.document_name, routed_engine, words)

        canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "document_name": req.document_name,
                "mime_type": req.mime_type,
                "page_count": req.page_count,
                "confidence_score": req.confidence_score,
                "sample_text": req.sample_text,
                "ms_per_page": req.ms_per_page,
                "routed_engine": routed_engine,
                "word_boxes": word_boxes,
                "markdown_table": markdown_table,
            }
        )
        content_digest = sha256_hex(canonical)
        extraction_signature = hmac.new(
            self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF,
            "owner": "OWN-02",
            "document_name": req.document_name,
            "mime_type": req.mime_type,
            "page_count": req.page_count,
            "confidence_score": req.confidence_score,
            "routed_engine": routed_engine,
            "status": default_status,
            "ms_per_page": req.ms_per_page,
            "sla_met": req.ms_per_page < 180.0,
            "word_boxes": word_boxes,
            "markdown_table": markdown_table,
            "content_digest": content_digest,
            "extraction_signature": extraction_signature,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["eval_mode"] = "ocr_routed_primary"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "document_name": req.document_name,
                        "routed_engine": routed_engine,
                        "content_digest": content_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            result["eval_mode"] = "ocr_degraded_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
