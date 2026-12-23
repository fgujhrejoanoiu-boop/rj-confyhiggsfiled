"""Optional native Ed25519 test using generated keys and synthetic bytes."""

import hashlib
import hmac
import json
import sqlite3
from dataclasses import replace

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.copyright_training_guard.review_registry import Grant, Scope, ReviewRegistry

MODEL = b"synthetic-weights"
DIGEST = hashlib.sha256(MODEL).hexdigest()
SCOPE = Scope("tenant", "workspace", "reviewer", "workflow", "model", "EU", "render")
GRANT = Grant(
    "tenant",
    "workspace",
    "workflow",
    "model",
    "EU",
    "render",
    1,
    "issuer",
    "https://approved.example/weights/v1",
    DIGEST,
    "license-v1",
    "a" * 64,
    "b" * 64,
    100,
    200,
)


def setup(tmp_path):
    key = Ed25519PrivateKey.generate()
    now = [150]
    permissions = {"register", "revoke", "review"}
    db = tmp_path / "review.db"

    def repo():
        return ReviewRegistry(
            db,
            issuer_keys={"issuer": key.public_key()},
            policy=lambda s, a: s.actor == "reviewer" and a in permissions,
            clock=lambda: now[0],
            receipt_key=b"k" * 32,
        )

    return key, now, permissions, db, repo


def test_signed_registry_restart_review_and_revoke(tmp_path):
    key, now, permissions, db, repo = setup(tmp_path)
    sig = key.sign(GRANT.signing_bytes())
    repo().install(SCOPE, GRANT, sig)
    repo().install(SCOPE, GRANT, sig)
    received = repo().review(
        SCOPE, source=GRANT.source, chunks=[MODEL[:5], MODEL[5:]], run_id="run-1"
    )
    assert received["model_sha256"] == DIGEST and received["bytes_checked"] == len(
        MODEL
    )
    assert (
        received["execution_authorized"] is False
        and received["legal_certification"] is False
    )
    sig = received.pop("hmac_sha256")
    assert hmac.compare_digest(
        sig,
        hmac.new(
            b"k" * 32,
            json.dumps(received, sort_keys=True, separators=(",", ":")).encode(),
            hashlib.sha256,
        ).hexdigest(),
    )
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f63_reviews").fetchone()[0] == 1
    for scope in (
        replace(SCOPE, tenant="other"),
        replace(SCOPE, region="US"),
        replace(SCOPE, actor="other"),
    ):
        with pytest.raises(PermissionError):
            repo().review(scope, source=GRANT.source, chunks=[MODEL], run_id="run-1")
    with pytest.raises(PermissionError):
        repo().review(SCOPE, source=GRANT.source, chunks=[MODEL + b"x"], run_id="run-1")
    with pytest.raises(PermissionError):
        repo().review(
            SCOPE,
            source="https://approved.example/weights/v2",
            chunks=[MODEL],
            run_id="run-1",
        )
    assert repo().revoke(SCOPE, 1)
    assert not repo().revoke(SCOPE, 1)
    with pytest.raises(PermissionError):
        repo().review(SCOPE, source=GRANT.source, chunks=[MODEL], run_id="run-2")
    with pytest.raises(ValueError):
        repo().install(SCOPE, GRANT, key.sign(GRANT.signing_bytes()))
    next_grant = replace(GRANT, revision=2, license_revision="license-v2")
    repo().install(SCOPE, next_grant, key.sign(next_grant.signing_bytes()))
    assert (
        repo().review(SCOPE, source=GRANT.source, chunks=[MODEL], run_id="run-2")[
            "grant_revision"
        ]
        == 2
    )
    now[0] = 200
    with pytest.raises(PermissionError):
        repo().review(SCOPE, source=GRANT.source, chunks=[MODEL], run_id="run-3")


def test_forgery_uri_and_concurrent_revocation(tmp_path):
    key, _, permissions, db, repo = setup(tmp_path)
    with pytest.raises(PermissionError):
        repo().install(
            SCOPE, GRANT, Ed25519PrivateKey.generate().sign(GRANT.signing_bytes())
        )
    for source in (
        "https://civitai.com./x",
        "https://approved.example/../x",
        "https://approved.example/%2e%2e/x",
    ):
        with pytest.raises(ValueError):
            replace(GRANT, source=source).signing_bytes()
    repo().install(SCOPE, GRANT, key.sign(GRANT.signing_bytes()))

    def chunks():
        yield MODEL
        assert repo().revoke(SCOPE, 1)

    with pytest.raises(PermissionError):
        repo().review(SCOPE, source=GRANT.source, chunks=chunks(), run_id="run")
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f63_reviews").fetchone()[0] == 0


def test_concurrent_revoke_and_tampered_grant(tmp_path):
    from concurrent.futures import ThreadPoolExecutor

    key, _, permissions, db, repo = setup(tmp_path)
    repo().install(SCOPE, GRANT, key.sign(GRANT.signing_bytes()))
    with ThreadPoolExecutor(max_workers=2) as executor:
        outcomes = list(executor.map(lambda _: repo().revoke(SCOPE, 1), range(2)))
    assert sorted(outcomes) == [False, True]
    grant = replace(GRANT, revision=2)
    repo().install(SCOPE, grant, key.sign(grant.signing_bytes()))
    with sqlite3.connect(db) as conn:
        raw = conn.execute("SELECT grant_json FROM f63_grants").fetchone()[0]
        data = json.loads(raw)
        data["license_revision"] = "tampered"
        conn.execute("UPDATE f63_grants SET grant_json=?", (json.dumps(data),))
    with pytest.raises(PermissionError):
        repo().review(SCOPE, source=grant.source, chunks=[MODEL], run_id="run")
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f63_reviews").fetchone()[0] == 0
