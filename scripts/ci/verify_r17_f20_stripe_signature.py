"""Independent Stripe SDK parity with synthetic signed raw bytes; no network."""

import hashlib
import hmac
import json
import logging
import time

import stripe
from core.billing_metering.provider_receipts import verify_stripe_signature


def main():
    raw = json.dumps(
        {
            "id": "evt_fixture",
            "object": "event",
            "type": "invoice.paid",
            "data": {"object": {"id": "in_fixture", "object": "invoice"}},
        },
        separators=(",", ":"),
    ).encode()
    secret = "whsec_synthetic_fixture_not_live"
    timestamp = int(time.time())
    sig = hmac.new(
        secret.encode(), str(timestamp).encode() + b"." + raw, hashlib.sha256
    ).hexdigest()
    header = f"t={timestamp},v1={sig}"
    verify_stripe_signature(raw, header, secret.encode(), now=timestamp)
    event = stripe.Webhook.construct_event(raw, header, secret)
    assert event.id == "evt_fixture"
    try:
        stripe.Webhook.construct_event(raw + b" ", header, secret)
    except stripe.SignatureVerificationError:
        pass
    else:
        raise AssertionError("Stripe SDK accepted altered raw body")
    try:
        verify_stripe_signature(raw + b" ", header, secret.encode(), now=timestamp)
    except ValueError:
        pass
    else:
        raise AssertionError("Local verifier accepted altered raw body")
    logging.info(
        "Stripe SDK/raw-byte signature parity passed; altered payload rejected by both."
    )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
