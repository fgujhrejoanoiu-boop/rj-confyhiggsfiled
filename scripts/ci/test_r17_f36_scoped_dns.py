import time

import dns.message
import pytest

from core.multi_region.scoped_dns import RegionProbe, ScopedDnsResolver
from core.multi_region.active_active_multi_region_geo_replication_service import (
    MultiRegionGeoService,
)
from core.r17_platform.db import R17Batch1Database


def test_real_dns_wire_and_fail_closed(tmp_path):
    db = R17Batch1Database.from_sqlite_path(tmp_path / "routing.db")
    service = MultiRegionGeoService(db, signing_secret=b"fixture" * 8)
    row, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="route",
        raw_payload={
            "home_region": "us-east",
            "replica_regions": ["eu-west"],
            "consistency_mode": "session",
        },
    )
    rid = row["id"]
    qname = "tenant-a.fixture.invalid."
    now = int(time.time())
    health = {
        "us-east": RegionProbe(now, True, 0, 12),
        "eu-west": RegionProbe(now, True, 90, 12),
    }
    enabled = True

    def policy(t, a, r, v, q, o, s):
        return enabled and (t, a, r, v, q) == ("a", "alice", rid, 1, qname)

    resolver = ScopedDnsResolver(
        service.repo,
        endpoints={"us-east": "192.0.2.1", "eu-west": "192.0.2.2"},
        probes=lambda t, r: health.get(r) if t == "a" else None,
        authorize=policy,
    )
    wire = dns.message.make_query(qname, "A").to_wire()
    args = dict(
        tenant="a",
        actor="alice",
        resource=rid,
        version=1,
        qname=qname,
        query_wire=wire,
        operation="read",
        minimum_sequence=11,
    )
    first = resolver.answer(**args)
    reply = dns.message.from_wire(first["dns_wire"])
    assert first["region"] == "us-east" and reply.answer[0][0].address == "192.0.2.1"
    assert 0 < reply.answer[0].ttl <= 5
    health["us-east"] = RegionProbe(now, False, 0, 12)
    fallback = resolver.answer(**args)
    assert fallback["region"] == "eu-west"
    assert (
        dns.message.from_wire(fallback["dns_wire"]).answer[0][0].address == "192.0.2.2"
    )
    with pytest.raises(RuntimeError, match="No eligible"):
        resolver.answer(**(args | {"operation": "write"}))
    with pytest.raises(RuntimeError, match="No eligible"):
        resolver.answer(**(args | {"minimum_sequence": 13}))
    health["eu-west"] = RegionProbe(now, True, 600, 12)
    with pytest.raises(RuntimeError, match="No eligible"):
        resolver.answer(**args)
    health["eu-west"] = RegionProbe(now - 60, True, 0, 12)
    with pytest.raises(RuntimeError, match="No eligible"):
        resolver.answer(**args)
    health["eu-west"] = RegionProbe(now, True, 0, 12)
    for change in [{"tenant": "b"}, {"actor": "mallory"}, {"version": 2}]:
        with pytest.raises(PermissionError):
            resolver.answer(**(args | change))
    with pytest.raises(ValueError):
        resolver.answer(
            **(
                args
                | {
                    "query_wire": dns.message.make_query(
                        "other.invalid.", "A"
                    ).to_wire()
                }
            )
        )
    enabled = False
    with pytest.raises(PermissionError):
        resolver.answer(**args)
    enabled = True
    service.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=rid,
        raw_payload={"expected_version": 1, "status": "draining"},
    )
    with pytest.raises(PermissionError):
        resolver.answer(**args)
