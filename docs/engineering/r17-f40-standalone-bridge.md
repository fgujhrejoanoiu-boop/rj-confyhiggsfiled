# R17-F40: bounded standalone capability bridge

Part of #1. Separate trusted worker, not a public binding or action
endpoint. Existing preview must be current and standalone-capable,
with trusted tenant/actor/resource/version/platform/proposal policy.
Operator supplies a read-only, authenticated and cancellation-cooperative
peer capability transport, not a caller-provided URL. It receives only
scoped identity, SDK version, proposal digest and trace ID. Response
must echo exact scope and confirm compatible; mismatches fail closed
rather than count as availability failures. No provider token issued,
no pipeline stage executed or binding promotion.

Transient timeout or explicitly classified PeerUnavailable falls back to
local standalone mode. Per-tenant/platform monotonic cooldown and
bounded in-flight capacity prevent repeated peer calls; cache is local to
one event loop/worker, not distributed. Deadline bounded at 250 ms; timeout
assumes transport cooperates with cancellation and not a hard process
deadline. Builds a structured CloudEvents 1.0 object and SHA-256 of
canonical bytes, with correlation trace ID. No bus publish happens.
Returns local-mode evidence, not execution of a standalone application.

```sh
PYTHONPATH=. python -m pytest -q -s -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f40_isolated.py scripts/ci/test_r17_f40_standalone_bridge.py
```

Real loopback aiohttp HTTP fixture confirms exact echo, wrong tenant
response rejection, slow-peer timeout (80ms configured), circuit-open
no transport call, independent second tenant, revoked/unbound policy.
No real sibling service contacted. Authenticated production SDK/transport,
OIDC/ReBAC propagation, durable event delivery, true standalone workflows,
cross-repo staging and measured production SLAs still open.
