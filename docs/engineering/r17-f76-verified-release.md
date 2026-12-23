# F76 optional verified byte-release boundary
The current intake API is unchanged and cannot release assets. An opt-in trusted
asset delivery worker may require two distinct pinned Ed25519 authorities:
classifier assessment (exact asset hash, model pin, policy revision, category,
integer basis-point scores and expiry) and reviewer approval binding the signed
assessment. A current server-owned policy lookup must authorize the exact
tenant/asset before and after evaluation. Unknown categories, hard blocks, risk
scores at/above thresholds, stale or tampered evidence, relaxed policy and
single-signer approvals fail closed. Thresholds never exceed the prior 0.25 cap.
The fixture uses a generated harmless solid-color PNG and synthetic signed
assessment; it is not a real SigLIP classifier, reviewer or production escape-rate
measurement. Production identity, policy/classifier integration, audit pipeline
and mandatory enforcement before every asset delivery remain open.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f76_verified_release.py`
with cryptography and Pillow installed.
