# R17-F41: signed profile-bound artifact verification

Part of #2. Existing signed shape profile remains a planned GPU profile.
An opt-in trusted worker verifies the current profile HMAC and exact
tenant/actor/resource/version/plan digest, configured producer identity,
graph and weights SHA-256 and runtime identifier against explicit
operator policy. The independent pinned producer public key verifies
Ed25519 signature over canonical versioned statement including all that
identity (excluding reviewer actor) and exact engine bytes SHA-256/size.
Bytes are bounded to 64 MiB. Rechecks resource/current authorization
before return. This does not load, deserialize, compile or execute an
engine, issue an access token, authorize deployment or promote public
profile state. Verify immediately before loading in a properly isolated
authorized backend; do not cache a boolean independently of exact bytes,
identity and current policy. Actual producer trust chain and key rotation
must be operator-managed.

```sh
PYTHONPATH=. python -m pytest -q -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f41_isolated.py scripts/ci/test_r17_f41_verified_artifact.py
```

Local fixture is intentionally synthetic bytes, actual Ed25519 key and
signature, trusted graph/weights/runtime IDs. Verifies digest binding;
rejects modified bytes, wrong tenant/version/actor/producer/graph/weights/
runtime, revoked and cancelled policy. No GPU, TensorRT, runtime loading
or speedup claim. Integration with existing actual denoiser compiler,
real engine/cache producer attestation, KMS, authenticated model weights,
NVIDIA GPU compilation/refit and performance tests, browser and CI remain
open. No base or existing shared files modified.
