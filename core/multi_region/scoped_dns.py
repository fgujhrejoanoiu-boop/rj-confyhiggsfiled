"""Internal scoped DNS answer builder from trusted routing and probe data."""

from __future__ import annotations

import ipaddress
import time
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Any

from core.r17_platform.db import R17FeatureRepository


@dataclass(frozen=True)
class RegionProbe:
    observed_at: int
    healthy: bool
    replication_lag_ms: int
    applied_sequence: int


class ScopedDnsResolver:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        endpoints: Mapping[str, str],
        probes: Callable[[str, str], RegionProbe | None],
        authorize: Callable[[str, str, str, int, str, str, int], bool],
        max_probe_age: int = 15,
        max_read_lag_ms: int = 500,
    ):
        if not 1 <= max_probe_age <= 60 or not 0 <= max_read_lag_ms <= 10000:
            raise ValueError("Invalid routing policy")
        self.repo = repo
        self.endpoints = {
            region: ipaddress.ip_address(addr) for region, addr in endpoints.items()
        }
        self.probes = probes
        self.authorize = authorize
        self.max_age = max_probe_age
        self.max_lag = max_read_lag_ms

    def answer(
        self,
        *,
        tenant: str,
        actor: str,
        resource: str,
        version: int,
        qname: str,
        query_wire: bytes,
        operation: str,
        minimum_sequence: int = 0,
    ) -> dict[str, Any]:
        # All scope and read sequence come from the trusted gateway, not DNS client labels.
        import dns.message
        import dns.opcode
        import dns.rdatatype
        import dns.rdataclass
        import dns.rrset
        import dns.name

        if (
            operation not in ("read", "write")
            or type(minimum_sequence) is not int
            or not 0 <= minimum_sequence < 2**63
        ):
            raise ValueError("Invalid request consistency scope")
        if len(query_wire) > 512 or not qname.endswith("."):
            raise ValueError("Invalid DNS query")
        name = dns.name.from_text(qname)
        query = dns.message.from_wire(query_wire)
        if (
            query.opcode() != dns.opcode.QUERY
            or query.flags & 0x8000
            or len(query.question) != 1
            or query.answer
            or query.authority
            or query.additional
        ):
            raise ValueError("Only one plain DNS question supported")
        question = query.question[0]
        if (
            question.name != name
            or question.rdclass != dns.rdataclass.IN
            or question.rdtype not in (dns.rdatatype.A, dns.rdatatype.AAAA)
        ):
            raise ValueError("Question outside approved DNS scope")

        def current():
            row = self.repo.get_by_id(tenant_id=tenant, resource_id=resource)
            if (
                row is None
                or row.status != "preview"
                or row.version != version
                or not self.authorize(
                    tenant,
                    actor,
                    resource,
                    version,
                    name.to_text(),
                    operation,
                    minimum_sequence,
                )
            ):
                raise PermissionError("Route scope denied")
            return row

        row = current()
        home = row.payload["home_region"]
        mode = row.payload["consistency_mode"]
        regions = [home]
        if operation == "read" and mode in ("bounded_staleness", "session"):
            regions.extend(row.payload["replica_regions"])
        now = int(time.time())
        selected = None
        for region in regions:
            address = self.endpoints.get(region)
            probe = self.probes(tenant, region)
            if (
                address is None
                or address.version != (4 if question.rdtype == dns.rdatatype.A else 6)
                or not isinstance(probe, RegionProbe)
                or probe.healthy is not True
                or type(probe.observed_at) is not int
                or not 0 <= now - probe.observed_at < self.max_age
                or type(probe.applied_sequence) is not int
                or probe.applied_sequence < minimum_sequence
                or type(probe.replication_lag_ms) is not int
                or probe.replication_lag_ms < 0
                or (region != home and probe.replication_lag_ms > self.max_lag)
            ):
                continue
            selected = (region, address, probe)
            break
        if selected is None:
            raise RuntimeError("No eligible fresh region")
        region, address, probe = selected
        remaining = self.max_age - (int(time.time()) - probe.observed_at)
        if (
            remaining <= 0
            or current().audit_checksum != row.audit_checksum
            or self.probes(tenant, region) != probe
        ):
            raise PermissionError("Routing evidence became stale")
        reply = dns.message.make_response(query, recursion_available=False)
        reply.answer.append(
            dns.rrset.from_text(
                question.name, min(5, remaining), "IN", question.rdtype, str(address)
            )
        )
        return {
            "region": region,
            "version": version,
            "dns_wire": reply.to_wire(),
            "source": "configured_probe",
            "replication_verified": False,
        }
