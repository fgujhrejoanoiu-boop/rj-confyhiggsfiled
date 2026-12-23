"""Opt-in local conversion from authorized sRGB PNG bytes to linear RGB OpenEXR."""

from dataclasses import dataclass
import hashlib
import io
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Callable

import numpy as np
from PIL import Image
import OpenEXR
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


@dataclass(frozen=True)
class ExrArtifact:
    data: bytes
    receipt: dict
    signature: bytes


def transcode_png_to_exr(
    record: StoredRecord,
    *,
    actor: str,
    asset: bytes,
    producer_key: Ed25519PrivateKey,
    authorize: Callable[[str, str, str, int, str, str, str, str], bool],
) -> ExrArtifact:
    """Current policy must approve exact project/slot, trusted sRGB origin and bytes.

    No URI resolution, fetch, upload, network notification or timeline update.
    """
    p = record.payload
    if (
        record.status != "preview"
        or p.get("evidence_scope") != "local_preview"
        or p.get("source_format") != "png"
        or p.get("transcode_target") != "exr"
        or not actor
    ):
        raise PermissionError("Current PNG-to-EXR proposal required")
    manifest = {
        k: p[k]
        for k in (
            "project_id",
            "target_app",
            "slot_key",
            "source_asset_uri",
            "source_format",
            "transcode_target",
            "requested_r22_acl_scope",
        )
    }
    manifest["tenant_id"] = record.tenant_id
    pin = sha256_hex(canonical_json(manifest))
    if (
        pin != p.get("proposal_digest")
        or type(asset) is not bytes
        or not 0 < len(asset) <= 8 * 1024 * 1024
    ):
        raise ValueError("Invalid proposal or PNG byte scope")
    asset_sha = hashlib.sha256(asset).hexdigest()
    key_pin = hashlib.sha256(producer_key.public_key().public_bytes_raw()).hexdigest()
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        pin,
        asset_sha,
        key_pin,
        "srgb-rgb8-to-linear-rec709",
    )
    if authorize(*grant) is not True:
        raise PermissionError("Slot transcode denied")
    if (
        len(asset) < 33
        or asset[:8] != b"\x89PNG\r\n\x1a\n"
        or asset[12:16] != b"IHDR"
        or asset[24:26] != b"\x08\x02"
    ):
        raise ValueError("Only RGB8 PNG encoding is accepted")
    with Image.open(io.BytesIO(asset), formats=["PNG"]) as image:
        if (
            image.width * image.height > 1024 * 1024
            or image.mode != "RGB"
            or getattr(image, "n_frames", 1) != 1
            or image.info.get("icc_profile")
            or "transparency" in image.info
            or "gamma" in image.info
            or "chromaticity" in image.info
        ):
            raise ValueError("Only bounded opaque RGB8 PNG with approved sRGB origin")
        image.load()
        width, height = image.size
        srgb = np.asarray(image, dtype=np.float32) / np.float32(255)
    # IEC sRGB transfer curve. Do not silently label nonlinear RGB as linear EXR.
    linear = np.where(
        srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4
    ).astype(np.float32)
    channels = {
        name: np.ascontiguousarray(linear[:, :, i]) for i, name in enumerate("RGB")
    }
    header = {
        "compression": OpenEXR.ZIP_COMPRESSION,
        "type": OpenEXR.scanlineimage,
        "chromaticities": (0.64, 0.33, 0.30, 0.60, 0.15, 0.06, 0.3127, 0.3290),
    }
    with TemporaryDirectory(prefix="r17-f53-exr-") as folder:
        path = Path(folder) / "asset.exr"
        with OpenEXR.File(header, channels) as exr:
            exr.write(str(path))
        if path.stat().st_size > 16 * 1024 * 1024:
            raise ValueError("EXR output exceeds limit")
        data = path.read_bytes()
    receipt = {
        "purpose": "r17-f53-exr-artifact-v1",
        "tenant_id": record.tenant_id,
        "actor": actor,
        "project_id": p["project_id"],
        "slot_key": p["slot_key"],
        "target_app": p["target_app"],
        "proposal_sha256": pin,
        "resource_id": record.id,
        "version": record.version,
        "source_sha256": asset_sha,
        "artifact_sha256": hashlib.sha256(data).hexdigest(),
        "producer_key_sha256": key_pin,
        "width": width,
        "height": height,
        "color_space": "linear-rec709",
        "artifact_format": "exr",
        "size_bytes": len(data),
        "delivery_attempted": False,
    }
    if authorize(*grant) is not True:
        raise PermissionError("EXR artifact release denied")
    return ExrArtifact(
        data, receipt, producer_key.sign(canonical_json(receipt).encode())
    )
