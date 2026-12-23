"""Opt-in native OpenEXR lossless half-float ACEScg frame export.

Input must already be scene-linear AP1. No implicit color conversion.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import tempfile
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Callable

# ACEScg AP1 primaries and ACES white point (x,y).
AP1 = (0.713, 0.293, 0.165, 0.830, 0.128, 0.044, 0.32168, 0.33767)
MAX_PIXELS = 8192 * 4320


@dataclass(frozen=True)
class FrameScope:
    tenant: str
    actor: str
    shot: str
    revision: int
    frame: int

    def __post_init__(self):
        if any(
            type(x) is not str or not 1 <= len(x) <= 128
            for x in (self.tenant, self.actor, self.shot)
        ):
            raise ValueError("invalid frame scope")
        if (
            type(self.revision) is not int
            or self.revision < 1
            or type(self.frame) is not int
            or not 0 <= self.frame < 2400
        ):
            raise ValueError("invalid frame revision or index")


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode()


def export_half_frame(
    scope: FrameScope,
    pixels,
    *,
    compression: str,
    source_digest: str,
    policy: Callable,
    receipt_key: bytes,
):
    """Returns (EXR bytes, authenticated provenance receipt) from approved AP1 half RGB(A).

    The trusted policy must authorize exact scope, source digest, compression and
    shape before encoding. Output is not uploaded or dispatched.
    """
    import numpy as np
    import OpenEXR

    if type(receipt_key) is not bytes or len(receipt_key) < 32:
        raise ValueError("weak receipt key")
    if compression not in {"ZIP", "PIZ"}:
        raise ValueError("only ZIP and PIZ are supported for lossless export")
    if (
        not isinstance(pixels, np.ndarray)
        or pixels.dtype != np.dtype("float16")
        or pixels.ndim != 3
        or pixels.shape[2] not in (3, 4)
        or not 1 <= pixels.shape[0] <= 4320
        or not 1 <= pixels.shape[1] <= 8192
        or pixels.shape[0] * pixels.shape[1] > MAX_PIXELS
    ):
        raise ValueError("expected bounded HxWxRGB(A) half-float AP1 frame")
    shape = tuple(map(int, pixels.shape))
    if (
        type(source_digest) is not str
        or len(source_digest) != 64
        or not source_digest.isascii()
    ):
        raise ValueError("invalid source digest")
    # Freeze a private contiguous source snapshot and bind shape/space into its digest.
    source = np.array(pixels, dtype="<f2", order="C", copy=True)
    if not np.isfinite(source).all():
        raise ValueError("nonfinite source pixels")
    digest = hashlib.sha256(
        _json({"space": "ACEScg", "shape": shape}) + source.tobytes()
    ).hexdigest()
    if not hmac.compare_digest(source_digest, digest):
        raise ValueError("source digest mismatch")
    if policy(scope, digest, compression, shape) is not True:
        raise PermissionError("frame export denied")
    names = "RGBA"[: shape[2]]
    channels = {
        name: np.ascontiguousarray(source[:, :, i]) for i, name in enumerate(names)
    }
    # Local scratch is required by the native file API; operator must select
    # appropriately protected storage. No network or remote URI is accepted.
    with tempfile.TemporaryDirectory(prefix="f62-exr-") as temp:
        path = Path(temp) / "frame.exr"
        header = {
            "compression": OpenEXR.ZIP_COMPRESSION
            if compression == "ZIP"
            else OpenEXR.PIZ_COMPRESSION,
            "type": OpenEXR.scanlineimage,
            "chromaticities": AP1,
        }
        with OpenEXR.File(header, channels) as exr:
            exr.write(str(path))
        if path.stat().st_size > source.nbytes * 2 + 1024 * 1024:
            raise ValueError("encoded artifact exceeds budget")
        with OpenEXR.File(str(path), separate_channels=True) as exr:
            if exr.header()["compression"] != header["compression"]:
                raise ValueError("compression mismatch")
            decoded = exr.channels()
            if set(decoded) != set(names):
                raise ValueError("channel layout changed")
            for i, name in enumerate(names):
                values = decoded[name].pixels
                if (
                    values.shape != shape[:2]
                    or values.dtype != np.float16
                    or not np.array_equal(
                        values.view(np.uint16), source[:, :, i].view(np.uint16)
                    )
                ):
                    raise ValueError("lossless round-trip failed")
            if not np.allclose(exr.header()["chromaticities"], AP1, rtol=0, atol=1e-7):
                raise ValueError("ACEScg color metadata mismatch")
        artifact = path.read_bytes()
    if policy(scope, digest, compression, shape) is not True:
        raise PermissionError("frame export denied")
    receipt = {
        "scope": asdict(scope),
        "source_sha256": digest,
        "artifact_sha256": hashlib.sha256(artifact).hexdigest(),
        "shape": list(shape),
        "channels": names,
        "color_space": "ACEScg",
        "compression": compression,
        "pixel_type": "HALF",
        "artifact_bytes": len(artifact),
        "codec": str(OpenEXR.__version__),
    }
    receipt["hmac_sha256"] = hmac.new(
        receipt_key, _json(receipt), hashlib.sha256
    ).hexdigest()
    return artifact, receipt
