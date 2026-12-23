"""Durable tenant-scoped consent revocation, managed by a trusted issuer."""

import re
from sqlalchemy import Column, MetaData, String, Table, insert, select
from sqlalchemy.exc import IntegrityError

metadata = MetaData()
revocations = Table(
    "r17_f43_consent_revocations",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("consent_sha256", String(64), primary_key=True),
)


def _validate(tenant: str, digest: str) -> None:
    if not 0 < len(tenant) <= 128 or not re.fullmatch("[0-9a-f]{64}", digest):
        raise ValueError("Invalid consent revocation scope")


class ConsentRevocations:
    """No public mutation endpoint; only the trusted consent issuer may revoke."""

    def __init__(self, engine):
        self.engine = engine
        metadata.create_all(engine)

    def is_revoked(self, tenant: str, digest: str) -> bool:
        _validate(tenant, digest)
        with self.engine.connect() as conn:
            return (
                conn.execute(
                    select(revocations.c.tenant_id).where(
                        revocations.c.tenant_id == tenant,
                        revocations.c.consent_sha256 == digest,
                    )
                ).first()
                is not None
            )

    def revoke(self, tenant: str, digest: str) -> bool:
        """Trusted issuer operation: permanent, idempotent, no un-revoke."""
        _validate(tenant, digest)
        try:
            with self.engine.begin() as conn:
                conn.execute(
                    insert(revocations).values(tenant_id=tenant, consent_sha256=digest)
                )
            return True
        except IntegrityError:
            if self.is_revoked(tenant, digest):
                return False
            raise
