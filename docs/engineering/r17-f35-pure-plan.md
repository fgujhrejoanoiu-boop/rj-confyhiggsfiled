# R17-F35: bounded pure plan evaluation

Part of #1. Validates exact declared DAG nodes, rejects duplicates,
unknown edge endpoints, cycles and oversized edge lists. Opt-in trusted
worker accepts only a fixed numeric recipe of literal, sum, min or max
operations, <=20 steps and current preview's max_iterations. Integer
inputs/results bounded. No arbitrary code, external calls, LLM,
self-modification, optimization loop, or provider dispatch. It evaluates
in dependency order, checks current tenant, actor, run/version, plan and
recipe digest with an explicit operator policy, and rechecks before
persisting/returning an immutable HMAC-protected numeric receipt.

Composite SQL primary key makes same-version concurrent calls converge
on one receipt; differing recipe is rejected. A separate trusted worker
key protects stored receipt bytes, not the confidentiality of numeric
results. No raw secrets or private artifacts in this contract. Use
operator-managed keys/DB access, migration and retention. This is a pure
read/compute-only prototype with durable evidence, not a sandbox for
agent tools. No public CRUD claim of execution started or completed.
Revocation prevents new reads; previously returned results are not revoked.

```sh
PYTHONPATH=. python -m pytest -q -s -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f35_isolated.py scripts/ci/test_r17_f35_pure_plan.py
```

Tests verify declared graph restrictions, concurrent result reservation,
restart via fresh repository, recipe mismatch, cross-tenant/version/actor
and revoked/halted denial, HMAC tamper rejection. Synthetic 20+22 plan
result 42; no production startup SLA. Full R11/R38 and R22 integration,
authorized sandbox/tool execution design, hosted CI and browser evidence
are still open.
