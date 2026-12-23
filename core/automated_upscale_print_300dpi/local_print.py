"""Optional local CPU print path: bicubic tiles, pixel feathering and LittleCMS.

This is not a neural upscaler, latent blending, denoising or a certified press proof.
"""

from __future__ import annotations

from hashlib import sha256
from io import BytesIO
from typing import Callable

import numpy as np
from PIL import Image, ImageCms

MAX_PIXELS = 12_000_000


def _axis(length: int, tile: int, overlap: int) -> list[tuple[int, int]]:
    stride = tile - overlap
    count = 1 + max(0, length - tile + stride - 1) // stride
    return [(i * stride, min(length, i * stride + tile)) for i in range(count)]


def _weights(start: int, end: int, length: int, overlap: int) -> np.ndarray:
    w = np.ones(end - start, dtype=np.float32)
    ramp = (0.5 - 0.5 * np.cos(np.pi * (np.arange(overlap) + 0.5) / overlap)).astype(
        np.float32
    )
    if start != 0:
        w[:overlap] = ramp
    if end != length:
        w[-overlap:] = ramp[::-1]
    return w


def render_print(
    *,
    tenant: str,
    asset: str,
    source: bytes,
    expected_source_sha256: str,
    cmyk_profile: bytes,
    expected_profile_sha256: str,
    scale: int,
    tile_size: int,
    overlap: int,
    authorize: Callable[[str, str, str, str], bool],
) -> tuple[bytes, dict[str, object]]:
    """Return CMYK TIFF at 300 DPI and a measured local render record."""
    sd = sha256(source).hexdigest()
    pd = sha256(cmyk_profile).hexdigest()
    if (
        not tenant
        or not asset
        or sd != expected_source_sha256
        or pd != expected_profile_sha256
        or not authorize(tenant, asset, sd, pd)
    ):
        raise PermissionError("source or print profile not authorized")
    if (
        scale not in {2, 4, 8}
        or not 64 <= tile_size <= 2048
        or not 8 <= overlap < tile_size // 2
        or not 1 <= len(source) <= 32 * 1024 * 1024
        or not 128 <= len(cmyk_profile) <= 8 * 1024 * 1024
    ):
        raise ValueError("invalid render bounds")
    with Image.open(BytesIO(source), formats=["PNG"]) as src:
        width, height = src.size
        tw, th = width * scale, height * scale
        if src.mode != "RGB" or tw * th > MAX_PIXELS or max(tw, th) > 8192:
            raise ValueError("only bounded opaque RGB PNG supported")
        # Input policy explicitly uses sRGB; reject embedded alternate profiles.
        if src.info.get("icc_profile"):
            raise ValueError("embedded source profile requires separate conversion")
        src.load()
        accum = np.zeros((th, tw, 3), dtype=np.float32)
        weights = np.zeros((th, tw), dtype=np.float32)
        max_overlap_delta = 0
        count = 0
        for y0, y1 in _axis(th, tile_size, overlap):
            for x0, x1 in _axis(tw, tile_size, overlap):
                area = src.resize(
                    (x1 - x0, y1 - y0),
                    Image.Resampling.BICUBIC,
                    box=(x0 / scale, y0 / scale, x1 / scale, y1 / scale),
                )
                pixels = np.asarray(area, dtype=np.float32)
                prior = weights[y0:y1, x0:x1]
                region = accum[y0:y1, x0:x1]
                shared = prior > 0
                if np.any(shared):
                    previous = np.rint(region[shared] / prior[shared, None])
                    max_overlap_delta = max(
                        max_overlap_delta,
                        int(np.max(np.abs(previous - pixels[shared]))),
                    )
                w = (
                    _weights(y0, y1, th, overlap)[:, None]
                    * _weights(x0, x1, tw, overlap)[None, :]
                )
                region += pixels * w[..., None]
                prior += w
                count += 1
        if np.any(weights <= 0):
            raise RuntimeError("uncovered output pixels")
        rgb = Image.fromarray(
            np.rint(accum / weights[..., None]).clip(0, 255).astype(np.uint8)
        )
    del accum, weights
    target = ImageCms.ImageCmsProfile(BytesIO(cmyk_profile))
    cmyk = ImageCms.profileToProfile(
        rgb,
        ImageCms.createProfile("sRGB"),
        target,
        renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
        outputMode="CMYK",
    )
    buf = BytesIO()
    cmyk.save(
        buf,
        format="TIFF",
        compression="tiff_deflate",
        dpi=(300, 300),
        icc_profile=cmyk_profile,
    )
    result = buf.getvalue()
    if not authorize(tenant, asset, sd, pd):
        raise PermissionError("print authorization changed")
    return result, {
        "source_sha256": sd,
        "profile_sha256": pd,
        "tiff_sha256": sha256(result).hexdigest(),
        "width": tw,
        "height": th,
        "dpi": 300,
        "tiles": count,
        "max_overlap_rgb_delta": max_overlap_delta,
        "method": "bicubic-pixel-feather-littlecms",
    }
