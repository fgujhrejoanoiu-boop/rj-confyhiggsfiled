from hashlib import sha256
from io import BytesIO
from pathlib import Path
import os

import numpy as np
from PIL import Image, ImageCms
import pytest

from core.automated_upscale_print_300dpi.local_print import render_print


def image_bytes(width, height):
    yy, xx = np.indices((height, width))
    arr = np.stack((xx % 256, yy % 256, (xx + yy) % 256), axis=-1).astype("uint8")
    buf = BytesIO()
    Image.fromarray(arr).save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture
def profile():
    # Real fixture chosen by the local operator; no profile is shipped in this repo.
    return Path(os.environ["R17_F73_TEST_CMYK_PROFILE"]).read_bytes()


def render(source, profile, **kwargs):
    opts = dict(
        tenant="a",
        asset="asset",
        source=source,
        expected_source_sha256=sha256(source).hexdigest(),
        cmyk_profile=profile,
        expected_profile_sha256=sha256(profile).hexdigest(),
        scale=4,
        tile_size=128,
        overlap=16,
        authorize=lambda *x: True,
    )
    return render_print(**(opts | kwargs))


def test_real_tiled_profile_conversion(profile):
    source = image_bytes(73, 53)
    data, proof = render(source, profile)
    with Image.open(BytesIO(data)) as actual, Image.open(BytesIO(source)) as original:
        reference = ImageCms.profileToProfile(
            original.resize((292, 212), Image.Resampling.BICUBIC),
            ImageCms.createProfile("sRGB"),
            ImageCms.ImageCmsProfile(BytesIO(profile)),
            renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
            outputMode="CMYK",
        )
        assert actual.mode == "CMYK"
        assert actual.info["dpi"] == (300.0, 300.0)
        assert actual.info["icc_profile"] == profile
        assert np.array_equal(np.asarray(actual), np.asarray(reference))
    assert proof["max_overlap_rgb_delta"] == 0
    assert proof["tiles"] == 6
    assert proof["tiff_sha256"] == sha256(data).hexdigest()


def test_8k_width_actual_tiff(profile):
    data, proof = render(image_bytes(2048, 256), profile, tile_size=1024, overlap=128)
    assert proof["width"] == 8192 and proof["height"] == 1024
    assert proof["max_overlap_rgb_delta"] == 0
    with Image.open(BytesIO(data)) as im:
        im.load()
        assert im.size == (8192, 1024) and im.mode == "CMYK"
        assert im.info["dpi"] == (300.0, 300.0)
        assert im.info["icc_profile"] == profile


def test_deny_changed_source_profile_and_policy(profile):
    source = image_bytes(73, 53)
    for kw in (
        {"expected_source_sha256": "0" * 64},
        {"expected_profile_sha256": "0" * 64},
        {"authorize": lambda *_: False},
    ):
        with pytest.raises(PermissionError):
            render(source, profile, **kw)
    answers = iter([True, False])
    with pytest.raises(PermissionError):
        render(source, profile, authorize=lambda *_: next(answers))
    with pytest.raises(ValueError):
        render(source, profile, overlap=64)
