# R17-F18 local encryption and metadata-only catalog

The separate local crypto page performs AES-256-GCM via WebCrypto using a
random 32-byte key and fresh 12-byte random nonce, 16-byte tag, and context AAD
(tenant, vault, key identifier). The key must be saved securely by the user;
it is not derived from a public key ID. No form submission or network fetch is
used by the module; CSP blocks connections. With a trusted HTTPS origin or
localhost, users may explicitly encrypt/decrypt locally and copy the envelope.
Clearing UI fields does not guarantee erasure of browser memory. This is
not remotely stored E2EE, production key management, or proof of an uncompromised
client/origin. The server metadata endpoint is separate and deliberately locked.

The catalog strictly checks cipher-specific nonce/tag sizes, hex and canonical
base64. It does not authenticate ciphertext using a secret key, does not store
ciphertext, and labels authorization/encryption as unverified. A public key ID
is not a cryptographic key commitment; the costly metadata-path PBKDF2 has
been removed, though the old helper remains for compatibility. V2 HMAC binds
metadata to the tenant. Legacy evidence does not retrospectively verify.
Free-text audit notes are not newly persisted and old note fields are masked
in metadata responses, not erased. No revoked record can reopen.

Run `node scripts/ci/test_r17_f18_local_crypto.mjs` with Node WebCrypto support.
It tests the exact module served by the local route, with synthetic data,
distinct nonces, altered tag/ciphertext, wrong key and wrong AAD context.
This is not rendered-browser or production E2EE evidence.
