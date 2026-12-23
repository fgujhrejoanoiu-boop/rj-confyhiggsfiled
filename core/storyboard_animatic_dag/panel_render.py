"""Optional deterministic FFV1 animatic from approved static storyboard panels."""

from __future__ import annotations

from dataclasses import asdict, dataclass
import hashlib
import hmac
import io
import json
from pathlib import Path
import subprocess
from typing import Callable

from .automated_storyboard_to_animatic_dag_adapter import build_timeline
from .automated_storyboard_to_animatic_dag_schema import ShotDurationItem


@dataclass(frozen=True)
class RenderScope:
    tenant: str
    actor: str
    project: str
    revision: int
    script_reference: str

    def __post_init__(self):
        if any(
            type(x) is not str or not 1 <= len(x) <= 128
            for x in (self.tenant, self.actor, self.project, self.script_reference)
        ):
            raise ValueError("invalid render scope")
        if type(self.revision) is not int or self.revision < 1:
            raise ValueError("invalid render revision")


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode()


def render_approved_panels(
    scope: RenderScope,
    *,
    shots: list[ShotDurationItem],
    panels: dict[str, bytes],
    fps: int,
    width: int,
    height: int,
    executable: Path,
    executable_sha256: str,
    policy: Callable,
    receipt_key: bytes,
):
    """No script payload or model dispatch; only static, precomputed RGB PNG panels.

    Policy must resolve the NDA-locked script reference and authorize exact
    project revision, timeline, panel hashes, output profile and encoder runtime.
    """
    if type(receipt_key) is not bytes or len(receipt_key) < 32:
        raise ValueError("weak receipt key")
    if type(fps) is not int or fps not in {10, 20, 25, 50}:
        raise ValueError("unsupported exact millisecond frame rate")
    if (
        type(width) is not int
        or type(height) is not int
        or not 16 <= width <= 1280
        or not 16 <= height <= 720
    ):
        raise ValueError("invalid panel dimensions")
    if type(shots) is not list or not 1 <= len(shots) <= 48:
        raise ValueError("invalid shots")
    approved_shots = [
        ShotDurationItem.model_validate(
            item.model_dump() if isinstance(item, ShotDurationItem) else item
        )
        for item in shots
    ]
    ids = [shot.shot_id for shot in approved_shots]
    if len(set(ids)) != len(ids) or type(panels) is not dict or set(ids) != set(panels):
        raise ValueError("panel/shot mismatch")
    panels = dict(panels)  # freeze caller mapping before computing the approval digest
    if any(shot.camera_motion != "static" for shot in approved_shots):
        raise ValueError("motion requires a separate approved video renderer")
    result = build_timeline(approved_shots)
    timeline = result["timeline"]
    for shot in timeline:
        if shot["start_ms"] * fps % 1000 or shot["end_ms"] * fps % 1000:
            raise ValueError("shot boundary is not aligned to chosen frame rate")
        shot["start_frame"] = shot["start_ms"] * fps // 1000
        shot["end_frame"] = shot["end_ms"] * fps // 1000
    frames = timeline[-1]["end_frame"]
    if frames > 2400 or frames * width * height * 3 > 128 * 1024**2:
        raise ValueError("animatic exceeds local frame budget")
    if any(
        type(value) is not bytes or not 1 <= len(value) <= 4 * 1024**2
        for value in panels.values()
    ):
        raise ValueError("invalid panel bytes")
    if sum(map(len, panels.values())) > 32 * 1024**2:
        raise ValueError("panel budget exceeded")
    exe = Path(executable).resolve(strict=True)
    with exe.open("rb") as binary:
        digest = hashlib.file_digest(binary, "sha256").hexdigest()
    if (
        type(executable_sha256) is not str
        or not executable_sha256.isascii()
        or not hmac.compare_digest(digest, executable_sha256)
    ):
        raise ValueError("encoder runtime mismatch")
    manifest = {
        "scope": asdict(scope),
        "timeline": [dict(x) for x in timeline],
        "panel_sha256": {key: hashlib.sha256(panels[key]).hexdigest() for key in ids},
        "fps": fps,
        "width": width,
        "height": height,
        "frames": frames,
        "encoder_sha256": digest,
        "format": "matroska-ffv1",
    }
    manifest_digest = hashlib.sha256(_json(manifest)).hexdigest()
    if policy(scope, manifest_digest) is not True:
        raise PermissionError("NDA/render policy denied")
    from PIL import Image

    buffer = bytearray()
    for shot in timeline:
        with Image.open(io.BytesIO(panels[shot["shot_id"]])) as image:
            if (
                image.format != "PNG"
                or image.mode != "RGB"
                or image.size != (width, height)
                or getattr(image, "n_frames", 1) != 1
            ):
                raise ValueError("expected single exact-size opaque RGB PNG")
            raw = image.tobytes()
        count = shot["end_frame"] - shot["start_frame"]
        buffer.extend(raw * count)
    command = [
        str(exe),
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-threads",
        "1",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgb24",
        "-video_size",
        f"{width}x{height}",
        "-framerate",
        str(fps),
        "-i",
        "pipe:0",
        "-map",
        "0:v:0",
        "-an",
        "-map_metadata",
        "-1",
        "-c:v",
        "ffv1",
        "-pix_fmt",
        "bgr0",
        "-threads",
        "1",
        "-f",
        "matroska",
        "pipe:1",
    ]
    output = subprocess.run(
        command,
        input=buffer,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        timeout=60,
        check=True,
    ).stdout
    if not output.startswith(b"\x1aE\xdf\xa3") or len(output) > len(buffer) + 1024**2:
        raise ValueError("unexpected animatic artifact")
    if policy(scope, manifest_digest) is not True:
        raise PermissionError("NDA/render policy denied")
    receipt = {
        "manifest_sha256": manifest_digest,
        "artifact_sha256": hashlib.sha256(output).hexdigest(),
        "frames": frames,
        "fps": fps,
        "duration_ms": result["duration_ms"],
        "bytes": len(output),
        "format": "matroska-ffv1",
        "scope": asdict(scope),
    }
    receipt["hmac_sha256"] = hmac.new(
        receipt_key, _json(receipt), hashlib.sha256
    ).hexdigest()
    # Do not return internal script reference in public API; receipt is for trusted worker.
    return output, receipt
