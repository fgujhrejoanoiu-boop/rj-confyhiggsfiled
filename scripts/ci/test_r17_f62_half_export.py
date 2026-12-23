"""Native, optional OpenEXR 3.5.5 + NumPy tests."""

import hashlib
import hmac
import json
import numpy as np
import OpenEXR
import pytest

from core.openexr_acescg_output.half_export import AP1, FrameScope, export_half_frame


def digest(pixels):
    header = json.dumps(
        {"space": "ACEScg", "shape": list(pixels.shape)},
        sort_keys=True,
        separators=(",", ":"),
    ).encode()
    return hashlib.sha256(
        header + np.asarray(pixels, dtype="<f2", order="C").tobytes()
    ).hexdigest()


@pytest.mark.parametrize("compression", ["ZIP", "PIZ"])
def test_native_half_acescg(tmp_path, compression):
    # Scene-linear negative, HDR, signed zero and 16-bit ramp; no display conversion.
    pixels = np.zeros((32, 64, 4), dtype=np.float16)
    pixels[:, :, 0] = np.linspace(-0.25, 4, 64, dtype=np.float16)
    pixels[:, :, 1] = np.float16(0.18)
    pixels[:, :, 2] = np.float16(-0.0)
    pixels[:, :, 3] = 1
    scope = FrameScope("tenant", "actor", "shot", 2, 0)
    key = b"k" * 32
    source = digest(pixels)
    artifact, receipt = export_half_frame(
        scope,
        pixels,
        compression=compression,
        source_digest=source,
        receipt_key=key,
        policy=lambda s, d, c, shape: s == scope and d == source and c == compression,
    )
    path = tmp_path / "native.exr"
    path.write_bytes(artifact)
    with OpenEXR.File(str(path), separate_channels=True) as file:
        assert file.header()["compression"] == getattr(
            OpenEXR, compression + "_COMPRESSION"
        )
        assert np.allclose(file.header()["chromaticities"], AP1, rtol=0, atol=1e-7)
        for i, name in enumerate("RGBA"):
            assert file.channels()[name].pixels.dtype == np.float16
            np.testing.assert_array_equal(
                file.channels()[name].pixels.view(np.uint16),
                pixels[:, :, i].view(np.uint16),
            )
    assert receipt["artifact_sha256"] == hashlib.sha256(artifact).hexdigest()
    signature = receipt.pop("hmac_sha256")
    assert hmac.compare_digest(
        signature,
        hmac.new(
            key,
            json.dumps(receipt, sort_keys=True, separators=(",", ":")).encode(),
            hashlib.sha256,
        ).hexdigest(),
    )


def test_invalid_or_revoked_input():
    pixels = np.ones((4, 4, 3), dtype=np.float16)
    scope = FrameScope("tenant", "actor", "shot", 2, 0)
    args = {
        "compression": "ZIP",
        "source_digest": digest(pixels),
        "receipt_key": b"k" * 32,
        "policy": lambda *_: True,
    }
    with pytest.raises(ValueError):
        export_half_frame(scope, pixels, **(args | {"compression": "DWAA"}))
    with pytest.raises(ValueError):
        export_half_frame(scope, pixels, **(args | {"source_digest": "0" * 64}))
    with pytest.raises(ValueError):
        export_half_frame(scope, pixels.astype(np.float32), **args)
    with pytest.raises(PermissionError):
        export_half_frame(scope, pixels, **(args | {"policy": lambda *_: False}))
    calls = iter([True, False])
    with pytest.raises(PermissionError):
        export_half_frame(scope, pixels, **(args | {"policy": lambda *_: next(calls)}))
    pixels[0, 0, 0] = np.inf
    with pytest.raises(ValueError):
        export_half_frame(scope, pixels, **(args | {"source_digest": digest(pixels)}))


def test_real_4k_half_rgb_roundtrip(tmp_path):
    pixels = np.empty((2160, 3840, 3), dtype=np.float16)
    pixels[:, :, 0] = np.linspace(-0.125, 8.0, 3840, dtype=np.float16)
    pixels[:, :, 1] = np.linspace(0.0, 1.0, 2160, dtype=np.float16)[:, None]
    pixels[:, :, 2] = np.float16(0.18)
    scope = FrameScope("tenant", "actor", "shot", 1, 12)
    artifact, receipt = export_half_frame(
        scope,
        pixels,
        compression="ZIP",
        source_digest=digest(pixels),
        policy=lambda *_: True,
        receipt_key=b"x" * 32,
    )
    path = tmp_path / "uhd.exr"
    path.write_bytes(artifact)
    with OpenEXR.File(str(path), separate_channels=True) as file:
        assert file.header()["compression"] == OpenEXR.ZIP_COMPRESSION
        for i, name in enumerate("RGB"):
            np.testing.assert_array_equal(
                file.channels()[name].pixels.view(np.uint16),
                pixels[:, :, i].view(np.uint16),
            )
    assert receipt["shape"] == [2160, 3840, 3]
    assert len(artifact) < pixels.nbytes
