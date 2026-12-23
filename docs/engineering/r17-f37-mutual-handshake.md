# R17-F37: mutually signed capability negotiation evidence

Part of #1. Trusted internal verification worker receives *independently*
configured Ed25519 tenant and partner public keys (distinct), and a
trusted policy covering requester, tenant/link/version, partner,
dataset and capability intersection. Both parties' signatures must
cover identical canonical scope: preview digest, tenant, partner, link,
version, dataset, both sorted capability offers, random 256-bit nonce
(hex), issue and expiry times. Offers must be subsets of the reviewed
preview and have nonempty intersection; expiry at most 300 seconds.
Verify both signatures, recheck current policy and preview before and
after a durable nonce reservation. Scope-specific composite SQL key
rejects concurrent and restart replay. Stores nonce hash, statement
digest and non-authoritative evidence, not private keys or raw token.
No acquisition of keys or partner contact, no access token, no data
transfer or grant. Evidence storage is not an authorization database,
and operator must implement expiry/retention without permitting replay.
Production mutual trust/key distribution/rotation, R08 encryption,
R22 policy, dataset row isolation and actual scoped grant revocation
are not established. Public preview remains unchanged.

```sh
PYTHONPATH=. python -m pytest -q -s -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f37_isolated.py scripts/ci/test_r17_f37_mutual_handshake.py
```

Actual Ed25519 fixture verifies two independent signatures, intersected
capabilities, rejects wrong signature, unauthorized scope, expiration,
extra capabilities, suspended/revoked policy. Concurrent one-use nonce
reservation: one succeeds, one replay denied; fresh repository rejects
replay. Only local synthetic keys used; never contacts a partner.
No hosted CI or live negotiation SLA claim.
