# R17-F20 authenticated provider receipt inbox

The existing HTTP billing path remains an illustrative local estimate.
It never invokes Stripe or issues entitlement/invoice confirmation.
Strict integer usage, valid calendar period and aggregate bounds prevent
fractional coercion/ledger integer overflow; new estimate requests record
one billing_estimate operation rather than submitting customer-supplied
usage into the authoritative metering ledger. Historical ledger entries
are not rewritten. Pricing remains illustrative-v1, not a released catalog.

The internal provider_receipts module validates Stripe-style HMAC-SHA256
over timestamp + exact raw request bytes, bounded 300-second tolerance in
both directions, and accepts multiple v1 signatures for rotation.
Only matching invoice.paid/invoice.payment_failed events in the configured
test/live and account scope, mapped by a trusted operator customer map,
are stored. The durable event ID primary key prevents duplicate receipt
insertion; conflicting raw payload or tenant mapping refuses a replay.
Only a bounded projection and raw payload digest are kept. No payment
action, checkout, Stripe API call, billing state change or entitlement
grant is performed. This is internal, not an exposed authenticated webhook
route. Deploy the dedicated SQL schema and configure a separate endpoint
secret, trusted account/customer mapping, provider event ordering/reconciliation
and policy-reviewed consumer before use. Do not reuse the API signing secret.

Independent verification:
```sh
PYTHONPATH=. python scripts/ci/verify_r17_f20_stripe_signature.py
```
Requires the Stripe Python SDK in the test environment. Synthetic signature
verification parity and byte tampering checks do not access Stripe.
SQLite concurrent receipt creation, reopen/replay, scope, expiry and conflict
tests run in the isolated unit suite. Real Stripe sandbox webhook delivery,
production Postgres, authoritative metering and entitlement latency remain open.
