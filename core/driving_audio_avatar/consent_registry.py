"""Trusted issuer consent-evidence review; avatar execution remains disabled."""

from dataclasses import dataclass
import re
import time
from typing import Callable

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from sqlalchemy import Column, Integer, MetaData, String, Table, insert, select
from sqlalchemy.exc import IntegrityError

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex

metadata = MetaData()
records = Table(
    "r17_f57_consent_evidence",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("purpose", String(16), primary_key=True),
    Column("issuer", String(128), primary_key=True),
    Column("grant_id", String(128), primary_key=True),
    Column("scope_sha256", String(64), nullable=False),
    Column("expires_at", Integer, nullable=False),
)
revoked = Table(
    "r17_f57_consent_revoked",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("purpose", String(16), primary_key=True),
    Column("issuer", String(128), primary_key=True),
    Column("grant_id", String(128), primary_key=True),
)


@dataclass(frozen=True)
class IssuerGrant:
    purpose: str
    issuer: str
    grant_id: str
    issued_at: int
    expires_at: int
    signature: bytes


def consent_scope(
    record: StoredRecord,
    actor: str,
    face_sha256: str,
    voice_sha256: str,
    grant: IssuerGrant,
) -> dict:
    settings = {
        key: record.payload[key]
        for key in (
            "engine",
            "target_fps",
            "audio_sample_rate_hz",
            "teeth_restoration_pass",
            "duration_sec",
        )
    }
    return {
        "protocol": "r17-f57-consent-evidence-v1",
        "tenant": record.tenant_id,
        "actor": actor,
        "resource_id": record.id,
        "version": record.version,
        "settings_sha256": sha256_hex(canonical_json(settings)),
        "face_sha256": face_sha256,
        "voice_sha256": voice_sha256,
        "purpose": grant.purpose,
        "issuer": grant.issuer,
        "grant_id": grant.grant_id,
        "issued_at": grant.issued_at,
        "expires_at": grant.expires_at,
    }


def _identity(tenant, purpose, issuer, grant_id):
    if purpose not in ("face", "voice") or any(
        not isinstance(x, str) or not 0 < len(x) <= 128
        for x in (tenant, issuer, grant_id)
    ):
        raise ValueError("Invalid consent identity")
    return dict(tenant=tenant, purpose=purpose, issuer=issuer, grant_id=grant_id)


def _where(table, identity):
    return [table.c[k] == v for k, v in identity.items()]


class ConsentRegistry:
    """Operator-configured pinned issuer keys; no HTTP registration or media access."""

    def __init__(self, engine, keys: dict[tuple[str, str, str], bytes]):
        self.engine = engine
        self.keys = {k: Ed25519PublicKey.from_public_bytes(v) for k, v in keys.items()}
        metadata.create_all(engine)

    def revoke(
        self, tenant, purpose, issuer, grant_id, *, authorize: Callable[..., bool]
    ):
        identity = _identity(tenant, purpose, issuer, grant_id)
        if authorize(tenant, purpose, issuer, grant_id) is not True:
            raise PermissionError("Revocation denied")
        try:
            with self.engine.begin() as conn:
                conn.execute(insert(revoked).values(**identity))
            return True
        except IntegrityError:
            with self.engine.connect() as conn:
                if conn.execute(
                    select(revoked).where(*_where(revoked, identity))
                ).first():
                    return False
            raise

    def review(
        self,
        record: StoredRecord,
        *,
        actor: str,
        face_sha256: str,
        voice_sha256: str,
        face_grant: IssuerGrant,
        voice_grant: IssuerGrant,
        authorize: Callable[..., bool],
    ):
        """Verify and persist only approved signed scope digests, never media.

        Trust policy must validate the actual subject's rights and issuer authority.
        A valid mathematical signature is evidence for review, not permission to generate.
        """
        if (
            record.status != "blocked_pending_consent"
            or not actor
            or any(
                not re.fullmatch("[0-9a-f]{64}", d) for d in (face_sha256, voice_sha256)
            )
            or face_grant.purpose != "face"
            or voice_grant.purpose != "voice"
        ):
            raise PermissionError("Current dual consent preview required")
        now = int(time.time())
        rows = []
        pins = []
        for grant in (face_grant, voice_grant):
            identity = _identity(
                record.tenant_id, grant.purpose, grant.issuer, grant.grant_id
            )
            key = self.keys.get((record.tenant_id, grant.purpose, grant.issuer))
            if (
                key is None
                or type(grant.issued_at) is not int
                or type(grant.expires_at) is not int
                or not grant.issued_at <= now < grant.expires_at
                or grant.expires_at - grant.issued_at > 3600
            ):
                raise PermissionError("Unknown or expired issuer grant")
            scope = consent_scope(record, actor, face_sha256, voice_sha256, grant)
            try:
                key.verify(grant.signature, canonical_json(scope).encode())
            except InvalidSignature:
                raise PermissionError("Invalid issuer signature") from None
            rows.append((identity, sha256_hex(canonical_json(scope)), grant.expires_at))
            pins.append(key.public_bytes_raw())
        if pins[0] == pins[1]:
            raise PermissionError("Independent face and voice issuer keys required")
        approval = (
            record.tenant_id,
            actor,
            record.id,
            record.version,
            rows[0][1],
            rows[1][1],
        )
        if authorize(*approval) is not True:
            raise PermissionError("Subject rights review denied")
        # Insert both evidence rows atomically; retry only on an identical prior scope.
        try:
            with self.engine.begin() as conn:
                for identity, pin, expiry in rows:
                    if conn.execute(
                        select(revoked).where(*_where(revoked, identity))
                    ).first():
                        raise PermissionError("Consent revoked")
                    prior = (
                        conn.execute(select(records).where(*_where(records, identity)))
                        .mappings()
                        .first()
                    )
                    if prior is None:
                        conn.execute(
                            insert(records).values(
                                **identity, scope_sha256=pin, expires_at=expiry
                            )
                        )
                    elif prior["scope_sha256"] != pin or prior["expires_at"] != expiry:
                        raise PermissionError("Conflicting grant identity")
        except IntegrityError:
            # Another reviewer may have recorded the exact same dual evidence.
            # No retry for incomplete or conflicting scope.
            pass
        with self.engine.connect() as conn:
            for identity, pin, expiry in rows:
                prior = (
                    conn.execute(select(records).where(*_where(records, identity)))
                    .mappings()
                    .first()
                )
                if (
                    prior is None
                    or prior["scope_sha256"] != pin
                    or prior["expires_at"] != expiry
                    or expiry <= int(time.time())
                    or conn.execute(
                        select(revoked).where(*_where(revoked, identity))
                    ).first()
                ):
                    raise PermissionError(
                        "Missing, conflicting, expired or revoked consent"
                    )
        if authorize(*approval) is not True:
            raise PermissionError("Subject rights review withdrawn")
        return {
            "face_evidence_verified": True,
            "voice_evidence_verified": True,
            "review_scope": "local_issuer_signatures_only",
            "execution_allowed": False,
        }
