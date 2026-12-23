"""Opt-in SQL credit ledger and retry intent, not a live billing integration."""

from dataclasses import dataclass
import re

from sqlalchemy import (
    BigInteger,
    Column,
    Integer,
    String,
    Table,
    MetaData,
    UniqueConstraint,
    CheckConstraint,
    ForeignKeyConstraint,
    insert,
    select,
    func,
)
from sqlalchemy.exc import IntegrityError

from core.r17_platform.resilience import canonical_json, sha256_hex

metadata = MetaData()
charges = Table(
    "r17_f54_authoritative_charges",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("charge_id", String(128), primary_key=True),
    Column("run_id", String(128), nullable=False),
    Column("attempt", Integer, nullable=False),
    Column("units", BigInteger, nullable=False),
    Column("max_retries", Integer, nullable=False),
    UniqueConstraint("tenant", "run_id", "attempt", name="uq_f54_run_attempt"),
    CheckConstraint(
        "units > 0 AND units <= 100000000 AND attempt BETWEEN 1 AND 6 AND max_retries BETWEEN 0 AND 5"
    ),
)
decisions = Table(
    "r17_f54_credit_reversals",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("charge_id", String(128), primary_key=True),
    Column("decision_sha256", String(64), nullable=False),
    Column("qa_sha256", String(64), nullable=False),
    Column("refund_units", BigInteger, nullable=False),
    Column("retry_attempt", Integer, nullable=True),
    ForeignKeyConstraint(
        ["tenant", "charge_id"], [charges.c.tenant, charges.c.charge_id]
    ),
    CheckConstraint("refund_units >= 0"),
)
retry_intents = Table(
    "r17_f54_retry_intents",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("run_id", String(128), primary_key=True),
    Column("attempt", Integer, primary_key=True),
    Column("charge_id", String(128), nullable=False),
    ForeignKeyConstraint(
        ["tenant", "charge_id"], [decisions.c.tenant, decisions.c.charge_id]
    ),
)


@dataclass(frozen=True)
class Charge:
    tenant: str
    charge_id: str
    run_id: str
    attempt: int
    units: int
    max_retries: int

    def validate(self):
        if (
            any(
                not isinstance(s, str) or not 0 < len(s) <= 128
                for s in (self.tenant, self.charge_id, self.run_id)
            )
            or type(self.attempt) is not int
            or not 1 <= self.attempt <= 6
            or type(self.units) is not int
            or not 1 <= self.units <= 100000000
            or type(self.max_retries) is not int
            or not 0 <= self.max_retries <= 5
            or self.attempt > self.max_retries + 1
        ):
            raise ValueError("Invalid authoritative charge")


class CreditLedger:
    """Only trusted billing/QA service calls these methods, never the preview API.

    Units are 1/10000 credit. The local ledger records the original charge and
    an immutable reversal, and queues a durable intent in the same transaction.
    No payment provider, balance transfer or retry delivery is performed here.
    """

    def __init__(self, engine):
        self.engine = engine
        metadata.create_all(engine)

    @staticmethod
    def _charge(conn, tenant, charge_id):
        row = (
            conn.execute(
                select(charges).where(
                    charges.c.tenant == tenant, charges.c.charge_id == charge_id
                )
            )
            .mappings()
            .first()
        )
        return Charge(**row) if row else None

    def register_charge(self, charge: Charge, *, authorize):
        charge.validate()
        if authorize(charge) is not True:
            raise PermissionError("Trusted charge import denied")
        try:
            with self.engine.begin() as conn:
                conn.execute(insert(charges).values(**vars(charge)))
            return True
        except IntegrityError:
            with self.engine.connect() as conn:
                if self._charge(conn, charge.tenant, charge.charge_id) == charge:
                    return False
            raise ValueError("Conflicting authoritative charge identity") from None

    def settle(
        self,
        tenant: str,
        charge_id: str,
        *,
        actor: str,
        qa_sha256: str,
        accepted: bool,
        authorize,
    ):
        if (
            not actor
            or not re.fullmatch("[0-9a-f]{64}", qa_sha256)
            or type(accepted) is not bool
        ):
            raise ValueError("Invalid QA decision")

        def existing(conn):
            return (
                conn.execute(
                    select(decisions).where(
                        decisions.c.tenant == tenant, decisions.c.charge_id == charge_id
                    )
                )
                .mappings()
                .first()
            )

        with self.engine.connect() as conn:
            charge = self._charge(conn, tenant, charge_id)
        if charge is None or authorize(charge, actor, qa_sha256, accepted) is not True:
            raise PermissionError("Billing decision denied")
        next_attempt = (
            charge.attempt + 1
            if not accepted and charge.attempt <= charge.max_retries
            else None
        )
        pin = sha256_hex(
            canonical_json(
                {"charge": vars(charge), "qa_sha256": qa_sha256, "accepted": accepted}
            )
        )
        item = {
            "tenant": tenant,
            "charge_id": charge_id,
            "decision_sha256": pin,
            "qa_sha256": qa_sha256,
            "refund_units": 0 if accepted else charge.units,
            "retry_attempt": next_attempt,
        }
        try:
            with self.engine.begin() as conn:
                if authorize(charge, actor, qa_sha256, accepted) is not True:
                    raise PermissionError("Billing decision revoked")
                conn.execute(insert(decisions).values(**item))
                if next_attempt is not None:
                    conn.execute(
                        insert(retry_intents).values(
                            tenant=tenant,
                            run_id=charge.run_id,
                            attempt=next_attempt,
                            charge_id=charge_id,
                        )
                    )
            return item, False
        except IntegrityError:
            with self.engine.connect() as conn:
                prior = existing(conn)
                if (
                    prior
                    and dict(prior) == item
                    and authorize(charge, actor, qa_sha256, accepted) is True
                ):
                    return dict(prior), True
            raise ValueError("Conflicting settlement or retry intent") from None

    def net_charge_units(self, tenant: str, charge_id: str) -> int:
        with self.engine.connect() as conn:
            charge = self._charge(conn, tenant, charge_id)
            if charge is None:
                raise ValueError("Unknown scoped charge")
            refunded = conn.execute(
                select(func.coalesce(func.sum(decisions.c.refund_units), 0)).where(
                    decisions.c.tenant == tenant, decisions.c.charge_id == charge_id
                )
            ).scalar_one()
            return charge.units - refunded
