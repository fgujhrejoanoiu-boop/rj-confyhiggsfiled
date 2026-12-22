# R17-F21 local singleflight cache

A bounded one-event-loop bytes cache is available to trusted internal
service code. Each request must be independently authorized before calling
get_or_load, scoped by tenant, authorization scope, resource key and
representation. Include every relevant version/permission/representation
dimension; invalidate on changes. Never put secrets or untrusted user-defined
loaders into this cache. No public route invokes the loader.

The cache uses a process-local LRU, monotonic expiry, max entry/byte/value
and simultaneous load bounds. Concurrent callers share a task; canceling
one waiter does not cancel the shared load. Invalidation cancels/marks a
flight to prevent stale repopulation. Loaders must cooperate with cancellation;
an uncooperative coroutine can still occupy a bounded flight slot. Failures,
over-limit responses and timeouts never become valid cache entries. Shutdown
must be awaited by the integrating application. No distributed Redis,
streaming proxy, invalidation bus or production authorization is supplied.

The projection HTTP endpoint remains degraded and explicitly labels
caller-provided measurements as unverified. Cache identity uses a structured
tuple digest, avoiding delimiter collision. Optional acknowledgment only
after persisted reservation; no claimed cache warming or actual SLA.

Run `PYTHONPATH=. python scripts/ci/benchmark_r17_f21_local_cache.py`
to exercise a synthetic 10ms loader for 30 repeated calls, then 30 warmed
cache calls. This is local illustrative data, not a production latency or
40% p95 target measurement. Unit tests cover coalescing, waiter cancellation,
tenancy/scope separation, TTL/LRU, invalidation, capacity and deadlines.
