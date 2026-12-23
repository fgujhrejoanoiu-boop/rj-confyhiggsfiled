"""Bounded capability handshake with authenticated policy and local fallback."""

from __future__ import annotations

import asyncio
import hashlib
import re
import time
import uuid
from collections.abc import Awaitable, Callable
from typing import Any

from core.r17_platform.db import R17FeatureRepository
from core.r17_platform.resilience import canonical_json

TRACE = re.compile(r"^[a-f0-9]{32}$")


class PeerUnavailable(Exception):
    """Trusted transport's transient connectivity/availability error."""


class StandaloneBridge:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        authorize: Callable[[str, str, str, int, str, str], bool],
        capability_probe: Callable[[dict[str, Any]], Awaitable[dict[str, Any]]],
        deadline_ms: int = 200,
        cooldown_seconds: int = 10,
    ):
        if not 1 <= deadline_ms <= 250 or not 1 <= cooldown_seconds <= 60:
            raise ValueError("Bounded bridge policy")
        self.repo = repo
        self.authorize = authorize
        self.probe = capability_probe
        self.deadline = deadline_ms / 1000
        self.cooldown = cooldown_seconds
        self.failed_until: dict[tuple[str, str], float] = {}
        self.in_flight: set[tuple[str, str]] = set()

    async def negotiate(
        self, *, tenant: str, actor: str, binding: str, version: int, trace_id: str
    ) -> dict[str, Any]:
        started = time.perf_counter()
        if (
            not isinstance(trace_id, str)
            or not TRACE.fullmatch(trace_id)
            or trace_id == "0" * 32
        ):
            raise ValueError("Invalid trace ID")

        def current():
            r = self.repo.get_by_id(tenant_id=tenant, resource_id=binding)
            if (
                r is None
                or r.status != "preview"
                or r.version != version
                or r.payload.get("standalone_capable") is not True
                or not self.authorize(
                    tenant,
                    actor,
                    binding,
                    version,
                    r.payload["platform_id"],
                    r.payload["proposal_digest"],
                )
            ):
                raise PermissionError("Bridge scope denied")
            return r

        rec = current()
        key = (tenant, rec.payload["platform_id"])
        payload = {
            "tenant": tenant,
            "binding": binding,
            "version": version,
            "platform": rec.payload["platform_id"],
            "sdk_version": rec.payload["sdk_version"],
            "proposal_digest": rec.payload["proposal_digest"],
            "trace_id": trace_id,
        }
        result = "standalone_local"
        reason = "peer_unavailable"
        now = time.monotonic()
        # Memory bound and per-tenant/platform circuit; no unbounded task queue.
        self.failed_until = {k: v for k, v in self.failed_until.items() if v > now}
        if key in self.failed_until or key in self.in_flight:
            reason = "circuit_open"
        elif len(self.in_flight) + len(self.failed_until) >= 256:
            reason = "bridge_capacity"
        else:
            self.in_flight.add(key)
            try:
                # Transport is operator supplied, read-only, authenticated and
                # cancellation-cooperative. No caller URL, credential or dispatch.
                reply = await asyncio.wait_for(
                    self.probe(dict(payload)), timeout=self.deadline
                )
                if (
                    not isinstance(reply, dict)
                    or set(reply)
                    != {
                        "tenant",
                        "binding",
                        "version",
                        "platform",
                        "sdk_version",
                        "proposal_digest",
                        "trace_id",
                        "compatible",
                    }
                    or any(reply.get(k) != v for k, v in payload.items())
                    or reply.get("compatible") is not True
                ):
                    raise ValueError("Peer response scope or contract mismatch")
                result = "peer_capability_confirmed"
                reason = "compatible"
            except (TimeoutError, PeerUnavailable):
                self.failed_until[key] = time.monotonic() + self.cooldown
            finally:
                self.in_flight.discard(key)
        if current().audit_checksum != rec.audit_checksum:
            raise PermissionError("Binding changed")
        event = {
            "specversion": "1.0",
            "id": str(uuid.uuid4()),
            "source": "/r17/platform-capability-bridge",
            "type": "com.atelier.r17.platform_capability_checked.v1",
            "subject": binding,
            "datacontenttype": "application/json",
            "traceid": trace_id,
            "data": {
                "tenant": tenant,
                "version": version,
                "platform": payload["platform"],
                "mode": result,
                "reason": reason,
                "proposal_digest": payload["proposal_digest"],
            },
        }
        return {
            "mode": result,
            "reason": reason,
            "event": event,
            "event_sha256": hashlib.sha256(canonical_json(event).encode()).hexdigest(),
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
            "binding_performed": False,
        }
