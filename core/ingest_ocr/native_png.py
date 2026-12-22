"""Opt-in local OCR worker for one authorized PNG attachment; no public dispatch."""

from __future__ import annotations

import csv
import hashlib
import io
import math
import os
import subprocess
import tempfile
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.r17_platform.db import R17FeatureRepository

MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 4_000_000


class NativePngOcr:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        binary: Path,
        binary_sha256: str,
        english_data: Path,
        english_sha256: str,
        authorize: Callable[[str, str, str, int, str], bool],
    ) -> None:
        self.repo = repo
        self.binary = binary.resolve(strict=True)
        self.data = english_data.resolve(strict=True)
        self.binary_sha = binary_sha256
        self.data_sha = english_sha256
        self.authorize = authorize

    def extract(
        self, *, tenant: str, actor: str, job: str, version: int, png: bytes
    ) -> dict[str, Any]:
        if not isinstance(png, bytes) or not 0 < len(png) <= MAX_BYTES:
            raise ValueError("PNG input size")
        digest = hashlib.sha256(png).hexdigest()

        def check_scope() -> None:
            record = self.repo.get_by_id(tenant_id=tenant, resource_id=job)
            if (
                record is None
                or record.status != "pending"
                or record.version != version
                or record.payload.get("mime_type") != "image/png"
                or record.payload.get("page_count") != 1
                or not self.authorize(tenant, actor, job, version, digest)
            ):
                raise PermissionError("OCR attachment scope denied")

        check_scope()
        if hashlib.sha256(self.binary.read_bytes()).hexdigest() != self.binary_sha:
            raise ValueError("OCR binary pin mismatch")
        trained = self.data.read_bytes()
        if hashlib.sha256(trained).hexdigest() != self.data_sha:
            raise ValueError("OCR model pin mismatch")
        # Pillow is an optional worker dependency. Re-encode only bounded pixels.
        from PIL import Image

        with Image.open(io.BytesIO(png), formats=["PNG"]) as source:
            w, h = source.size
            if not 0 < w * h <= MAX_PIXELS or getattr(source, "n_frames", 1) != 1:
                raise ValueError("PNG dimensions or frames")
            rgba = source.convert("RGBA")
            image = Image.new("RGB", source.size, "white")
            image.paste(rgba, mask=rgba.getchannel("A"))

        started = time.perf_counter()
        with tempfile.TemporaryDirectory(prefix="r17-ocr-") as folder:
            root = Path(folder)
            image.save(root / "page.png")
            (root / "eng.traineddata").write_bytes(trained)
            result = subprocess.run(
                [
                    str(self.binary),
                    str(root / "page.png"),
                    "stdout",
                    "--tessdata-dir",
                    folder,
                    "-l",
                    "eng",
                    "--psm",
                    "6",
                    "-c",
                    "tessedit_create_tsv=1",
                ],
                cwd=folder,
                env={"PATH": os.defpath, "LANG": "C.UTF-8", "OMP_THREAD_LIMIT": "1"},
                capture_output=True,
                timeout=15,
                check=True,
            )
        if len(result.stdout) > 2_000_000:
            raise ValueError("OCR output limit")
        words = []
        rows = csv.DictReader(
            io.StringIO(result.stdout.decode("utf-8")), delimiter="\t"
        )
        if rows.fieldnames != [
            "level",
            "page_num",
            "block_num",
            "par_num",
            "line_num",
            "word_num",
            "left",
            "top",
            "width",
            "height",
            "conf",
            "text",
        ]:
            raise ValueError("invalid OCR TSV header")
        for row in rows:
            if row["level"] != "5" or not row["text"].strip():
                continue
            x, y, width, height = (
                int(row[k]) for k in ("left", "top", "width", "height")
            )
            score = float(row["conf"])
            if (
                not 0 <= x < x + width <= w
                or not 0 <= y < y + height <= h
                or not math.isfinite(score)
                or not 0 <= score <= 100
                or len(words) >= 5000
            ):
                raise ValueError("invalid OCR coordinates or confidence")
            words.append(
                {
                    "text": row["text"],
                    "x": x,
                    "y": y,
                    "width": width,
                    "height": height,
                    "confidence": score / 100,
                }
            )
        check_scope()
        return {
            "job_id": job,
            "version": version,
            "source_sha256": digest,
            "engine": "tesseract",
            "model_sha256": self.data_sha,
            "width": w,
            "height": h,
            "word_boxes": words,
            "text": " ".join(word["text"] for word in words),
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
        }
