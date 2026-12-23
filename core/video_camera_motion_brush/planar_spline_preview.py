"""Optional bounded planar camera preview, not CameraCtrl or MotionCtrl inference."""

from __future__ import annotations

from hashlib import sha256
from typing import Callable

import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator


def render_preview(
    *,
    tenant: str,
    shot: str,
    source_png: bytes,
    source_sha256: str,
    keyframes: tuple[tuple[int, float, float], ...],
    authorize: Callable[[str, str, str, tuple[tuple[int, float, float], ...]], bool],
) -> tuple[tuple[bytes, ...], dict[str, object]]:
    """Render 2D pixel translations and measure actual sparse feature motion."""
    digest = sha256(source_png).hexdigest()
    if (
        not tenant
        or not shot
        or digest != source_sha256
        or not authorize(tenant, shot, digest, keyframes)
    ):
        raise PermissionError("preview source or trajectory not approved")
    if (
        not 1 <= len(source_png) <= 2 * 1024 * 1024
        or source_png[:8] != b"\x89PNG\r\n\x1a\n"
    ):
        raise ValueError("bounded PNG required")
    if len(source_png) < 33 or source_png[12:16] != b"IHDR":
        raise ValueError("invalid PNG header")
    width = int.from_bytes(source_png[16:20], "big")
    height = int.from_bytes(source_png[20:24], "big")
    if not 32 <= width <= 512 or not 32 <= height <= 512:
        raise ValueError("image dimensions exceed preview limits")
    if (
        not 2 <= len(keyframes) <= 32
        or keyframes[0][0] != 0
        or not 1 <= keyframes[-1][0] <= 120
    ):
        raise ValueError("invalid frame span")
    if any(
        type(f) is not int
        or not np.isfinite([x, y]).all()
        or abs(x) > width / 8
        or abs(y) > height / 8
        for f, x, y in keyframes
    ):
        raise ValueError("invalid translation")
    if any(a[0] >= b[0] for a, b in zip(keyframes, keyframes[1:])):
        raise ValueError("keyframes must strictly increase")
    image = cv2.imdecode(np.frombuffer(source_png, np.uint8), cv2.IMREAD_COLOR)
    if image is None or image.shape != (height, width, 3):
        raise ValueError("invalid PNG raster")
    knots = np.array(keyframes, dtype=np.float64)
    samples = PchipInterpolator(knots[:, 0], knots[:, 1:], axis=0)(
        np.arange(keyframes[-1][0] + 1)
    )
    if np.max(np.abs(np.diff(samples, axis=0))) > 8:
        raise ValueError("inter-frame motion exceeds preview bound")
    frames = []
    prior_gray = None
    measured = []
    tracked = []
    for dx, dy in samples:
        affine = np.array([[1, 0, dx], [0, 1, dy]], dtype=np.float64)
        frame = cv2.warpAffine(
            image,
            affine,
            (width, height),
            flags=cv2.INTER_LINEAR,
            borderMode=cv2.BORDER_REFLECT_101,
        )
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        if prior_gray is not None:
            margin = min(width, height) // 8
            mask = np.zeros_like(gray)
            mask[margin:-margin, margin:-margin] = 255
            pts = cv2.goodFeaturesToTrack(
                prior_gray, maxCorners=200, qualityLevel=0.02, minDistance=5, mask=mask
            )
            if pts is None:
                raise ValueError("insufficient texture to measure optical flow")
            nxt, status, _ = cv2.calcOpticalFlowPyrLK(prior_gray, gray, pts, None)
            if nxt is None or status is None:
                raise ValueError("optical flow unavailable")
            good = status.ravel() == 1
            if np.count_nonzero(good) < 8:
                raise ValueError("insufficient optical-flow tracks")
            delta = (nxt[good] - pts[good]).reshape(-1, 2)
            measured.append(np.median(delta, axis=0))
            tracked.append(int(np.count_nonzero(good)))
        ok, png = cv2.imencode(".png", frame)
        if not ok:
            raise RuntimeError("encoding failed")
        frames.append(png.tobytes())
        prior_gray = gray
    errors = np.linalg.norm(np.asarray(measured) - np.diff(samples, axis=0), axis=1)
    if not authorize(tenant, shot, digest, keyframes):
        raise PermissionError("preview authorization changed")
    return tuple(frames), {
        "source_sha256": digest,
        "frame_count": len(frames),
        "frame_sha256": [sha256(f).hexdigest() for f in frames],
        "samples_xy": samples.tolist(),
        "median_translation_error_px": float(np.median(errors)),
        "max_translation_error_px": float(np.max(errors)),
        "min_tracked_points": min(tracked),
        "scope": "planar-pchip-preview-lk-measurement",
    }
