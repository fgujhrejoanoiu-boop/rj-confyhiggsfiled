"""Explicit native-worker tests; require Pillow and Tesseract English data."""

import hashlib
import io
from pathlib import Path
import shutil

from PIL import Image, ImageDraw, ImageFont
import pytest

from core.ingest_ocr.native_png import NativePngOcr
from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_service import (
    NeuralOcrIngestService,
)
from core.r17_platform.db import R17Batch1Database


def test_real_png_coordinates_and_policy(tmp_path):
    from os import environ

    binary = Path(shutil.which("tesseract") or "/missing")
    trained = Path(
        environ.get(
            "R17_TEST_TESSDATA", "/usr/share/tesseract-ocr/5/tessdata/eng.traineddata"
        )
    )
    db = R17Batch1Database.from_sqlite_path(tmp_path / "ocr.db")
    service = NeuralOcrIngestService(db, signing_secret=b"fixture" * 8)
    row, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="png-job",
        raw_payload={
            "document_name": "fixture.png",
            "mime_type": "image/png",
            "page_count": 1,
            "sample_text": "not actual text",
        },
    )
    image = Image.new("RGB", (900, 240), "white")
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 52)
    ImageDraw.Draw(image).text((40, 60), "Invoice TOTAL 42", font=font, fill="black")
    out = io.BytesIO()
    image.save(out, format="PNG")
    png = out.getvalue()
    sha = lambda data: hashlib.sha256(data).hexdigest()
    enabled = True
    calls = 0

    def policy(t, a, j, v, h):
        nonlocal calls
        calls += 1
        return enabled and (t, a, j, v, h) == ("a", "alice", row["id"], 1, sha(png))

    w = NativePngOcr(
        service.repo,
        binary=binary,
        binary_sha256=sha(binary.read_bytes()),
        english_data=trained,
        english_sha256=sha(trained.read_bytes()),
        authorize=policy,
    )
    kw = dict(tenant="a", actor="alice", job=row["id"], version=1, png=png)
    result = w.extract(**kw)
    assert result["text"] == "Invoice TOTAL 42"
    assert all(30 <= b["x"] < 700 and 55 <= b["y"] < 150 for b in result["word_boxes"])
    assert result["source_sha256"] == sha(png) and calls == 2
    print(  # noqa: T201 - native fixture timing evidence
        "Native fixture elapsed ms:",
        result["elapsed_ms"],
        "words:",
        len(result["word_boxes"]),
    )
    assert (
        service.get(tenant_id="a", resource_id=row["id"])["payload"][
            "extraction_verified"
        ]
        is False
    )
    for change in [
        {"tenant": "b"},
        {"actor": "mallory"},
        {"version": 2},
        {"png": b"bad"},
    ]:
        with pytest.raises(PermissionError):
            w.extract(**(kw | change))
    w.data_sha = "0" * 64
    with pytest.raises(ValueError, match="model pin"):
        w.extract(**kw)
    w.data_sha = sha(trained.read_bytes())
    enabled = False
    with pytest.raises(PermissionError):
        w.extract(**kw)
    enabled = True
    service.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=row["id"],
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    with pytest.raises(PermissionError):
        w.extract(**kw)
