"""Verify real signatures and current, exact resource policy."""

import base64
import json

import pytest
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa

from core.analytics_bi.embed_rs256 import AUDIENCE, RS256EmbedIssuer
from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.analytics_bi.r37_embedded_analytics_executive_dashboards_service import (
    EmbeddedAnalyticsService,
)
from core.r17_platform.db import R17Batch1Database, NotFoundError


def raw(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def principal(tenant="a", actor="alice"):
    return AuthenticatedPrincipal(
        tenant, actor, frozenset({"operator"}), "api_key", "fixture", "fixture"
    )


def test_scope_signature_and_jwks():
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    issuer = RS256EmbedIssuer(
        private_key=key,
        key_id="test-1",
        issuer="https://issuer.example.test",
        authorize=lambda p, d, w: (
            (p.tenant_id, p.actor_id, d, w) == ("a", "alice", "dash", ("mrr", "usage"))
        ),
    )
    token = issuer.issue(
        principal(), dashboard_id="dash", widget_ids=("usage", "mrr"), ttl_seconds=60
    )
    h, p, s = token.split(".")
    claims = json.loads(raw(p))
    assert json.loads(raw(h)) == {"alg": "RS256", "kid": "test-1", "typ": "JWT"}
    assert claims["tenant_id"] == "a" and claims["sub"] == "alice"
    assert claims["aud"] == AUDIENCE and claims["exp"] - claims["iat"] == 60
    jwk = issuer.jwks()["keys"][0]
    assert set(jwk) == {"kty", "kid", "alg", "use", "n", "e"}
    public = rsa.RSAPublicNumbers(
        int.from_bytes(raw(jwk["e"]), "big"), int.from_bytes(raw(jwk["n"]), "big")
    ).public_key()
    public.verify(raw(s), f"{h}.{p}".encode(), padding.PKCS1v15(), hashes.SHA256())
    with pytest.raises(InvalidSignature):
        public.verify(raw(s), f"{h}.{p}x".encode(), padding.PKCS1v15(), hashes.SHA256())
    for denied in (principal("b"), principal(actor="bob")):
        with pytest.raises(PermissionError):
            issuer.issue(
                denied, dashboard_id="dash", widget_ids=("mrr", "usage"), ttl_seconds=60
            )
    with pytest.raises(PermissionError):
        issuer.issue(
            principal(),
            dashboard_id="dash",
            widget_ids=("mrr", "restricted"),
            ttl_seconds=60,
        )
    for ttl in (0, 301, True):
        with pytest.raises(ValueError):
            issuer.issue(
                principal(),
                dashboard_id="dash",
                widget_ids=("mrr", "usage"),
                ttl_seconds=ttl,
            )


def test_internal_issuance_does_not_persist_token_and_denies_stale(tmp_path):
    service = EmbeddedAnalyticsService(
        R17Batch1Database.from_sqlite_path(tmp_path / "f23.db"),
        signing_secret=b"disposable-test-fixture-signing-secret-123456789",
    )
    record, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="k",
        raw_payload={"dashboard_id": "dash", "widget_ids": ["mrr"]},
    )
    issuer = RS256EmbedIssuer(
        private_key=rsa.generate_private_key(public_exponent=65537, key_size=2048),
        key_id="k",
        issuer="issuer",
        authorize=lambda p, d, w: (
            (p.tenant_id, p.actor_id, d, w) == ("a", "alice", "dash", ("mrr",))
        ),
    )
    token = service.issue_authorized_embed(
        principal=principal(),
        resource_id=record["id"],
        issuer=issuer,
        expected_version=1,
    )
    assert token not in json.dumps(service.get(tenant_id="a", resource_id=record["id"]))
    assert token.encode() not in (tmp_path / "f23.db").read_bytes()
    with pytest.raises(NotFoundError):
        service.issue_authorized_embed(
            principal=principal("b"),
            resource_id=record["id"],
            issuer=issuer,
            expected_version=1,
        )
    service.update_optimistic(
        tenant_id="a",
        actor_id="alice",
        resource_id=record["id"],
        raw_payload={"expected_version": 1, "status": "paused"},
    )
    with pytest.raises(PermissionError):
        service.issue_authorized_embed(
            principal=principal(),
            resource_id=record["id"],
            issuer=issuer,
            expected_version=2,
        )


def test_tampered_configuration_and_archive_denied(tmp_path):
    from sqlalchemy import update
    from core.r17_platform.db import ConflictError

    service = EmbeddedAnalyticsService(
        R17Batch1Database.from_sqlite_path(tmp_path / "f23.db"),
        signing_secret=b"disposable-test-fixture-signing-secret-123456789",
    )
    rec, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="k",
        raw_payload={"dashboard_id": "dash", "widget_ids": ["mrr"]},
    )
    issuer = RS256EmbedIssuer(
        private_key=rsa.generate_private_key(public_exponent=65537, key_size=2048),
        key_id="k",
        issuer="issuer",
        authorize=lambda *args: True,
    )
    model = service.repo.model
    corrupted = dict(rec["payload"], dashboard_id="different")
    with service.repo.db.engine.begin() as conn:
        conn.execute(
            update(model)
            .where(model.id == rec["id"])
            .values(payload_json=json.dumps(corrupted))
        )
    with pytest.raises(PermissionError, match="integrity"):
        service.issue_authorized_embed(
            principal=principal(),
            resource_id=rec["id"],
            issuer=issuer,
            expected_version=1,
        )
    # Restore the fixture before testing the terminal state independently.
    with service.repo.db.engine.begin() as conn:
        conn.execute(
            update(model)
            .where(model.id == rec["id"])
            .values(payload_json=json.dumps(rec["payload"]))
        )
    service.update_optimistic(
        tenant_id="a",
        actor_id="alice",
        resource_id=rec["id"],
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    with pytest.raises(ConflictError):
        service.update_optimistic(
            tenant_id="a",
            actor_id="alice",
            resource_id=rec["id"],
            raw_payload={"expected_version": 2, "status": "degraded"},
        )
    with pytest.raises(PermissionError):
        service.issue_authorized_embed(
            principal=principal(),
            resource_id=rec["id"],
            issuer=issuer,
            expected_version=2,
        )
