# R17-F13 outbox worker (integration contract)

HTTP create commits a signed event and never dispatches it. Deploy a separate
trusted consumer using the F13 service, its shared durable database, an
operator-configured transport callback and a tenant-to-exact-HTTPS-target
allowlist. By default the allowlist is empty, so no event is sent. No client
HTTP route exposes claim, poll or delivery methods. The operator must not
derive target approvals from client request fields.

The consumer calls `poll_ready(tenant_id=..., worker_id=..., limit=...)`.
Alternatively it can call `deliver_once` for a known record ID. A claim is
persisted with optimistic locking and a bounded lease before transport runs.
The transport receives the committed event, exact allowed target, event ID as
idempotency key, signed-plan digest, attempt and opaque lease token. It returns
`accepted: true` plus the same event ID, outbox digest and lease token only
after acknowledging that specific attempt. A response with mismatched evidence
is unconfirmed. Failed attempts use persisted exponential delay and eventually
DLQ; expired claims can be recovered. Attempt count includes a claim abandoned
by a crashed worker. A late result cannot finalize an expired or replaced claim.

This is an at-least-once **integration contract**, not an exactly-once guarantee.
A crash after sending but before recording the acknowledgment may result in a
retry; the receiving service must deduplicate the stable event ID. The trusted
transport must enforce public DNS/IP resolution, redirect restrictions,
timeouts shorter than the lease, TLS, credentials, tenant-specific policy and
safe error handling. The service intentionally does not implement arbitrary HTTP
egress or instantiate a live transport. Callback acknowledgment is not external
delivery evidence. Legacy unsigned-destination events are not dispatchable;
do not silently re-sign them. Production worker scheduling, destination
authorization, receiver interoperability, load and recovery drills remain open.
