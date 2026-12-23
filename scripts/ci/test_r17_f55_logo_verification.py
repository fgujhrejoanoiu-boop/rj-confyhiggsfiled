from pathlib import Path
import hashlib
import io
from dataclasses import replace

from PIL import Image, ImageDraw, ImageFont
import pytest

from core.multiview_product_shoot.logo_verification import verify_views
from core.multiview_product_shoot.multi_view_product_shoot_consistency_adapter import (
    MultiviewProductShootAdapter,
)
from core.multiview_product_shoot.multi_view_product_shoot_consistency_schema import (
    MultiviewProductShootCreateRequest,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


def png(text, background):
    image = Image.new("RGB", (480, 160), background)
    draw = ImageDraw.Draw(image)
    draw.rectangle((40, 25, 440, 135), fill="white")
    draw.text(
        (70, 44),
        text,
        font=ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 58
        ),
        fill="black",
    )
    out = io.BytesIO()
    image.save(out, format="PNG")
    return out.getvalue()


def test_actual_ocr_and_pixel_lock():
    adapter = MultiviewProductShootAdapter(signing_secret=b"fixture")
    p, _, _ = adapter.evaluate(
        tenant_id="a",
        req=MultiviewProductShootCreateRequest(
            sku_id="fixture", brand_vault_id="vault", camera_views=["front", "side"]
        ),
    )
    rec = StoredRecord(
        id="planned",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="planned",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    refs = {v: png("SKU 42", "gray") for v in ("front", "side")}
    candidates = {v: png("SKU 42", "blue") for v in refs}
    boxes = {v: (40, 25, 441, 136) for v in refs}
    binary = Path("/usr/bin/tesseract")
    data = Path("/usr/share/tesseract-ocr/5/tessdata")
    binpin = hashlib.sha256(binary.read_bytes()).hexdigest()
    modelpin = hashlib.sha256((data / "eng.traineddata").read_bytes()).hexdigest()
    # These pins describe verified local fixture runtime, not a production executable.
    material = sha256_hex(
        canonical_json(
            {
                "views": {
                    v: {
                        "reference": hashlib.sha256(refs[v]).hexdigest(),
                        "candidate": hashlib.sha256(candidates[v]).hexdigest(),
                        "box": list(boxes[v]),
                    }
                    for v in sorted(refs)
                },
                "logo_sha256": hashlib.sha256(b"SKU 42").hexdigest(),
                "binary_sha256": binpin,
                "model_sha256": modelpin,
            }
        )
    )

    def policy(*grant):
        return grant == (
            "a",
            "alice",
            "planned",
            1,
            p["shoot_signature_hmac"],
            material,
        )

    kw = dict(
        actor="alice",
        adapter=adapter,
        references=refs,
        candidates=candidates,
        boxes=boxes,
        expected_logo="SKU 42",
        executable=binary,
        tessdata_dir=data,
        binary_sha256=binpin,
        model_sha256=modelpin,
        authorize=policy,
    )
    results = verify_views(rec, **kw)
    assert len(results) == 2 and all(
        r.pixels_identical and r.ocr_exact_match for r in results
    )
    bad = {**candidates, "side": png("SKU 43", "blue")}
    with pytest.raises(PermissionError):
        verify_views(rec, **{**kw, "candidates": bad})
    results = verify_views(
        rec, **{**kw, "candidates": bad, "authorize": lambda *_: True}
    )
    assert not results[1].pixels_identical and not results[1].ocr_exact_match
    with pytest.raises(PermissionError):
        verify_views(rec, **{**kw, "actor": "bob"})
    with pytest.raises(ValueError, match="pin"):
        verify_views(
            rec, **{**kw, "binary_sha256": "0" * 64, "authorize": lambda *_: True}
        )
    with pytest.raises(PermissionError):
        verify_views(replace(rec, status="archived"), **kw)
