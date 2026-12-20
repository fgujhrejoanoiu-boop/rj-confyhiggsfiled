"""R17-F30 R34 Neural OCR & R43 Attachment Ingestion package."""

from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_adapter import (
    CONTRACT_REF,
    NeuralOcrIngestAdapter,
    build_markdown_table,
    build_word_bounding_boxes,
    select_ocr_engine,
)
from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_schema import (
    OcrExtractionCreateRequest,
    OcrExtractionUpdateRequest,
)
from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_service import (
    EVENT_TYPE_F30,
    NeuralOcrIngestService,
)

__all__ = [
    "CONTRACT_REF",
    "EVENT_TYPE_F30",
    "NeuralOcrIngestAdapter",
    "NeuralOcrIngestService",
    "OcrExtractionCreateRequest",
    "OcrExtractionUpdateRequest",
    "build_markdown_table",
    "build_word_bounding_boxes",
    "select_ocr_engine",
]
