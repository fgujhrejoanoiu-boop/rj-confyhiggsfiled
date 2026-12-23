from dataclasses import replace
from concurrent.futures import ThreadPoolExecutor
import time
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from sqlalchemy import create_engine

from core.driving_audio_avatar.consent_registry import (
    ConsentRegistry,
    IssuerGrant,
    consent_scope,
)
from core.driving_audio_avatar.real_time_driving_audio_avatar_node_adapter import (
    DrivingAudioAvatarAdapter,
)
from core.driving_audio_avatar.real_time_driving_audio_avatar_node_schema import (
    DrivingAudioAvatarCreateRequest,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json


def test_dual_consent_signatures_and_durable_revocation(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'consent.db'}")
    face, voice = Ed25519PrivateKey.generate(), Ed25519PrivateKey.generate()
    keys = {
        ("a", "face", "issuer-f"): face.public_key().public_bytes_raw(),
        ("a", "voice", "issuer-v"): voice.public_key().public_bytes_raw(),
    }
    registry = ConsentRegistry(engine, keys)
    p, _, _ = DrivingAudioAvatarAdapter(signing_secret=b"fixture").evaluate(
        tenant_id="a", req=DrivingAudioAvatarCreateRequest()
    )
    rec = StoredRecord(
        id="preview",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="blocked_pending_consent",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    face_sha, voice_sha = "a" * 64, "b" * 64
    now = int(time.time())

    def sign(purpose, issuer, k):
        g = IssuerGrant(purpose, issuer, "synthetic-" + purpose, now, now + 120, b"")
        sig = k.sign(
            canonical_json(consent_scope(rec, "alice", face_sha, voice_sha, g)).encode()
        )
        return replace(g, signature=sig)

    fg, vg = sign("face", "issuer-f", face), sign("voice", "issuer-v", voice)
    kw = dict(
        actor="alice",
        face_sha256=face_sha,
        voice_sha256=voice_sha,
        face_grant=fg,
        voice_grant=vg,
        authorize=lambda *_: True,
    )
    result = registry.review(rec, **kw)
    assert result == {
        "face_evidence_verified": True,
        "voice_evidence_verified": True,
        "review_scope": "local_issuer_signatures_only",
        "execution_allowed": False,
    }
    assert not rec.payload["consent_verified"] and not rec.payload["worker_dispatched"]
    for bad in (
        {"actor": "bob"},
        {"face_sha256": "c" * 64},
        {"voice_grant": replace(vg, signature=b"x" * 64)},
        {"face_grant": vg},
        {"voice_grant": replace(vg, expires_at=now - 1)},
    ):
        with pytest.raises(PermissionError):
            registry.review(rec, **{**kw, **bad})
    for other in (
        replace(rec, tenant_id="b"),
        replace(rec, version=2),
        replace(rec, status="archived"),
    ):
        with pytest.raises(PermissionError):
            registry.review(other, **kw)
    # A valid newly signed scope cannot reuse consent IDs for another asset.
    changed_face = "c" * 64

    def resign(grant, signer):
        return replace(
            grant,
            signature=signer.sign(
                canonical_json(
                    consent_scope(rec, "alice", changed_face, voice_sha, grant)
                ).encode()
            ),
        )

    with pytest.raises(PermissionError, match="Conflicting"):
        registry.review(
            rec,
            **{
                **kw,
                "face_sha256": changed_face,
                "face_grant": resign(fg, face),
                "voice_grant": resign(vg, voice),
            },
        )
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(
            pool.map(
                lambda _: registry.revoke(
                    "a", "voice", "issuer-v", vg.grant_id, authorize=lambda *_: True
                ),
                range(4),
            )
        )
    assert sum(results) == 1
    restarted = ConsentRegistry(engine, keys)
    with pytest.raises(PermissionError, match="revoked"):
        restarted.review(rec, **kw)
    engine.dispose()
