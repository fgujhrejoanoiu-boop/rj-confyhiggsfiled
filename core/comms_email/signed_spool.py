"""Internal encrypted MIME preparation; intentionally no mail transport."""

from __future__ import annotations

from datetime import datetime, timezone
from email import policy
from email.message import EmailMessage
from email.utils import format_datetime
import hashlib
import hmac
import os
import re
import uuid
from typing import Callable

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from sqlalchemy import Column, Integer, LargeBinary, MetaData, String, Table, select
from sqlalchemy.exc import IntegrityError

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_schema import (
    EmailEdgeCreateRequest,
    _domain,
)
from core.r17_platform.db import R17FeatureRepository, NotFoundError
from core.r17_platform.resilience import canonical_json, sha256_hex

metadata = MetaData()
prepared = Table(
    "r17_f26_prepared_mime",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("draft_id", String(64), primary_key=True),
    Column("draft_version", Integer, primary_key=True),
    Column("key_id", String(64), nullable=False),
    Column("nonce", LargeBinary, nullable=False),
    Column("ciphertext", LargeBinary, nullable=False),
    Column("mime_sha256", String(64), nullable=False),
)


class DKIMPreparedSpool:
    """Trusted worker only: supplied policy must authorize exact sender/recipient.

    The configured key must belong to the verified tenant domain. No DNS,
    provider, SMTP or reply credential is accessed. Prepared != sent.
    """

    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        signing_key: rsa.RSAPrivateKey,
        domain: str,
        selector: str,
        from_local: str,
        encryption_key: bytes,
        key_id: str,
        authorize: Callable[[AuthenticatedPrincipal, str, str, str, str], bool],
    ):
        if (
            not isinstance(signing_key, rsa.RSAPrivateKey)
            or signing_key.key_size < 2048
        ):
            raise ValueError("RSA key must be at least 2048 bits")
        if not re.fullmatch(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?", selector):
            raise ValueError("Invalid configured selector")
        if (
            not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._+-]{0,63}", from_local)
            or ".." in from_local
            or from_local.endswith(".")
        ):
            raise ValueError("Invalid configured sender")
        if (
            not isinstance(encryption_key, bytes)
            or len(encryption_key) != 32
            or not re.fullmatch(r"[A-Za-z0-9_.-]{1,64}", key_id)
        ):
            raise ValueError("Configure an AES-256 key and key ID")
        self.repo = repo
        self.engine = repo.db.engine
        self.domain = _domain(domain)
        self.selector = selector
        self.sender = f"{from_local}@{self.domain}"
        self.signing_key = signing_key
        self.aes = AESGCM(encryption_key)
        self.key_id = key_id
        self.authorize = authorize
        metadata.create_all(self.engine)

    def _check(self, principal, resource_id, version, raw, action):
        rec = self.repo.get_by_id(
            tenant_id=principal.tenant_id, resource_id=resource_id
        )
        if rec is None:
            raise NotFoundError("Draft not found")
        req = EmailEdgeCreateRequest.model_validate(raw)
        if type(version) is not int or rec.version != version or rec.status != "draft":
            raise PermissionError("Draft stale or archived")
        if (
            req.from_domain != self.domain
            or req.dkim_selector != self.selector
            or req.mta_sts_mode != "enforce"
        ):
            raise PermissionError(
                "Sender domain, selector or transport policy mismatch"
            )
        if not req.recipient_email.isascii() or any(
            not c.isprintable() for c in req.subject
        ):
            raise ValueError("Unsupported address or subject")
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        if not hmac.compare_digest(rec.request_fingerprint, fingerprint):
            raise PermissionError("Input differs from original approved draft")
        expected = {
            "from_domain": self.domain,
            "recipient_hash": sha256_hex(req.recipient_email),
            "subject": req.subject,
            "message_body_hash": sha256_hex(req.body_text),
            "dkim_selector": self.selector,
            "mta_sts_mode": req.mta_sts_mode,
        }
        if any(rec.payload.get(k) != v for k, v in expected.items()):
            raise PermissionError("Stored draft differs from supplied content")
        if (
            self.authorize(
                principal, resource_id, self.sender, req.recipient_email, action
            )
            is not True
        ):
            raise PermissionError("Exact sender/recipient policy denied")
        return req

    def _scope(self, principal, resource_id, version):
        return (
            (prepared.c.tenant_id == principal.tenant_id)
            & (prepared.c.draft_id == resource_id)
            & (prepared.c.draft_version == version)
        )

    def _aad(self, principal, resource_id, version):
        return canonical_json(
            ["R17-F26-MIME-v1", principal.tenant_id, resource_id, version, self.key_id]
        ).encode()

    def _row(self, scope):
        with self.engine.connect() as conn:
            return conn.execute(select(prepared).where(scope)).mappings().first()

    def _decrypt(self, row, aad):
        if row["key_id"] != self.key_id:
            raise PermissionError("Configured key ID differs")
        mime = self.aes.decrypt(row["nonce"], row["ciphertext"], aad)
        if not hmac.compare_digest(
            hashlib.sha256(mime).hexdigest(), row["mime_sha256"]
        ):
            raise ValueError("Stored MIME digest mismatch")
        return mime

    def prepare(self, principal, *, resource_id, expected_version, raw_payload):
        import dkim

        req = self._check(
            principal, resource_id, expected_version, raw_payload, "prepare"
        )
        scope = self._scope(principal, resource_id, expected_version)
        aad = self._aad(principal, resource_id, expected_version)
        row = self._row(scope)
        if row is None:
            message = EmailMessage(policy=policy.SMTP)
            message["From"] = self.sender
            message["To"] = req.recipient_email
            message["Subject"] = req.subject
            message["Date"] = format_datetime(datetime.now(timezone.utc))
            message["Message-ID"] = f"<{uuid.uuid4().hex}@{self.domain}>"
            message.set_content(req.body_text, cte="quoted-printable")
            raw = message.as_bytes()
            pem = self.signing_key.private_bytes(
                serialization.Encoding.PEM,
                serialization.PrivateFormat.TraditionalOpenSSL,
                serialization.NoEncryption(),
            )
            signed = (
                dkim.sign(
                    raw,
                    self.selector.encode("ascii"),
                    self.domain.encode("ascii"),
                    pem,
                    include_headers=[
                        b"from",
                        b"to",
                        b"subject",
                        b"date",
                        b"message-id",
                        b"mime-version",
                        b"content-type",
                        b"content-transfer-encoding",
                    ],
                    canonicalize=(b"relaxed", b"relaxed"),
                )
                + raw
            )
            if len(signed) > 256 * 1024:
                raise ValueError("Prepared MIME exceeds budget")
            digest = hashlib.sha256(signed).hexdigest()
            nonce = os.urandom(12)
            ciphertext = self.aes.encrypt(nonce, signed, aad)
            self._check(
                principal, resource_id, expected_version, raw_payload, "prepare"
            )
            try:
                with self.engine.begin() as conn:
                    conn.execute(
                        prepared.insert().values(
                            tenant_id=principal.tenant_id,
                            draft_id=resource_id,
                            draft_version=expected_version,
                            key_id=self.key_id,
                            nonce=nonce,
                            ciphertext=ciphertext,
                            mime_sha256=digest,
                        )
                    )
            except IntegrityError:
                pass
            row = self._row(scope)
            if row is None:
                raise RuntimeError("Prepared MIME reservation unavailable")
        # Replay verifies authenticated ciphertext before reporting same receipt.
        self._decrypt(row, aad)
        self._check(principal, resource_id, expected_version, raw_payload, "prepare")
        return {
            "status": "prepared_not_sent",
            "mime_sha256": row["mime_sha256"],
            "draft_version": expected_version,
            "delivery_verified": False,
        }

    def read_prepared(self, principal, *, resource_id, expected_version, raw_payload):
        self._check(principal, resource_id, expected_version, raw_payload, "read")
        row = self._row(self._scope(principal, resource_id, expected_version))
        if row is None:
            raise NotFoundError("Prepared MIME not found")
        mime = self._decrypt(row, self._aad(principal, resource_id, expected_version))
        self._check(principal, resource_id, expected_version, raw_payload, "read")
        return mime
