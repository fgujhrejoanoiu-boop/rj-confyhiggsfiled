"""Offline, authorized PNG comparison; no runtime execution or attestation."""

from dataclasses import dataclass
import hashlib
import io
from typing import Callable

from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_adapter import (
    DeterministicDagLockAdapter,
)
from core.r17_platform.db import StoredRecord

MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 1024 * 1024


@dataclass(frozen=True)
class PixelEvidence:
    name: str
    reference_sha256: str
    candidate_sha256: str
    width: int
    height: int
    ssim: float
    meets_visual_threshold: bool
    byte_identical: bool


def _pixels(raw: bytes):
    import numpy as np
    from PIL import Image

    if type(raw) is not bytes or not 0 < len(raw) <= MAX_BYTES:
        raise ValueError("Image byte limit")
    with Image.open(io.BytesIO(raw), formats=["PNG"]) as image:
        w, h = image.size
        if (
            min(w, h) < 7
            or w * h > MAX_PIXELS
            or image.mode not in ("L", "RGB")
            or getattr(image, "n_frames", 1) != 1
        ):
            raise ValueError("Only bounded single-frame grayscale/RGB PNG accepted")
        image.load()
        return np.asarray(image).copy()


def verify_pixels(
    record: StoredRecord,
    *,
    adapter: DeterministicDagLockAdapter,
    actor: str,
    references: dict[str, bytes],
    candidates: dict[str, bytes],
    authorize_anchor: Callable[[str, str, str, int, str], bool],
) -> tuple[PixelEvidence, ...]:
    """Compare to exact trusted R07 reference pins with current authorization.

    Policy must validate the independent audit anchor, record/version, actor and
    artifact access; authorization is not inferred from a caller's digest.
    Scores describe pixels only; byte-identical output remains separate.
    """
    from skimage.metrics import structural_similarity
    import math

    payload = record.payload
    if record.status != "planned" or not adapter.verify_lock(payload, record.tenant_id):
        raise PermissionError("Invalid replay lock")
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        payload["lock_digest_sha256"],
    )
    if not actor or authorize_anchor(*grant) is not True:
        raise PermissionError("Reference anchor denied")
    expected = payload["expected_artifacts"]
    if (
        not expected
        or len(expected) > 8
        or set(expected) != set(references)
        or set(expected) != set(candidates)
    ):
        raise ValueError("Exact bounded artifact set required")
    if (
        sum(len(raw) for raw in (*references.values(), *candidates.values()))
        > 32 * 1024 * 1024
    ):
        raise ValueError("Comparison aggregate byte limit")
    evidence = []
    for name, pin in sorted(expected.items()):
        ref, candidate = references[name], candidates[name]
        if hashlib.sha256(ref).hexdigest() != pin:
            raise ValueError("Reference digest mismatch")
        before, after = _pixels(ref), _pixels(candidate)
        if before.shape != after.shape:
            raise ValueError("Image shape or channels differ")
        score = float(
            structural_similarity(
                before,
                after,
                data_range=255,
                channel_axis=-1 if before.ndim == 3 else None,
            )
        )
        if not math.isfinite(score):
            raise ValueError("Nonfinite pixel metric")
        observed = hashlib.sha256(candidate).hexdigest()
        evidence.append(
            PixelEvidence(
                name,
                pin,
                observed,
                before.shape[1],
                before.shape[0],
                score,
                score >= payload["ssim_target"],
                pin == observed,
            )
        )
    if authorize_anchor(*grant) is not True:
        raise PermissionError("Reference anchor revoked")
    return tuple(evidence)
