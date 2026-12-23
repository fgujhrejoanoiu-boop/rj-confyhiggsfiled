"""Verify mutual signed negotiation evidence; never issue a data grant."""

from __future__ import annotations

import hashlib
import re
import time
from collections.abc import Callable, Mapping
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from sqlalchemy import Column, Integer, MetaData, String, Table, Text, insert, select
from sqlalchemy.exc import IntegrityError

from core.r17_platform.db import R17FeatureRepository
from core.r17_platform.resilience import canonical_json

meta = MetaData()
receipts = Table(
    "r17_f37_mutual_handshakes",
    meta,
    Column("tenant_id", String(128), primary_key=True),
    Column("link_id", String(64), primary_key=True),
    Column("nonce_hash", String(64), primary_key=True),
    Column("proposal_digest", String(64), nullable=False),
    Column("evidence", Text, nullable=False),
    Column("expires_at", Integer, nullable=False),
)
CAP = re.compile(r"^[a-z][a-z0-9_.:-]{1,127}$")


def statement(
    *,
    tenant: str,
    partner: str,
    link: str,
    version: int,
    preview_digest: str,
    dataset: str,
    local_caps: list[str],
    partner_caps: list[str],
    nonce: str,
    issued_at: int,
    expires_at: int,
) -> bytes:
    return canonical_json(
        {
            "type": "r17-f37-mutual-negotiation-v1",
            "tenant": tenant,
            "partner": partner,
            "link": link,
            "version": version,
            "preview_digest": preview_digest,
            "dataset": dataset,
            "local_caps": sorted(local_caps),
            "partner_caps": sorted(partner_caps),
            "nonce": nonce,
            "issued_at": issued_at,
            "expires_at": expires_at,
        }
    ).encode()


class MutualHandshake:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        tenant_keys: Mapping[str, Ed25519PublicKey],
        partner_keys: Mapping[str, Ed25519PublicKey],
        authorize: Callable[[str, str, str, int, str, str, tuple[str, ...]], bool],
    ):
        self.repo = repo
        self.tenant_keys = dict(tenant_keys)
        self.partner_keys = dict(partner_keys)
        self.authorize = authorize
        meta.create_all(repo.db.engine)

    def verify(
        self,
        *,
        tenant: str,
        actor: str,
        link: str,
        version: int,
        nonce: str,
        local_caps: list[str],
        partner_caps: list[str],
        issued_at: int,
        expires_at: int,
        local_signature: bytes,
        partner_signature: bytes,
    ) -> dict[str, Any]:
        started = time.perf_counter()
        if not isinstance(nonce, str) or not re.fullmatch("[a-f0-9]{64}", nonce):
            raise ValueError("Invalid nonce")
        for caps in [local_caps, partner_caps]:
            if (
                not isinstance(caps, list)
                or not 1 <= len(caps) <= 32
                or any(not isinstance(x, str) or not CAP.fullmatch(x) for x in caps)
                or len(set(caps)) != len(caps)
            ):
                raise ValueError("Invalid capability offer")
        now = int(time.time())
        if (
            type(issued_at) is not int
            or type(expires_at) is not int
            or not issued_at <= now < expires_at
            or not 0 < expires_at - issued_at <= 300
        ):
            raise ValueError("Expired or invalid negotiation interval")
        negotiated = tuple(sorted(set(local_caps) & set(partner_caps)))
        if not negotiated:
            raise ValueError("No shared capabilities")

        def current():
            record = self.repo.get_by_id(tenant_id=tenant, resource_id=link)
            if (
                record is None
                or record.status != "preview"
                or record.version != version
                or not set(local_caps).issubset(record.payload["shared_capabilities"])
                or not set(partner_caps).issubset(record.payload["shared_capabilities"])
                or not self.authorize(
                    tenant,
                    actor,
                    link,
                    version,
                    record.payload["partner_org_id"],
                    record.payload["dataset_scope"],
                    negotiated,
                )
            ):
                raise PermissionError("Negotiation scope denied")
            return record

        record = current()
        partner = record.payload["partner_org_id"]
        local_key = self.tenant_keys.get(tenant)
        remote_key = self.partner_keys.get(partner)
        if (
            local_key is None
            or remote_key is None
            or local_key.public_bytes_raw() == remote_key.public_bytes_raw()
        ):
            raise PermissionError("Independent configured keys required")
        raw = statement(
            tenant=tenant,
            partner=partner,
            link=link,
            version=version,
            preview_digest=record.payload["handshake_digest"],
            dataset=record.payload["dataset_scope"],
            local_caps=local_caps,
            partner_caps=partner_caps,
            nonce=nonce,
            issued_at=issued_at,
            expires_at=expires_at,
        )
        local_key.verify(local_signature, raw)
        remote_key.verify(partner_signature, raw)
        d = hashlib.sha256(raw).hexdigest()
        nonce_hash = hashlib.sha256(nonce.encode()).hexdigest()
        where = (
            receipts.c.tenant_id == tenant,
            receipts.c.link_id == link,
            receipts.c.nonce_hash == nonce_hash,
        )
        # Duplicate verification is rejected rather than issuing another approval.
        evidence = {
            "link": link,
            "version": version,
            "partner": partner,
            "dataset": record.payload["dataset_scope"],
            "capabilities": list(negotiated),
            "proposal_digest": d,
            "expires_at": expires_at,
            "mutual_signature_verified": True,
            "access_granted": False,
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
        }
        if (
            current().audit_checksum != record.audit_checksum
            or int(time.time()) >= expires_at
        ):
            raise PermissionError("Negotiation changed or expired")
        try:
            with self.repo.db.engine.begin() as conn:
                if conn.execute(select(receipts.c.nonce_hash).where(*where)).first():
                    raise ValueError("Negotiation nonce replay")
                conn.execute(
                    insert(receipts).values(
                        tenant_id=tenant,
                        link_id=link,
                        nonce_hash=nonce_hash,
                        proposal_digest=d,
                        evidence=canonical_json(evidence),
                        expires_at=expires_at,
                    )
                )
        except IntegrityError as exc:
            raise ValueError("Negotiation nonce replay") from exc
        if (
            current().audit_checksum != record.audit_checksum
            or int(time.time()) >= expires_at
        ):
            raise PermissionError("Negotiation changed or expired")
        return evidence
