# R17-F32: pure WebAssembly numeric hook worker

Part of #1. A narrow opt-in runtime for a quarantined manifest with exactly
the `pure_compute` capability and a declared event. The operator must
configure a fail-closed policy binding the tenant, actor, resource, current
version, event, reviewed manifest digest, approved binary digest and input.
The policy must confirm artifact provenance and authorization independently.
No general marketplace activation or public execution endpoint is added.

Actual Wasmtime executes only bounded binary WebAssembly exposing precisely
run(i32) -> i32, no host imports/WASI, single store and instance, disabled
threads/memory64/multi-memory, explicit 256 KiB memory, zero table capacity,
128 KiB Wasm stack, 100,000 fuel. A fresh engine/store is used per invocation
and authorization/current manifest checked before returning the result.
No output persisted, no access to files, network or host callbacks via the
module. Compiler resource bounds and runtime implementation security still
require isolated, resource-constrained workers; fuel alone is not a process
sandbox. No untrusted module should run in the API process.

```sh
python -m pip install wasmtime==51.0.0
PYTHONPATH=. python -m pytest -q -s -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f32_isolated.py scripts/ci/test_r17_f32_pure_wasm.py
```

Native fixture doubles 21 to 42, rejects unapproved bytes, actor/tenant/
event/version/input mismatch, disabled/revoked policy, WASI imports,
infinite loop (fuel trap), over-limit initial memory and wrong ABI.
Cold fixture measurement 2.865 ms on local machine, not a production SLA.
Marketplace trust chain, streaming events, real R22 policy, dependency
resolution, isolated process hosting, full hosted CI remain open.
