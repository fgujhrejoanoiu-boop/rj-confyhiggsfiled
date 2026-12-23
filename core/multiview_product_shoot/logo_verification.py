"""Verify exact approved per-view logo crops and actual local OCR."""

from dataclasses import dataclass
import hashlib
import io
import os
from pathlib import Path
import re
import subprocess

from PIL import Image
import numpy as np

from core.multiview_product_shoot.multi_view_product_shoot_consistency_adapter import (
    MultiviewProductShootAdapter,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


@dataclass(frozen=True)
class ViewEvidence:
    view: str
    candidate_sha256: str
    pixels_identical: bool
    ocr_exact_match: bool


def _image(raw):
    if type(raw) is not bytes or not 0 < len(raw) <= 4 * 1024 * 1024:
        raise ValueError("Image byte limit")
    with Image.open(io.BytesIO(raw), formats=["PNG"]) as im:
        if (
            im.mode != "RGB"
            or im.width * im.height > 1024 * 1024
            or getattr(im, "n_frames", 1) != 1
        ):
            raise ValueError("Only bounded RGB PNG accepted")
        im.load()
        return im.copy()


def _digest(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def verify_views(
    record: StoredRecord,
    *,
    actor: str,
    adapter: MultiviewProductShootAdapter,
    references: dict,
    candidates: dict,
    boxes: dict,
    expected_logo: str,
    executable: Path,
    tessdata_dir: Path,
    binary_sha256: str,
    model_sha256: str,
    authorize,
):
    """Trusted product vault authorizes each aligned reference and candidate crop.

    The crop box is a rectangular logo lock, not a segmentation model. OCR
    exact match is separate from pixel equality; no relight or inpaint is run.
    """
    p = record.payload
    if (
        record.status != "planned"
        or not p.get("inpaint_mask_lock")
        or not adapter.verify_plan(p, record.tenant_id)
        or not actor
    ):
        raise PermissionError("Current signed mask-lock proposal required")
    references = dict(references)
    candidates = dict(candidates)
    boxes = {view: tuple(box) for view, box in boxes.items()}
    views = set(p["camera_views"])
    if (
        not 2 <= len(views) <= 8
        or set(references) != views
        or set(candidates) != views
        or set(boxes) != views
    ):
        raise ValueError("Exact bounded view set required")
    if (
        not re.fullmatch("[A-Z0-9 ]{2,64}", expected_logo)
        or expected_logo != expected_logo.strip()
    ):
        raise ValueError("Bounded expected logo text required")
    if (
        sum(len(b) for b in (*references.values(), *candidates.values()))
        > 32 * 1024 * 1024
    ):
        raise ValueError("Aggregate image bound")
    material = sha256_hex(
        canonical_json(
            {
                "views": {
                    view: {
                        "reference": hashlib.sha256(references[view]).hexdigest(),
                        "candidate": hashlib.sha256(candidates[view]).hexdigest(),
                        "box": list(boxes[view]),
                    }
                    for view in sorted(views)
                },
                "logo_sha256": hashlib.sha256(expected_logo.encode()).hexdigest(),
                "binary_sha256": binary_sha256,
                "model_sha256": model_sha256,
            }
        )
    )
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        p["shoot_signature_hmac"],
        material,
    )
    if authorize(*grant) is not True:
        raise PermissionError("Logo verification denied")
    if (
        _digest(executable) != binary_sha256
        or _digest(tessdata_dir / "eng.traineddata") != model_sha256
    ):
        raise ValueError("OCR runtime pin mismatch")
    result = []
    for view in sorted(views):
        if authorize(*grant) is not True:
            raise PermissionError("Logo verification revoked")
        before, after = _image(references[view]), _image(candidates[view])
        box = boxes[view]
        if (
            before.size != after.size
            or len(box) != 4
            or any(type(b) is not int for b in box)
            or not 0 <= box[0] < box[2] <= after.width
            or not 0 <= box[1] < box[3] <= after.height
        ):
            raise ValueError("Invalid aligned logo region")
        original, crop = before.crop(box), after.crop(box)
        pixels_identical = np.array_equal(np.asarray(original), np.asarray(crop))
        png = io.BytesIO()
        crop.save(png, format="PNG")
        process = subprocess.run(
            [
                str(executable),
                "stdin",
                "stdout",
                "--tessdata-dir",
                str(tessdata_dir),
                "-l",
                "eng",
                "--psm",
                "7",
            ],
            input=png.getvalue(),
            capture_output=True,
            timeout=5,
            check=True,
            env={"PATH": os.defpath, "OMP_THREAD_LIMIT": "1"},
        )
        observed = " ".join(process.stdout.decode("utf-8").split())
        result.append(
            ViewEvidence(
                view,
                hashlib.sha256(candidates[view]).hexdigest(),
                bool(pixels_identical),
                observed == expected_logo,
            )
        )
    if authorize(*grant) is not True:
        raise PermissionError("Logo evidence release denied")
    return tuple(result)
