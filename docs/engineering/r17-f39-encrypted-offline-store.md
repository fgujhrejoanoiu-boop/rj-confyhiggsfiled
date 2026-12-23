# R17-F39: native local SQLite encrypted draft delta store

Part of #1. A separate local process can create EncryptedOfflineStore using
a trusted file path, tenant/actor/device scope and a 32-byte key provided
by an authorized local credential/keychain adapter. No keychain or cloud
service is invoked by the module. Scope labels do not authenticate
callers. It has no API or generic IPC server.

Native SQLite WAL, FULL synchronous, BEGIN IMMEDIATE for atomic local
draft + ordered delta insertion. AES-256-GCM authenticates scope,
record/mutation ID, version; random 96-bit nonce, keyed request digest,
per-scope key check. Draft create/update/deletion tombstone with expected
version, per-mutation idempotent replay and conflict, bounded title and
10,000 retained deltas. Pending returns all local deltas; no server
acknowledgement or remote conflict reconciliation implemented. Metadata
IDs, sequence and versions are cleartext, not full SQLCipher. Payload
confidentiality/integrity is provided by application AEAD; external
anchoring to detect deletion/rollback of the database, key rotation,
authorized retention and secure file permissions remain required.

```sh
PYTHONPATH=. python -m pytest -q -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f39_isolated.py scripts/ci/test_r17_f39_offline_store.py
```

Fixture: concurrent idempotent update, stale version and conflicting ID,
durable recovery from a subprocess abrupt os._exit after committed write,
fresh connection pending sequence and tombstone, tenant separation,
wrong key and corrupt ciphertext denied; synthetic title not plaintext in
database fixture. This is not an actual power outage, full native product,
OS keychain, signed installer, GPU execution, network-off workflow or
reconnect sync. Electron/Tauri R10/R11 shell, R08 vault, remote receipt
and conflict UI, installer/notarization, resource measurements and hosted
CI still open.
