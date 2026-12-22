"""Native renderer integration test, optional weasyprint/fonttools/pypdf."""

from pathlib import Path
import hashlib
import io
import os

import pytest
from pypdf import PdfReader

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.pdf_export.pdfa_renderer import PinnedPDFA2bRenderer
from core.pdf_export.r01_deterministic_pdf_branded_report_export_service import (
    DeterministicPDFExportService,
)
from core.r17_platform.db import R17Batch1Database, NotFoundError


def renderer():
    font = Path(os.environ["R17_F24_FONT_PATH"]).read_bytes()
    return PinnedPDFA2bRenderer(
        font_bytes=font,
        font_sha256=os.environ["R17_F24_FONT_SHA256"],
        engine_version="70.0",
    )


def test_actual_pdf_reproducible_and_no_markup_execution():
    r = renderer()
    text = "<img src='https://example.invalid/leak'> & literal"
    pdf = r.render(
        title="Report", sections=[text, "Café résumé"], brand_color="#123456"
    )
    assert pdf == r.render(
        title="Report", sections=[text, "Café résumé"], brand_color="#123456"
    )
    assert pdf != r.render(title="Report", sections=["other"], brand_color="#123456")
    reader = PdfReader(io.BytesIO(pdf))
    output = " ".join(page.extract_text() for page in reader.pages)
    assert text in output and "Café résumé" in output
    root = reader.trailer["/Root"]
    assert "/OutputIntents" in root and "/Metadata" in root
    assert b"pdfaid:part" in root["/Metadata"].get_data()
    assert "/OpenAction" not in root and "/Annots" not in reader.pages[0]
    for bad in ("#00;bad", "#xxx"):
        with pytest.raises(ValueError):
            r.render(title="Report", sections=["x"], brand_color=bad)


def test_authorized_record_and_denial(tmp_path):
    service = DeterministicPDFExportService(
        R17Batch1Database.from_sqlite_path(tmp_path / "report.db"),
        signing_secret=b"disposable-fixture-secret-longenough-12345678",
    )
    payload = {"title": "Report", "template_id": "fixture", "sections": ["Section"]}
    rec, _ = service.create_or_replay(
        tenant_id="a", actor_id="alice", idempotency_key="k", raw_payload=payload
    )

    def principal(tenant):
        return AuthenticatedPrincipal(
            tenant, "alice", frozenset({"operator"}), "api_key", "fixture", "fixture"
        )

    r = renderer()

    def render(p, version, policy):
        return service.render_authorized(
            principal=p,
            resource_id=rec["id"],
            expected_version=version,
            renderer=r,
            authorize=policy,
        )

    pdf, digest = render(principal("a"), 1, lambda *_: True)
    assert digest == hashlib.sha256(pdf).hexdigest()
    assert b"%PDF" not in (tmp_path / "report.db").read_bytes()
    with pytest.raises(NotFoundError):
        render(principal("b"), 1, lambda *_: True)
    with pytest.raises(PermissionError):
        render(principal("a"), 1, lambda *_: False)
    calls = iter([True, False])
    with pytest.raises(PermissionError):
        render(principal("a"), 1, lambda *_: next(calls))
    service.update_optimistic(
        tenant_id="a",
        actor_id="alice",
        resource_id=rec["id"],
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    with pytest.raises(PermissionError):
        render(principal("a"), 2, lambda *_: True)


def test_pinned_configuration_rejects_mismatch():
    font = Path(os.environ["R17_F24_FONT_PATH"]).read_bytes()
    with pytest.raises(ValueError, match="font digest"):
        PinnedPDFA2bRenderer(
            font_bytes=font, font_sha256="0" * 64, engine_version="70.0"
        )
    with pytest.raises(ValueError, match="engine version"):
        PinnedPDFA2bRenderer(
            font_bytes=font,
            font_sha256=os.environ["R17_F24_FONT_SHA256"],
            engine_version="0",
        )
    with pytest.raises(ValueError, match="font coverage"):
        renderer().render(
            title="Unsupported", sections=["\U0010ffff"], brand_color="#000000"
        )
