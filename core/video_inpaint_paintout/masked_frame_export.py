"""Local lossless export of authorized precomputed frame replacements."""

from dataclasses import dataclass
import hashlib
import os
from pathlib import Path
import subprocess

import numpy as np

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_adapter import (
    VideoInpaintPaintoutAdapter,
)

RESOLUTIONS = {"720p": (1280, 720), "1080p": (1920, 1080), "4k": (3840, 2160)}
MAX_RAW = 48 * 1024 * 1024


@dataclass(frozen=True)
class MaskedClip:
    data: bytes
    sha256: str
    frame_count: int
    fps: int
    outside_mask_preserved: bool


def material_digest(source, replacement, mask, ffmpeg_sha256):
    return sha256_hex(
        canonical_json(
            {
                "purpose": "r17-f56-masked-ffv1-v1",
                "arrays": [
                    {
                        "shape": list(a.shape),
                        "sha256": hashlib.sha256(a.tobytes(order="C")).hexdigest(),
                    }
                    for a in (source, replacement, mask)
                ],
                "ffmpeg_sha256": ffmpeg_sha256,
            }
        )
    )


def export_masked_frames(
    record: StoredRecord,
    *,
    actor: str,
    adapter: VideoInpaintPaintoutAdapter,
    source,
    replacement,
    mask,
    ffmpeg: Path,
    ffmpeg_sha256: str,
    authorize,
) -> MaskedClip:
    """Exact approved per-frame material only; no tracking or inpainting model."""
    p = record.payload
    if (
        record.status != "planned"
        or not adapter.verify_plan(p, record.tenant_id)
        or not actor
    ):
        raise PermissionError("Current signed plan required")
    width, height = RESOLUTIONS[p["resolution"]]
    count, fps = p["total_frames"], p["fps"]
    if (
        not 1 <= count <= 60
        or count * width * height * 3 > MAX_RAW
        or not isinstance(source, np.ndarray)
        or not isinstance(replacement, np.ndarray)
        or not isinstance(mask, np.ndarray)
        or source.dtype != np.uint8
        or replacement.dtype != np.uint8
        or mask.dtype != np.bool_
        or source.shape != (count, height, width, 3)
        or replacement.shape != source.shape
        or mask.shape != (count, height, width)
    ):
        raise ValueError("Exact bounded frame and binary mask array required")
    source, replacement, mask = (
        np.array(a, order="C", copy=True) for a in (source, replacement, mask)
    )
    if not mask.any():
        raise ValueError("No approved mask area")
    pin = material_digest(source, replacement, mask, ffmpeg_sha256)
    grant = (record.tenant_id, actor, record.id, record.version, p["plan_digest"], pin)
    if authorize(*grant) is not True:
        raise PermissionError("Frame export denied")
    with ffmpeg.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != ffmpeg_sha256:
            raise ValueError("FFmpeg pin mismatch")
    result = source.copy()
    result[mask] = replacement[mask]
    # Binary exact compositing; encoding is lossless and decoded bytes are checked.
    data = result.tobytes()
    base = [
        str(ffmpeg),
        "-hide_banner",
        "-loglevel",
        "error",
        "-nostdin",
        "-protocol_whitelist",
        "pipe",
        "-threads",
        "1",
    ]
    env = {"PATH": os.defpath}
    encoded = subprocess.run(
        [
            *base,
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{width}x{height}",
            "-framerate",
            str(fps),
            "-i",
            "pipe:0",
            "-map",
            "0:v:0",
            "-an",
            "-threads",
            "1",
            "-c:v",
            "ffv1",
            "-pix_fmt",
            "bgr0",
            "-f",
            "matroska",
            "pipe:1",
        ],
        input=data,
        capture_output=True,
        check=True,
        timeout=20,
        env=env,
    ).stdout
    if not 0 < len(encoded) <= MAX_RAW * 2:
        raise ValueError("Encoded clip byte limit")
    decoded = subprocess.run(
        [
            *base,
            "-f",
            "matroska",
            "-i",
            "pipe:0",
            "-map",
            "0:v:0",
            "-an",
            "-threads",
            "1",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ],
        input=encoded,
        capture_output=True,
        check=True,
        timeout=20,
        env=env,
    ).stdout
    if decoded != data:
        raise ValueError("Lossless frame verification failed")
    if authorize(*grant) is not True:
        raise PermissionError("Frame export revoked")
    return MaskedClip(encoded, hashlib.sha256(encoded).hexdigest(), count, fps, True)
