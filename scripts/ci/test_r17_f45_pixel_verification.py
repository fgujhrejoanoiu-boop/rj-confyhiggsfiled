import hashlib
import io
from dataclasses import replace
from PIL import Image, PngImagePlugin
import pytest

from core.deterministic_dag_lock.pixel_verification import verify_pixels
from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_adapter import (
    DeterministicDagLockAdapter,
)
from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_schema import (
    DeterministicDagLockCreateRequest,
)
from core.r17_platform.db import StoredRecord


def png(color, label=None, size=(32, 32)):
    out = io.BytesIO()
    meta = PngImagePlugin.PngInfo()
    if label:
        meta.add_text("label", label)
    Image.new("RGB", size, color).save(out, format="PNG", pnginfo=meta)
    return out.getvalue()


def test_real_ssim_and_exact_reference_anchor():
    raw = png((20, 40, 60))
    digest = hashlib.sha256(raw).hexdigest()
    adapter = DeterministicDagLockAdapter(b"fixture-only")
    req = DeterministicDagLockCreateRequest(
        lock_name="fixture",
        seed=2**64 - 1,
        oci_image_digest="sha256:" + "a" * 64,
        graph_nodes=["node"],
        expected_artifacts={"frame.png": digest},
    )
    payload, _, _ = adapter.evaluate_lock(tenant_id="a", req=req)
    rec = StoredRecord(
        id="lock",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="planned",
        version=1,
        payload=payload,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )

    def policy(*scope):
        return scope == ("a", "alice", "lock", 1, payload["lock_digest_sha256"])

    def compare(candidate=raw, reference=raw, record=rec, actor="alice", auth=policy):
        return verify_pixels(
            record,
            adapter=adapter,
            actor=actor,
            references={"frame.png": reference},
            candidates={"frame.png": candidate},
            authorize_anchor=auth,
        )[0]

    exact = compare()
    assert (
        exact.ssim == pytest.approx(1)
        and exact.meets_visual_threshold
        and exact.byte_identical
    )
    encoded = compare(png((20, 40, 60), "different metadata"))
    assert (
        encoded.ssim == pytest.approx(1)
        and encoded.meets_visual_threshold
        and not encoded.byte_identical
    )
    changed = compare(png((240, 220, 200)))
    assert (
        changed.ssim < 0.999
        and not changed.meets_visual_threshold
        and not changed.byte_identical
    )
    with pytest.raises(ValueError, match="digest"):
        compare(reference=png((1, 2, 3)))
    with pytest.raises(ValueError, match="shape"):
        compare(png((20, 40, 60), size=(16, 16)))
    with pytest.raises(PermissionError):
        compare(actor="bob")
    with pytest.raises(PermissionError):
        compare(record=replace(rec, status="cancelled"))
    decisions = iter([True, False])
    with pytest.raises(PermissionError):
        compare(auth=lambda *_: next(decisions))
    with pytest.raises(ValueError, match="artifact set"):
        verify_pixels(
            rec,
            adapter=adapter,
            actor="alice",
            references={"frame.png": raw},
            candidates={},
            authorize_anchor=policy,
        )
