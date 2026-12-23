# R17-F36: authenticated scoped DNS response builder

Part of #1. A separate trusted gateway may invoke ScopedDnsResolver with
approved tenant, actor, directory ID/version, DNS question name, operation
and minimum applied sequence. Operator-configured region IP addresses
and trusted tenant/region probe callback are required; neither client
provided health nor caller-reported latency is authoritative. Pass only
measured authenticated probe evidence and an authorized session sequence.
No public DNS listener is added; no provider contact or DNS provisioning.

Uses actual dnspython message parsing and serialization, only exact
IN A/AAAA question. Home is preferred and writes/strong-home stay home;
read fallback for session/bounded-staleness requires a fresh healthy
probe, eligible configured address, lag threshold and applied sequence.
No eligible region fails closed. Checks current record/version/policy and
selected probe again before answering; answer TTL max 5 seconds and bounded
by probe freshness. It does not prove replication correctness or
DNSSEC/authenticated resolver identity; gateway policy and actual replica
replication/health transport must be established separately. Never publish
private tenant routing via unauthenticated DNS.

```sh
python -m pip install dnspython==2.9.2
PYTHONPATH=. python -m pytest -q -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f36_isolated.py scripts/ci/test_r17_f36_scoped_dns.py
```

Local fixture uses reserved documentation IPs and .invalid names. Real wire
answer parsed, preferred home/fallback read, unavailable home write,
stale/lag/sequence denial, wrong question/tenant/actor/version, revoked or
draining denial. No provider DNS records or replicated data touched.
Geo-DNS rollout, production key/policy/health, active-active write conflict
resolution, latency under global load and hosted CI remain open.
