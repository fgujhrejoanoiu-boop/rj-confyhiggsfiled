from dataclasses import replace
import hashlib
import json
from pathlib import Path
import subprocess
from time import perf_counter
import numpy as np
import pytest

from core.video_inpaint_paintout.masked_frame_export import (
    export_masked_frames,
    material_digest,
)
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_adapter import (
    VideoInpaintPaintoutAdapter,
)
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_schema import (
    VideoInpaintPaintoutCreateRequest,
)
from core.r17_platform.db import StoredRecord


def test_actual_two_frame_lossless_composite():
    adapter = VideoInpaintPaintoutAdapter(signing_secret=b"fixture")
    p, _, _ = adapter.evaluate(
        tenant_id="a",
        req=VideoInpaintPaintoutCreateRequest(
            clip_id="synthetic",
            resolution="720p",
            duration_sec=2 / 12,
            fps=12,
            keyframe_indices=[0, 1],
            inpaint_target="colored square",
        ),
    )
    rec = StoredRecord(
        id="plan",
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
    source = np.full((2, 720, 1280, 3), 45, dtype=np.uint8)
    source[0, 15:30, 15:30] = 200
    source[1, 20:35, 20:35] = 210
    mask = np.zeros((2, 720, 1280), dtype=bool)
    mask[0, 15:30, 15:30] = True
    mask[1, 20:35, 20:35] = True
    replacement = np.full_like(source, 90)
    binary = Path("/usr/bin/ffmpeg")
    pin = hashlib.sha256(binary.read_bytes()).hexdigest()
    material = material_digest(source, replacement, mask, pin)

    def policy(*grant):
        return grant == ("a", "alice", "plan", 1, p["plan_digest"], material)

    kw = dict(
        actor="alice",
        adapter=adapter,
        source=source,
        replacement=replacement,
        mask=mask,
        ffmpeg=binary,
        ffmpeg_sha256=pin,
        authorize=policy,
    )
    start = perf_counter()
    out = export_masked_frames(rec, **kw)
    elapsed = (perf_counter() - start) * 1000
    raw = subprocess.check_output(
        [
            str(binary),
            "-v",
            "error",
            "-f",
            "matroska",
            "-i",
            "pipe:0",
            "-threads",
            "1",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ],
        input=out.data,
        timeout=20,
    )
    decoded = np.frombuffer(raw, dtype=np.uint8).reshape(source.shape)
    assert np.array_equal(decoded[~mask], source[~mask]) and np.array_equal(
        decoded[mask], replacement[mask]
    )
    assert out.frame_count == 2 and out.fps == 12 and out.outside_mask_preserved
    probe = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-f",
                "matroska",
                "-show_streams",
                "-show_frames",
                "-of",
                "json",
                "pipe:0",
            ],
            input=out.data,
            timeout=20,
        )
    )
    assert probe["streams"][0]["codec_name"] == "ffv1"
    assert probe["streams"][0]["r_frame_rate"] == "12/1"
    assert len(probe["frames"]) == 2
    assert float(probe["frames"][0]["pts_time"]) == 0.0
    assert float(probe["frames"][1]["pts_time"]) == pytest.approx(1 / 12, abs=0.001)

    assert hashlib.sha256(out.data).hexdigest() == out.sha256
    with pytest.raises(PermissionError):
        export_masked_frames(rec, **{**kw, "actor": "bob"})
    with pytest.raises(ValueError, match="bounded"):
        export_masked_frames(rec, **{**kw, "source": source[:1]})
    with pytest.raises(PermissionError):
        export_masked_frames(replace(rec, version=2), **kw)
    states = iter([True, False])
    with pytest.raises(PermissionError, match="revoked"):
        export_masked_frames(rec, **{**kw, "authorize": lambda *_: next(states)})
    print(f"ffv1_bytes={len(out.data)} local_roundtrip_ms={elapsed:.3f}")  # noqa: T201
