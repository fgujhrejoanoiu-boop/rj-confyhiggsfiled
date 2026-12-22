"""Optional dkimpy integration using synthetic mail and no network."""

import base64
from concurrent.futures import ThreadPoolExecutor
from email import policy
from email.parser import BytesParser

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
import dkim
import pytest
from sqlalchemy import update

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_service import (
    BrandedEmailEdgeService,
)
from core.comms_email.signed_spool import prepared
from core.r17_platform.db import R17Batch1Database, NotFoundError

PAYLOAD = {
    "from_domain": "mail.example.test",
    "recipient_email": "recipient@example.test",
    "subject": "Synthetic fixture",
    "body_text": "Private dry run body",
    "dkim_selector": "fixture",
}


def principal(tenant="a"):
    return AuthenticatedPrincipal(
        tenant, "actor", frozenset({"operator"}), "api_key", "fixture", "fixture"
    )


def setup(tmp_path):
    path = tmp_path / "mail.db"
    service = BrandedEmailEdgeService(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=b"disposable-fixture-secret-0000000000000",
    )
    rec, _ = service.create_or_replay(
        tenant_id="a", actor_id="actor", idempotency_key="fixture", raw_payload=PAYLOAD
    )
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    rules = {"prepare", "read"}

    def authorize(p, d, s, r, a):
        return (
            p.tenant_id == "a"
            and d == rec["id"]
            and s == "notify@mail.example.test"
            and r == "recipient@example.test"
            and a in rules
        )

    config = dict(
        signing_key=key,
        domain="mail.example.test",
        selector="fixture",
        from_local="notify",
        encryption_key=b"k" * 32,
        key_id="fixture",
        authorize=authorize,
    )
    spool = service.open_prepared_spool(**config)
    return path, service, rec, key, rules, config, spool


def test_dkim_real_signature_durable_replay_and_no_plaintext(tmp_path):
    path, service, rec, key, rules, config, spool = setup(tmp_path)
    args = dict(resource_id=rec["id"], expected_version=1, raw_payload=PAYLOAD)
    with ThreadPoolExecutor(max_workers=2) as executor:
        receipts = list(
            executor.map(lambda _: spool.prepare(principal(), **args), range(2))
        )
    assert receipts[0] == receipts[1] and receipts[0]["status"] == "prepared_not_sent"
    reopened = BrandedEmailEdgeService(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=b"disposable-fixture-secret-0000000000000",
    ).open_prepared_spool(**config)
    assert reopened.prepare(principal(), **args) == receipts[0]
    mime = reopened.read_prepared(principal(), **args)
    public = key.public_key().public_bytes(
        serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo
    )

    def dns(name, **kwargs):
        assert name == b"fixture._domainkey.mail.example.test."
        return b"v=DKIM1; k=rsa; p=" + base64.b64encode(public)

    assert dkim.verify(mime, dnsfunc=dns)
    assert not dkim.verify(
        mime.replace(b"Private dry run body", b"Modified dry run body"), dnsfunc=dns
    )
    parsed = BytesParser(policy=policy.default).parsebytes(mime)
    assert (
        parsed["To"] == PAYLOAD["recipient_email"]
        and parsed.get_content().strip() == PAYLOAD["body_text"]
    )
    assert (
        PAYLOAD["body_text"].encode() not in path.read_bytes()
        and PAYLOAD["recipient_email"].encode() not in path.read_bytes()
    )
    assert service.get(tenant_id="a", resource_id=rec["id"])["status"] == "draft"
    with pytest.raises(NotFoundError):
        reopened.read_prepared(principal("b"), **args)
    rules.remove("read")
    with pytest.raises(PermissionError):
        reopened.read_prepared(principal(), **args)


def test_changed_content_archive_and_ciphertext_denial(tmp_path):
    _, service, rec, _, _, _, spool = setup(tmp_path)
    args = dict(resource_id=rec["id"], expected_version=1, raw_payload=PAYLOAD)
    with pytest.raises(PermissionError):
        spool.prepare(
            principal(),
            **{
                **args,
                "raw_payload": {**PAYLOAD, "recipient_email": "other@example.test"},
            },
        )
    spool.prepare(principal(), **args)
    with spool.engine.begin() as conn:
        conn.execute(update(prepared).values(ciphertext=b"tampered"))
    with pytest.raises(InvalidTag):
        spool.read_prepared(principal(), **args)
    service.update(
        tenant_id="a",
        actor_id="actor",
        resource_id=rec["id"],
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    with pytest.raises(PermissionError):
        spool.prepare(principal(), **{**args, "expected_version": 2})
