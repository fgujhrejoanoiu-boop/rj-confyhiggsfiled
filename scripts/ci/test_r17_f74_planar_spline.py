from hashlib import sha256

import cv2
import numpy as np
import pytest

from core.video_camera_motion_brush.planar_spline_preview import render_preview


def source(texture=True):
    rng = np.random.default_rng(42)
    data = (
        rng.integers(0, 256, (128, 160, 3), dtype=np.uint8)
        if texture
        else np.zeros((128, 160, 3), np.uint8)
    )
    return cv2.imencode(".png", data)[1].tobytes()


def render(data, **kw):
    args = dict(
        tenant="a",
        shot="shot",
        source_png=data,
        source_sha256=sha256(data).hexdigest(),
        keyframes=((0, 0.0, 0.0), (4, 6.0, 1.0), (8, 8.0, 5.0), (12, 12.0, 6.0)),
        authorize=lambda *_: True,
    )
    return render_preview(**(args | kw))


def test_actual_preview_and_optical_flow():
    data = source()
    frames, report = render(data)
    assert len(frames) == 13
    assert report["samples_xy"][4] == [6.0, 1.0]
    assert report["samples_xy"][8] == [8.0, 5.0]
    assert report["samples_xy"][-1] == [12.0, 6.0]
    assert report["min_tracked_points"] >= 8
    assert report["max_translation_error_px"] < 0.35
    assert report["frame_sha256"] == [sha256(f).hexdigest() for f in frames]
    first = cv2.imdecode(np.frombuffer(frames[0], np.uint8), cv2.IMREAD_COLOR)
    last = cv2.imdecode(np.frombuffer(frames[-1], np.uint8), cv2.IMREAD_COLOR)
    assert np.array_equal(first[20:90, 20:120], last[26:96, 32:132])


def test_invalid_scope_and_revoked_policy():
    data = source()
    with pytest.raises(PermissionError):
        render(data, source_sha256="0" * 64)
    with pytest.raises(PermissionError):
        render(data, authorize=lambda *_: False)
    answers = iter([True, False])
    with pytest.raises(PermissionError):
        render(data, authorize=lambda *_: next(answers))
    with pytest.raises(ValueError):
        render(data, keyframes=((0, 0.0, 0.0), (0, 1.0, 1.0)))


def test_unmeasurable_scene_rejected():
    with pytest.raises(ValueError, match="texture"):
        render(source(False))
