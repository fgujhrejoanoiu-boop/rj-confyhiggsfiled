# Optional verified F01 to F02 plan linkage

F02 now accepts an optional `lockfile_record_id` alongside the existing digest.
When supplied, it uses the installed F01 service to verify the tenant-scoped
signed manifest, schema version and digest. If F01 is not installed or the
record is invalid, linking fails closed. The new v3 worker plan signs the
record ID and exact observed version; legacy v2 requests retain their original
request fingerprint and signature. A linked plan never invokes the pool callback.
Later read/verify reports whether the exact link is current; deletion or any
version change marks it stale, blocks requeue and still permits cancellation.
This is a plan link, not execution or a verified weight artifact license.
Run the explicit combined test on a disposable checkout with F01 and F02:
`PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f02_f01_link.py`.
