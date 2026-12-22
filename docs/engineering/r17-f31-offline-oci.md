# R17-F31: offline OCI byte verification

Part of #1. For a trusted, isolated release worker, OfflineOciVerifier
verifies a detached Ed25519 signature over canonical release scope,
tenant, resource/version, stored preview manifest digest, index SHA-256
and opaque chart byte SHA-256. Key and actor/tenant/release policy must be
operator-configured, not supplied by an untrusted request. The explicit
configured key verifies a signature; this is not a Sigstore attestation or
proof of a trusted build. It does not generate a key or sign releases.

Verifies OCI index with direct image manifest descriptors only, validates
SHA-256/size of every manifest/config/layer blob and matches the exact
preview image set. External descriptors and unreferenced blobs rejected.
Validates config rootfs diff IDs against uncompressed bytes; supports raw
and gzip layers, with aggregate compressed and expanded limits. No
extraction, filesystem writes, registry calls, image execution or
cluster contact. Chart bytes are bound by signature only; no Helm render
or chart schema/installation verification. Current authorization/version
and release audit checksum checked before return. Public preview remains
unchanged. Use bounded isolated workers; no external release access granted.

```sh
PYTHONPATH=. python -m pytest -q -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f31_isolated.py scripts/ci/test_r17_f31_offline_oci.py
```

Fixture uses an actual gzip tar layer and chart, actual Ed25519 signature,
three OCI blobs, modified chart signature rejection, missing/corrupt/extra
blob denial, signed external descriptor denial, tenant/version/policy and
archived release rejection. Actual OCI layout export, Helm render/install,
vulnerability policy, trusted provenance infrastructure, disconnected
GitOps cold boot, browser and hosted CI remain open.
