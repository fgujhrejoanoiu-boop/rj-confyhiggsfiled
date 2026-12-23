# F72 optional private handoff packet
A trusted host supplies current policy, scope, recipient public key, exact artifact
digest and approved node fingerprints. The local-only flag prevents sealing;
X25519/HKDF-SHA256 and AES-256-GCM protect bytes, and an Ed25519 desktop signature
binds the canonical manifest, ephemeral key, nonce and ciphertext digest.
The recipient checks current authorization, its pinned key, trusted desktop
signature and actual digest inventory before decrypting. A missing or mismatched
node is reported for review, never automatically installed. No network calls,
GPU dispatch or Tauri integration are implemented. Max artifact 8 MiB.
The host must authenticate keys, authoritative policy and inventory and deduplicate
job IDs before dispatch; this module is not a replay ledger or a latency guarantee.
Existing API remains a plan.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f72_secure_handoff.py`
with cryptography installed.
