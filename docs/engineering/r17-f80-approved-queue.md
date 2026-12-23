# F80 local governed shot queue
The existing API remains an unapproved proposal. A separate trusted worker can
enqueue a pinned reviewer Ed25519-signed batch descriptor (tenant, plan digest,
policy revision, immutable seeds, retry and reservation cap, approval expiry).
Current server-owned policy must independently validate authorization, plan
safety and cost before enqueue, claim and checkpoint. Each attempt reserves an
integer micro-USD estimate atomically; expired attempts retain reservations
conservatively. SQLite leases use unique fences, enforce retry/budget limits and
persist exact output digest checkpoints; replay of identical bytes is idempotent,
changed or stale results fail. Cancellation blocks subsequent claims/checkpoints.
Checkpoint stores hash only, not asset bytes; real worker storage must preserve
and verify bytes separately. No GPU dispatch, NL compilation, classifier, actual
spend, R03/R38/OWN-12 or C2PA integration. No settlement or provider action.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f80_approved_queue.py`
with cryptography.
