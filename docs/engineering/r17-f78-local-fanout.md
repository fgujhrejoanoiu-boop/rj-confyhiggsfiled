# F78 local durable fabric fan-out
An opt-in trusted local worker accepts exact producer-HMAC event metadata and
requires a current tenant/pipeline/asset/provenance/target policy callback.
One SQLite transaction queues all authorized R09/R23/R02/R12 target references;
a denied target refuses the entire event. Each consumer can read its own
CloudEvents 1.0 structured envelope until it acknowledges the exact bytes.
Retry, duplicate/conflicting event IDs and acknowledgments are explicit.
No asset bytes or external network calls; these are local durable references,
not actual R09/R23/R02/R12 deliveries. The callback must bind authenticated
consumer identity and independently verify provenance/ReBAC; HMAC does not
prove C2PA. Offline mode stays local, but no GPU fallback or parity is measured.
Existing API remains a plan.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f78_local_fanout.py`
with cloudevents installed.
