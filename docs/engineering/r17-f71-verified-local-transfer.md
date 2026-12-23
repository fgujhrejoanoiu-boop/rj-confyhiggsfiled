# F71 verified local transfer

The optional worker component `VerifiedChunkStore` resolves the current manifest
and read/publish authorization through a trusted server-owned callback. It validates
ordered BLAKE3-256 chunk digests, lengths and whole SHA-256 before releasing any
assembled data. SQLite gives durable out-of-order uploads and atomic idempotent retries.
Scope includes tenant, artifact, revision and all manifest expectations. The component
never loads model weights. Per-chunk cap 1 MiB; per-artifact cap 64 MiB; default tenant
quota 128 MiB. Use a private local database, not a shared public artifact directory.
This is bounded local transport, not the final 15 GB streaming R2 registry. Production
R22 resolver, independently signed provenance, garbage collection/global quotas,
R2 multipart lifecycle and GPU pod throughput remain open. Existing CRUD is still
a manifest draft, not a publishing endpoint.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f71_verified_chunks.py`
with blake3 installed.
