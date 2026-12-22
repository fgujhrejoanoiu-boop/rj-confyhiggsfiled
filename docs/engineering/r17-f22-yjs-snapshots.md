# R17-F22 durable snapshot merge (Part of #1)

`YjsSnapshotStore` is an internal, opt-in Yjs v1 full-snapshot merge using the native y-py 0.6.2 CRDT engine and SQLAlchemy composite tenant/room/document keys. Every read/write invokes a trusted document policy with an authenticated principal; writes reauthorize before a version-conditional database transaction. Snapshot size is bounded; the checksum detects corruption, not privileged tampering. A stale or racing writer must fetch the current version, merge locally and retry. No document bytes or token are exposed by the metadata preview REST routes. No background service is started.

Install the optional native runtime in the internal worker: `python -m pip install y-py==0.6.2`. Run `PYTHONPATH=. python -m pytest -q -o asyncio_default_fixture_loop_scope=function scripts/ci/test_r17_f22_yjs_store.py tests-unit/test_r17_f22_isolated.py`. The integration suite exercises two independent editors with divergent snapshots, 25 independent replicas merged in sequence (not concurrent network clients), restart, tenant isolation, policy revocation, stale/concurrent writes, malformed and oversized input.

This accepts trusted full v1 snapshots, not arbitrary incremental frames; native decoder resource isolation, full document permission provider, WebSocket transport/presence, Redis fan-out, production migration/retention and measured 25-client latency remain open. No hosted CI or production SLA claim.

Independent interoperability: install yjs@13.6.31 with npm in a disposable directory and set YJS_NODE_DIR to its installed module directory; run `PYTHONPATH=. python scripts/ci/verify_r17_f22_yjs_interop.py`. JavaScript Yjs and native y-py exchanged concurrent full snapshots and converged on identical text.
