"""Internal Stripe signature and durable invoice-event inbox.

No API route, payer action, Stripe SDK call or entitlement mutation occurs here.
The operator provisions a dedicated table and trusted customer mapping first.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import re
import time
from collections.abc import Mapping

from sqlalchemy import Boolean, Column, Integer, MetaData, String, Table, select
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError

metadata = MetaData()
receipts = Table(
    "r17_f20_provider_receipts",
    metadata,
    Column("event_id", String(128), primary_key=True),
    Column("tenant_id", String(128), nullable=False),
    Column("customer_ref", String(128), nullable=False),
    Column("invoice_ref", String(128), nullable=False),
    Column("event_type", String(64), nullable=False),
    Column("live_mode", Boolean, nullable=False),
    Column("amount_paid", Integer, nullable=False),
    Column("currency", String(3), nullable=False),
    Column("payload_digest", String(64), nullable=False),
)


def install_receipt_schema(engine: Engine):
    """Explicit operator provisioning; no route automatically creates schema."""
    metadata.create_all(engine)


def verify_stripe_signature(
    raw: bytes,
    header: str,
    secret: bytes,
    *,
    now: int | None = None,
    tolerance_seconds: int = 300,
):
    if (
        not isinstance(raw, bytes)
        or not 1 <= len(raw) <= 262144
        or not isinstance(header, str)
        or len(header) > 4096
        or len(secret) < 16
        or not 1 <= tolerance_seconds <= 300
    ):
        raise ValueError("Invalid webhook verification input.")
    timestamps = []
    signatures = []
    for part in header.split(","):
        key, sep, value = part.strip().partition("=")
        if not sep:
            raise ValueError("Malformed Stripe signature.")
        if key == "t":
            timestamps.append(value)
        if key == "v1":
            signatures.append(value)
    if (
        len(timestamps) != 1
        or not re.fullmatch(r"[0-9]{1,12}", timestamps[0])
        or not 1 <= len(signatures) <= 16
    ):
        raise ValueError("Malformed Stripe signature.")
    stamp = int(timestamps[0])
    now = int(time.time()) if now is None else now
    if abs(now - stamp) > tolerance_seconds:
        raise ValueError("Stripe signature timestamp outside tolerance.")
    expected = hmac.new(
        secret, timestamps[0].encode("ascii") + b"." + raw, hashlib.sha256
    ).hexdigest()
    if not any(
        re.fullmatch(r"[0-9a-f]{64}", s) and hmac.compare_digest(s, expected)
        for s in signatures
    ):
        raise ValueError("Invalid Stripe signature.")


def _unique(pairs):
    out = {}
    for k, v in pairs:
        if k in out:
            raise ValueError("Duplicate event JSON key.")
        out[k] = v
    return out


def _match(pattern, value):
    return isinstance(value, str) and re.fullmatch(pattern, value)


def ingest_invoice_receipt(
    engine: Engine,
    *,
    raw: bytes,
    signature: str,
    signing_secret: bytes,
    customer_to_tenant: Mapping[str, str],
    expected_live_mode: bool = False,
    expected_account: str | None = None,
    now: int | None = None,
) -> tuple[dict, bool]:
    """Authenticate raw bytes, resolve configured tenant, persist once by event ID.

    Caller must own endpoint secret and account mapping. Does not change billing
    state, send Stripe API calls or claim independent reconciliation.
    """
    if type(expected_live_mode) is not bool:
        raise ValueError("Explicit live/test mode required.")
    verify_stripe_signature(raw, signature, signing_secret, now=now)
    try:
        event = json.loads(raw, object_pairs_hook=_unique)
        obj = event["data"]["object"]
        if not isinstance(event, dict) or not isinstance(obj, dict):
            raise ValueError()
    except (ValueError, TypeError, KeyError, RecursionError) as exc:
        raise ValueError("Malformed invoice event.") from exc
    event_id = event.get("id")
    kind = event.get("type")
    customer = obj.get("customer")
    invoice = obj.get("id")
    amount = obj.get("amount_paid")
    currency = obj.get("currency")
    if (
        not _match(r"evt_[A-Za-z0-9_]{1,124}", event_id)
        or event.get("object") != "event"
        or not isinstance(kind, str)
        or kind not in {"invoice.paid", "invoice.payment_failed"}
        or event.get("livemode") is not expected_live_mode
        or event.get("account") != expected_account
        or obj.get("object") != "invoice"
        or not _match(r"in_[A-Za-z0-9_]{1,125}", invoice)
        or not _match(r"cus_[A-Za-z0-9_]{1,124}", customer)
        or not _match(r"[a-z]{3}", currency)
        or type(amount) is not int
        or not 0 <= amount <= 2_000_000_000
        or (kind == "invoice.paid" and obj.get("status") != "paid")
    ):
        raise ValueError("Unsupported or inconsistent invoice event.")
    tenant = customer_to_tenant.get(customer)
    if not isinstance(tenant, str) or not 1 <= len(tenant) <= 128:
        raise PermissionError("Stripe customer is not mapped by the operator.")
    row = dict(
        event_id=event_id,
        tenant_id=tenant,
        customer_ref=customer,
        invoice_ref=invoice,
        event_type=kind,
        live_mode=expected_live_mode,
        amount_paid=amount,
        currency=currency,
        payload_digest=hashlib.sha256(raw).hexdigest(),
    )
    try:
        with engine.begin() as conn:
            conn.execute(receipts.insert().values(**row))
    except IntegrityError:
        with engine.connect() as conn:
            existing = (
                conn.execute(select(receipts).where(receipts.c.event_id == event_id))
                .mappings()
                .first()
            )
        if existing is None or dict(existing) != row:
            raise ValueError("Conflicting duplicate Stripe event.")
        return row, True
    return row, False
