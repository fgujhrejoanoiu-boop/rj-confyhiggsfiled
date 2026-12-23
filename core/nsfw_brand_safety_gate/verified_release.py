"""Fail-closed local byte-release boundary with separately trusted review evidence."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from hashlib import sha256
import json
import re
from typing import Callable

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey


def _canonical(value) -> bytes:
    return json.dumps(
        asdict(value), sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode()


def _digest(value: str) -> bool:
    return bool(re.fullmatch(r"[0-9a-f]{64}", value))


@dataclass(frozen=True)
class Assessment:
    tenant: str
    asset_sha256: str
    model_sha256: str
    policy_revision: str
    category: str
    nsfw_bp: int
    brand_bp: int
    issued_at: int
    expires_at: int

    def message(self) -> bytes:
        return b"r17-f76-classifier-v1\x00" + _canonical(self)


@dataclass(frozen=True)
class Review:
    tenant: str
    asset_sha256: str
    assessment_sha256: str
    policy_revision: str
    decision: str
    issued_at: int
    expires_at: int

    def message(self) -> bytes:
        return b"r17-f76-review-v1\x00" + _canonical(self)


@dataclass(frozen=True)
class Policy:
    revision: str
    model_sha256: str
    nsfw_ceiling_bp: int
    brand_ceiling_bp: int


def release_checked(
    *,
    tenant: str,
    asset: bytes,
    assessment: Assessment,
    assessment_signature: bytes,
    review: Review,
    review_signature: bytes,
    classifier_key: Ed25519PublicKey,
    reviewer_key: Ed25519PublicKey,
    now: int,
    current_policy: Callable[[str, str], Policy | None],
) -> bytes:
    """Only release exact approved bytes; trust keys and policy must be server-owned."""
    if not tenant or not 1 <= len(asset) <= 32 * 1024 * 1024:
        raise PermissionError("invalid asset scope")
    digest = sha256(asset).hexdigest()
    policy = current_policy(tenant, digest)
    if (
        not isinstance(policy, Policy)
        or not _digest(policy.model_sha256)
        or not policy.revision
        or type(now) is not int
        or type(policy.nsfw_ceiling_bp) is not int
        or not 1 <= policy.nsfw_ceiling_bp <= 2500
        or type(policy.brand_ceiling_bp) is not int
        or not 1 <= policy.brand_ceiling_bp <= 2500
    ):
        raise PermissionError("missing or invalid policy")

    def key_bytes(k):
        return k.public_bytes(
            serialization.Encoding.Raw, serialization.PublicFormat.Raw
        )

    if key_bytes(classifier_key) == key_bytes(reviewer_key):
        raise PermissionError("independent signer required")
    classifier_key.verify(assessment_signature, assessment.message())
    reviewer_key.verify(review_signature, review.message())
    for record in (assessment, review):
        if (
            record.tenant != tenant
            or record.asset_sha256 != digest
            or record.policy_revision != policy.revision
            or type(record.issued_at) is not int
            or type(record.expires_at) is not int
            or not record.issued_at <= now < record.expires_at
            or not 0 < record.expires_at - record.issued_at <= 600
        ):
            raise PermissionError("stale or mismatched evidence")
    if (
        assessment.model_sha256 != policy.model_sha256
        or assessment.category != "clean"
        or type(assessment.nsfw_bp) is not int
        or not 0 <= assessment.nsfw_bp < policy.nsfw_ceiling_bp
        or type(assessment.brand_bp) is not int
        or not 0 <= assessment.brand_bp < policy.brand_ceiling_bp
    ):
        raise PermissionError("classification blocked")
    if (
        review.decision != "approve"
        or review.issued_at < assessment.issued_at
        or review.assessment_sha256
        != sha256(assessment.message() + assessment_signature).hexdigest()
    ):
        raise PermissionError("review did not approve exact assessment")
    if current_policy(tenant, digest) != policy:
        raise PermissionError("policy or authorization changed")
    return asset
