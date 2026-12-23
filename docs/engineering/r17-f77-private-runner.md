# F77 opt-in private local runner

The existing API remains encrypted draft-only. This private worker accepts an
approved immutable listing revision and creator, exact graph SHA-256 and integer
micro-USD projected royalty. Current trusted policy must authorize publication
and invocation before/after work. Only a bounded pure image chain (grayscale
and invert, up to eight steps) is accepted; no arbitrary Comfy nodes or code.
AES-256-GCM protects graph and stored output with purpose-separated scope AAD;
caller receives only rendered PNG, projected royalty and replay status.
SQLite serializes buyer/tenant cumulative budget and run-id replay; the caller
must supply current authoritative budget and server key. No payment, settlement,
external dispatch, R22 identity/KMS rotation, general DAG or model execution.
Hidden graph is server-only, not protection against output-based inference.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f77_private_runner.py`
with Pillow and cryptography.
