"""Native FFmpeg and Pillow regression for actual static animatic output."""

import hashlib
import io
import json
import subprocess
from pathlib import Path

from PIL import Image
import pytest

from core.storyboard_animatic_dag.automated_storyboard_to_animatic_dag_schema import (
    ShotDurationItem,
)
from core.storyboard_animatic_dag.panel_render import (
    RenderScope,
    render_approved_panels,
)

SCOPE = RenderScope("tenant", "artist", "project", 1, "nda-script-v1")
EXE = Path("/usr/bin/ffmpeg")


def fixture():
    shots = []
    panels = {}
    colors = []
    for i in range(12):
        sid = f"s{i:02}"
        color = (i * 20, 255 - i * 20, i * 11)
        colors.append(color)
        b = io.BytesIO()
        Image.new("RGB", (64, 48), color).save(b, format="PNG")
        shots.append(ShotDurationItem(shot_id=sid, duration_sec=0.6 if i % 2 else 0.8))
        panels[sid] = b.getvalue()
    return shots, panels, colors


def args(shots, panels):
    return dict(
        shots=shots,
        panels=panels,
        fps=25,
        width=64,
        height=48,
        executable=EXE,
        executable_sha256=hashlib.sha256(EXE.read_bytes()).hexdigest(),
        policy=lambda s, d: s == SCOPE and len(d) == 64,
        receipt_key=b"x" * 32,
    )


def test_native_12_shot_animatic(tmp_path):
    shots, panels, colors = fixture()
    observed = []

    def policy(scope, digest):
        observed.append(digest)
        return scope == SCOPE

    artifact, receipt = render_approved_panels(
        SCOPE, **(args(shots, panels) | {"policy": policy})
    )
    assert observed[0] == observed[1] == receipt["manifest_sha256"]
    assert receipt["duration_ms"] == 8400 and receipt["frames"] == 210
    assert receipt["artifact_sha256"] == hashlib.sha256(artifact).hexdigest()
    video = tmp_path / "animatic.mkv"
    video.write_bytes(artifact)
    info = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v",
                "-show_frames",
                "-show_streams",
                "-of",
                "json",
                str(video),
            ]
        )
    )
    stream = info["streams"][0]
    assert (
        stream["codec_name"] == "ffv1"
        and stream["width"] == 64
        and stream["height"] == 48
    )
    assert len(info["frames"]) == 210
    assert [round(float(f["pts_time"]) * 1000) for f in info["frames"]] == list(
        range(0, 8400, 40)
    )
    decoded = subprocess.check_output(
        [
            str(EXE),
            "-v",
            "error",
            "-i",
            str(video),
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ]
    )
    expected = b"".join(
        bytes(color) * (64 * 48) * (20 if i % 2 == 0 else 15)
        for i, color in enumerate(colors)
    )
    assert decoded == expected


def test_invalid_or_revoked_panel_plan():
    shots, panels, _ = fixture()
    original = args(shots, panels)
    with pytest.raises(ValueError):
        render_approved_panels(SCOPE, **(original | {"executable_sha256": "0" * 64}))
    with pytest.raises(ValueError):
        render_approved_panels(SCOPE, **(original | {"panels": {}}))
    bad = shots.copy()
    bad[0] = ShotDurationItem(shot_id=bad[0].shot_id, duration_sec=0.501)
    with pytest.raises(ValueError):
        render_approved_panels(SCOPE, **(original | {"shots": bad}))
    bad[0] = ShotDurationItem(
        shot_id=bad[0].shot_id, duration_sec=0.8, camera_motion="orbit"
    )
    with pytest.raises(ValueError):
        render_approved_panels(SCOPE, **(original | {"shots": bad}))
    with pytest.raises(PermissionError):
        render_approved_panels(SCOPE, **(original | {"policy": lambda *_: False}))
    checks = iter([True, False])
    with pytest.raises(PermissionError):
        render_approved_panels(
            SCOPE, **(original | {"policy": lambda *_: next(checks)})
        )


def test_panel_and_pacing_changes_require_fresh_approval():
    shots, panels, _ = fixture()
    original = args(shots, panels)
    _, receipt = render_approved_panels(SCOPE, **original)
    approved = receipt["manifest_sha256"]

    def policy(scope, digest):
        return scope == SCOPE and digest == approved

    changed = dict(panels)
    b = io.BytesIO()
    Image.new("RGB", (64, 48), (255, 0, 0)).save(b, format="PNG")
    changed[shots[0].shot_id] = b.getvalue()
    with pytest.raises(PermissionError):
        render_approved_panels(
            SCOPE, **(original | {"panels": changed, "policy": policy})
        )
    altered = shots.copy()
    altered[0] = ShotDurationItem(shot_id=shots[0].shot_id, duration_sec=1.0)
    with pytest.raises(PermissionError):
        render_approved_panels(
            SCOPE, **(original | {"shots": altered, "policy": policy})
        )
