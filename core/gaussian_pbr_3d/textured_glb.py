"""Opt-in export of authorized, already-produced triangle mesh and texture."""

from dataclasses import dataclass
import hashlib
import io
from typing import Callable

import numpy as np
from PIL import Image
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


@dataclass(frozen=True)
class GlbEvidence:
    data: bytes
    receipt: dict
    signature: bytes


def _copy(array, dtype, width, max_rows):
    if (
        not isinstance(array, np.ndarray)
        or array.ndim != 2
        or array.shape[1] != width
        or not 1 <= len(array) <= max_rows
        or array.dtype != np.dtype(dtype)
    ):
        raise ValueError("Invalid mesh array")
    out = np.array(array, dtype=dtype, order="C", copy=True)
    if not np.all(np.isfinite(out)):
        raise ValueError("Nonfinite mesh array")
    return out


def material_digest(vertices, faces, uv, texture):
    return sha256_hex(
        canonical_json(
            {
                "purpose": "r17-f48-textured-glb-v1",
                "geometry": [
                    {
                        "shape": list(a.shape),
                        "sha256": hashlib.sha256(a.tobytes(order="C")).hexdigest(),
                    }
                    for a in (vertices, faces, uv)
                ],
                "texture_sha256": hashlib.sha256(texture).hexdigest(),
            }
        )
    )


def export_textured_glb(
    record: StoredRecord,
    *,
    actor: str,
    vertices,
    faces,
    uv,
    texture_png: bytes,
    producer_key: Ed25519PrivateKey,
    producer_id: str,
    authorize: Callable[[str, str, str, int, str, str, str], bool],
) -> GlbEvidence:
    """No model inference/remeshing/storage; current operator catalog must authorize exact bytes."""
    p = record.payload
    if (
        record.status != "preview"
        or p.get("evidence_scope") != "local_preview"
        or p.get("output_format") != "gltf"
    ):
        raise PermissionError("Active glTF preview required")
    plan = {
        k: p[k]
        for k in (
            "asset_name",
            "backbone",
            "output_format",
            "quad_remesh",
            "target_polycount",
            "estimated_gen_sec",
            "metadata",
        )
    }
    plan["tenant_id"] = record.tenant_id
    pin = sha256_hex(canonical_json(plan))
    if pin != p.get("plan_digest") or not actor or not 0 < len(producer_id) <= 128:
        raise ValueError("Invalid export scope")
    v, f, t = (
        _copy(vertices, "<f4", 3, 65536),
        _copy(faces, "<u4", 3, min(100000, p["target_polycount"])),
        _copy(uv, "<f4", 2, 65536),
    )
    if (
        len(t) != len(v)
        or np.any(f >= len(v))
        or np.max(np.abs(v)) > 10000
        or np.any(t < 0)
        or np.any(t > 1)
    ):
        raise ValueError("Invalid vertex indices, coordinates or UV")
    if np.any(
        np.linalg.norm(
            np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1
        )
        <= 1e-8
    ):
        raise ValueError("Degenerate triangle")
    if type(texture_png) is not bytes or not 0 < len(texture_png) <= 4 * 1024 * 1024:
        raise ValueError("Texture byte bound")
    material = material_digest(v, f, t, texture_png)
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        pin,
        material,
        producer_id,
    )
    if authorize(*grant) is not True:
        raise PermissionError("Mesh export denied")
    with Image.open(io.BytesIO(texture_png), formats=["PNG"]) as image:
        if (
            image.width * image.height > 1024 * 1024
            or getattr(image, "n_frames", 1) != 1
            or image.mode != "RGB"
        ):
            raise ValueError("Texture format or dimensions")
        image.load()
        texture = Image.frombytes("RGB", image.size, image.tobytes())
    visual = TextureVisuals(
        uv=t,
        material=PBRMaterial(
            baseColorTexture=texture, metallicFactor=0.0, roughnessFactor=0.8
        ),
    )
    mesh = trimesh.Trimesh(vertices=v, faces=f, visual=visual, process=False)
    data = mesh.export(file_type="glb")
    if not isinstance(data, bytes) or len(data) > 32 * 1024 * 1024:
        raise ValueError("Invalid exported artifact size")
    receipt = {
        "purpose": "r17-f48-glb-export-v1",
        "tenant_id": record.tenant_id,
        "actor": actor,
        "resource_id": record.id,
        "version": record.version,
        "plan_sha256": pin,
        "material_sha256": material,
        "producer_id": producer_id,
        "artifact_sha256": hashlib.sha256(data).hexdigest(),
        "size_bytes": len(data),
        "triangles": len(f),
        "vertices": len(v),
        "artifact_type": "model/gltf-binary",
    }
    if authorize(*grant) is not True:
        raise PermissionError("Mesh export approval revoked")
    return GlbEvidence(
        data, receipt, producer_key.sign(canonical_json(receipt).encode())
    )
