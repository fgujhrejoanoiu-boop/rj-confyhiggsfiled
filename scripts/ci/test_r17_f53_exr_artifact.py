from dataclasses import replace
import hashlib
import io
from time import perf_counter
import numpy as np
from PIL import Image
import OpenEXR
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core.asset_slot_bridge.exr_artifact import transcode_png_to_exr
from core.asset_slot_bridge.unified_r09_r23_asset_slot_bridge_adapter import (
    AssetSlotBridgeAdapter,
)
from core.asset_slot_bridge.unified_r09_r23_asset_slot_bridge_schema import (
    AssetSlotBridgeCreateRequest,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json


def test_actual_linear_rgb_exr_and_artifact_signature(tmp_path):
    out = io.BytesIO()
    Image.new("RGB", (32, 16), (128, 64, 255)).save(out, format="PNG")
    asset = out.getvalue()
    p, _, _ = AssetSlotBridgeAdapter(signing_secret=b"fixture").evaluate(
        tenant_id="a",
        req=AssetSlotBridgeCreateRequest(
            project_id="fixture",
            slot_key="hero",
            source_asset_uri="r2://fixture-bucket/still.png",
        ),
    )
    rec = StoredRecord(
        id="preview",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="preview",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    key = Ed25519PrivateKey.generate()
    asset_sha = hashlib.sha256(asset).hexdigest()
    key_pin = hashlib.sha256(key.public_key().public_bytes_raw()).hexdigest()

    def policy(*grant):
        return grant == (
            "a",
            "alice",
            "preview",
            1,
            p["proposal_digest"],
            asset_sha,
            key_pin,
            "srgb-rgb8-to-linear-rec709",
        )

    kw = dict(actor="alice", asset=asset, producer_key=key, authorize=policy)
    start = perf_counter()
    artifact = transcode_png_to_exr(rec, **kw)
    elapsed = (perf_counter() - start) * 1000
    key.public_key().verify(
        artifact.signature, canonical_json(artifact.receipt).encode()
    )
    assert (
        artifact.receipt["artifact_sha256"] == hashlib.sha256(artifact.data).hexdigest()
    )
    assert (
        artifact.data[:4] == b"\x76\x2f\x31\x01"
        and not artifact.receipt["delivery_attempted"]
    )
    path = tmp_path / "verified.exr"
    path.write_bytes(artifact.data)
    with OpenEXR.File(str(path), separate_channels=True) as exr:
        channels = exr.channels()
        assert set(channels) == {"R", "G", "B"}
        assert channels["R"].pixels.shape == (16, 32)
        np.testing.assert_allclose(channels["R"].pixels, 0.2158605, rtol=1e-6)
        np.testing.assert_allclose(channels["G"].pixels, 0.05126946, rtol=1e-6)
        np.testing.assert_allclose(channels["B"].pixels, 1.0, rtol=1e-6)
    for changed in (
        {"actor": "bob"},
        {"asset": asset + b"x"},
        {"producer_key": Ed25519PrivateKey.generate()},
    ):
        with pytest.raises(PermissionError):
            transcode_png_to_exr(rec, **{**kw, **changed})
    with pytest.raises(PermissionError):
        transcode_png_to_exr(replace(rec, status="archived"), **kw)
    rgba = io.BytesIO()
    Image.new("RGBA", (32, 16), (128, 64, 255, 0)).save(rgba, format="PNG")
    with pytest.raises(ValueError, match="RGB8"):
        transcode_png_to_exr(
            rec, **{**kw, "asset": rgba.getvalue(), "authorize": lambda *_: True}
        )
    decisions = iter([True, False])
    with pytest.raises(PermissionError, match="release"):
        transcode_png_to_exr(rec, **{**kw, "authorize": lambda *_: next(decisions)})
    print(f"exr_bytes={len(artifact.data)} local_ms={elapsed:.3f}")  # noqa: T201
