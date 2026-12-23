from dataclasses import replace
import hashlib
import io
from time import perf_counter

import numpy as np
from PIL import Image
from pygltflib import GLTF2
import trimesh
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_adapter import (
    GaussianPbr3dAdapter,
)
from core.gaussian_pbr_3d.gaussian_splat_pbr_mesh_pipeline_schema import (
    GaussianPbrCreateRequest,
)
from core.gaussian_pbr_3d.textured_glb import export_textured_glb, material_digest
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json


def test_actual_textured_glb_roundtrip_and_signed_receipt():
    vertices = np.array([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], dtype="<f4")
    faces = np.array([[0, 1, 2], [0, 2, 3]], dtype="<u4")
    uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype="<f4")
    out = io.BytesIO()
    Image.new("RGB", (8, 8), (80, 120, 200)).save(out, format="PNG")
    texture = out.getvalue()
    p, _, _ = GaussianPbr3dAdapter(signing_secret=b"fixture").evaluate(
        tenant_id="a",
        req=GaussianPbrCreateRequest(asset_name="fixture", quad_remesh=False),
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
    digest = material_digest(vertices, faces, uv, texture)
    key = Ed25519PrivateKey.generate()

    def policy(*grant):
        return grant == ("a", "alice", "preview", 1, p["plan_digest"], digest, "worker")

    kw = dict(
        actor="alice",
        vertices=vertices,
        faces=faces,
        uv=uv,
        texture_png=texture,
        producer_key=key,
        producer_id="worker",
        authorize=policy,
    )
    start = perf_counter()
    evidence = export_textured_glb(rec, **kw)
    elapsed = (perf_counter() - start) * 1000
    key.public_key().verify(
        evidence.signature, canonical_json(evidence.receipt).encode()
    )
    assert (
        evidence.receipt["artifact_sha256"] == hashlib.sha256(evidence.data).hexdigest()
    )
    parsed = GLTF2.load_from_bytes(evidence.data)
    assert parsed.asset.version == "2.0" and parsed.images[0].bufferView is not None
    assert parsed.materials[0].pbrMetallicRoughness.baseColorTexture.index == 0
    mesh = trimesh.load(
        io.BytesIO(evidence.data), file_type="glb", force="mesh", process=False
    )
    assert len(mesh.faces) == 2 and len(mesh.vertices) == 4
    assert mesh.visual.material.baseColorTexture.getpixel((0, 0))[:3] == (80, 120, 200)
    assert rec.status == "preview"
    for bad in (
        {"actor": "bob"},
        {"vertices": vertices + 0.1},
        {"producer_id": "other"},
    ):
        with pytest.raises(PermissionError):
            export_textured_glb(rec, **{**kw, **bad})
    with pytest.raises(ValueError, match="indices"):
        export_textured_glb(rec, **{**kw, "faces": np.array([[0, 1, 8]], dtype="<u4")})
    with pytest.raises(ValueError, match="Degenerate"):
        export_textured_glb(rec, **{**kw, "faces": np.array([[0, 0, 1]], dtype="<u4")})
    with pytest.raises(PermissionError):
        export_textured_glb(replace(rec, status="archived"), **kw)
    approvals = iter([True, False])
    with pytest.raises(PermissionError, match="revoked"):
        export_textured_glb(rec, **{**kw, "authorize": lambda *_: next(approvals)})
    print(  # noqa: T201 - record local fixture metrics
        f"glb_bytes={len(evidence.data)} local_export_ms={elapsed:.3f}",
    )
