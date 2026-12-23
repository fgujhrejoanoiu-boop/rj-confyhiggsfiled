"""Shared Layer 2 cryptography, DAG compiler, per-tenant resilience, rate limiting, and CloudEvents."""

from __future__ import annotations

import collections
import hashlib
import hmac
import ipaddress
import json
import secrets
import time
import urllib.parse
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable, TypeVar

CONNECT_TIMEOUT_MS = 1500
SYNC_TIMEOUT_MS = 5000
MEDIA_PDF_TIMEOUT_MS = 30000
DEFAULT_CIRCUIT_FAILURE_THRESHOLD = 5
DEFAULT_CIRCUIT_OPEN_SECONDS = 30.0
DEFAULT_HEALTHZ_PROBE_SECONDS = 15.0

T = TypeVar("T")


def canonical_json(data: Any) -> str:
    return json.dumps(data, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def sha256_hex(data: str | bytes) -> str:
    raw = data.encode("utf-8") if isinstance(data, str) else data
    return hashlib.sha256(raw).hexdigest()


def hmac_sha256_hex(secret: bytes, payload: str | bytes) -> str:
    raw = payload.encode("utf-8") if isinstance(payload, str) else payload
    return hmac.new(secret, raw, hashlib.sha256).hexdigest()


def compute_chained_checksum(prev_checksum: str, payload: Any) -> str:
    return sha256_hex(f"{prev_checksum}:{canonical_json(payload)}")


def validate_safe_external_url(url: str) -> str:
    """Reject SSRF targets (file://, localhost, loopback, link-local/metadata IPs, private RFC1918)."""
    parsed = urllib.parse.urlparse(url.strip())
    if parsed.scheme not in ("https", "http"):
        raise ValueError(f"Disallowed URL scheme: {parsed.scheme!r}")
    host = (parsed.hostname or "").strip().lower()
    if not host or host in (
        "localhost",
        "localhost.localdomain",
        "metadata.google.internal",
    ):
        raise ValueError(f"Disallowed internal host: {host!r}")
    try:
        ip = ipaddress.ip_address(host)
        if (
            ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_reserved
            or ip.is_multicast
        ):
            raise ValueError(f"Disallowed non-public IP address: {host!r}")
    except ValueError as exc:
        if "Disallowed non-public IP" in str(exc):
            raise
    return url.strip()


def kahn_topological_sort(
    node_ids: list[str],
    edges: list[tuple[str, str]],
    *,
    max_nodes: int = 256,
    max_edges: int = 1024,
    max_depth: int = 64,
) -> tuple[list[str], int]:
    """Deterministic Kahn topological sort with cycle detection and node/edge/depth bounds."""
    unique_nodes = sorted(set(node_ids))
    if len(unique_nodes) > max_nodes:
        raise ValueError(
            f"DAG node count {len(unique_nodes)} exceeds max_nodes={max_nodes}."
        )
    if len(edges) > max_edges:
        raise ValueError(f"DAG edge count {len(edges)} exceeds max_edges={max_edges}.")

    node_set = set(unique_nodes)
    adjacency: dict[str, list[str]] = {n: [] for n in unique_nodes}
    in_degree: dict[str, int] = {n: 0 for n in unique_nodes}

    for src, dst in edges:
        if src not in node_set or dst not in node_set:
            raise ValueError(f"Edge ({src} -> {dst}) references unknown node.")
        if src == dst:
            raise ValueError(f"Self-loop detected on node '{src}'.")
        adjacency[src].append(dst)
        in_degree[dst] += 1

    for n in adjacency:
        adjacency[n].sort()

    ready = sorted([n for n, deg in in_degree.items() if deg == 0])
    depth_map: dict[str, int] = {n: 1 for n in ready}
    ordered: list[str] = []

    while ready:
        current = ready.pop(0)
        ordered.append(current)
        cur_depth = depth_map.get(current, 1)
        for nxt in adjacency[current]:
            depth_map[nxt] = max(depth_map.get(nxt, 1), cur_depth + 1)
            in_degree[nxt] -= 1
            if in_degree[nxt] == 0:
                ready.append(nxt)
                ready.sort()

    if len(ordered) != len(unique_nodes):
        raise ValueError(
            "Cycle detected in workflow DAG; topological compilation rejected."
        )

    computed_depth = max(depth_map.values(), default=0)
    if computed_depth > max_depth:
        raise ValueError(f"DAG depth {computed_depth} exceeds max_depth={max_depth}.")
    return ordered, computed_depth


class RateLimitError(Exception):
    def __init__(self, tenant_id: str, retry_after_sec: float) -> None:
        super().__init__(f"Rate limit exceeded for tenant '{tenant_id}'.")
        self.tenant_id = tenant_id
        self.retry_after_sec = retry_after_sec


@dataclass
class _BucketState:
    tokens: float
    last_refill: float


class TenantTokenBucketLimiter:
    """Strict per-tenant adaptive token-bucket rate limiter (never cross-tenant global)."""

    def __init__(self, capacity: float = 120.0, refill_per_sec: float = 60.0) -> None:
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self._buckets: dict[str, _BucketState] = {}

    def consume(
        self, tenant_id: str, cost: float = 1.0, now: float | None = None
    ) -> None:
        ts = time.monotonic() if now is None else now
        state = self._buckets.get(tenant_id)
        if state is None:
            state = _BucketState(tokens=self.capacity, last_refill=ts)
            self._buckets[tenant_id] = state
        elapsed = max(0.0, ts - state.last_refill)
        state.tokens = min(self.capacity, state.tokens + elapsed * self.refill_per_sec)
        state.last_refill = ts
        if state.tokens < cost:
            deficit = cost - state.tokens
            retry_after = max(0.05, deficit / max(0.01, self.refill_per_sec))
            raise RateLimitError(tenant_id, retry_after)
        state.tokens -= cost


@dataclass
class _CircuitState:
    consecutive_failures: int = 0
    opened_at: float | None = None
    last_probe_at: float | None = None


class TenantCircuitBreaker:
    """Strict per-tenant circuit breaker (5 consecutive failures / 30s open / 15s healthz probe)."""

    def __init__(
        self,
        failure_threshold: int = DEFAULT_CIRCUIT_FAILURE_THRESHOLD,
        open_window_sec: float = DEFAULT_CIRCUIT_OPEN_SECONDS,
        probe_interval_sec: float = DEFAULT_HEALTHZ_PROBE_SECONDS,
    ) -> None:
        self.failure_threshold = failure_threshold
        self.open_window_sec = open_window_sec
        self.probe_interval_sec = probe_interval_sec
        self._tenants: dict[str, _CircuitState] = {}

    def _get(self, tenant_id: str) -> _CircuitState:
        st = self._tenants.get(tenant_id)
        if st is None:
            st = _CircuitState()
            self._tenants[tenant_id] = st
        return st

    def state(self, tenant_id: str, now: float | None = None) -> str:
        st = self._get(tenant_id)
        if st.opened_at is None:
            return "closed"
        ts = time.monotonic() if now is None else now
        if ts - st.opened_at >= self.open_window_sec:
            return "half_open"
        return "open"

    def record_success(self, tenant_id: str) -> None:
        st = self._get(tenant_id)
        st.consecutive_failures = 0
        st.opened_at = None

    def record_failure(self, tenant_id: str, now: float | None = None) -> None:
        st = self._get(tenant_id)
        st.consecutive_failures += 1
        if st.consecutive_failures >= self.failure_threshold:
            st.opened_at = time.monotonic() if now is None else now

    def execute_with_fallback(
        self,
        *,
        tenant_id: str,
        primary_fn: Callable[[], T],
        fallback_fn: Callable[[], T],
        max_retries: int = 3,
    ) -> tuple[T, bool, dict[str, Any] | None]:
        """Execute primary with up to 3 retries on transient errors; fall back deterministically."""
        correlation_id = f"cor_{secrets.token_hex(8)}"
        if self.state(tenant_id) == "open":
            return (
                fallback_fn(),
                True,
                OWN12ErrorEnvelope(
                    code="OWN12_PROVIDER_UNAVAILABLE",
                    retryable=True,
                    degraded_fallback_used=True,
                    correlation_id=correlation_id,
                    message="Per-tenant circuit breaker is open; deterministic offline fallback used.",
                ).to_dict(),
            )

        last_err: Exception | None = None
        for _attempt in range(max_retries):
            try:
                result = primary_fn()
                self.record_success(tenant_id)
                return result, False, None
            except (TimeoutError, ConnectionError, OSError, RuntimeError) as exc:
                last_err = exc
                self.record_failure(tenant_id)
                if self.state(tenant_id) == "open":
                    break

        return (
            fallback_fn(),
            True,
            OWN12ErrorEnvelope(
                code="OWN12_PROVIDER_UNAVAILABLE",
                retryable=True,
                degraded_fallback_used=True,
                correlation_id=correlation_id,
                message=f"Execution pool degraded ({type(last_err).__name__ if last_err else 'unavailable'}); deterministic offline fallback used.",
            ).to_dict(),
        )


@dataclass(frozen=True)
class OWN12ErrorEnvelope:
    code: str
    retryable: bool
    degraded_fallback_used: bool
    correlation_id: str
    message: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "code": self.code,
            "retryable": self.retryable,
            "degraded_fallback_used": self.degraded_fallback_used,
            "correlation_id": self.correlation_id,
            "message": self.message,
        }


@dataclass(frozen=True)
class CloudEventEnvelope:
    specversion: str
    id: str
    source: str
    type: str
    subject: str
    time: str
    datacontenttype: str
    data: dict[str, Any]

    @classmethod
    def build(
        cls, *, event_type: str, source: str, subject: str, data: dict[str, Any]
    ) -> "CloudEventEnvelope":
        return cls(
            specversion="1.0",
            id=f"evt_{secrets.token_hex(12)}",
            source=source,
            type=event_type,
            subject=subject,
            time=datetime.now(timezone.utc).isoformat(),
            datacontenttype="application/json",
            data=data,
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "specversion": self.specversion,
            "id": self.id,
            "source": self.source,
            "type": self.type,
            "subject": self.subject,
            "time": self.time,
            "datacontenttype": self.datacontenttype,
            "data": self.data,
        }


@dataclass
class ObservabilityRingBuffer:
    """Non-blocking OTel-compatible 1000-event bounded ring buffer."""

    maxlen: int = 1000
    _events: collections.deque[dict[str, Any]] = field(
        default_factory=lambda: collections.deque(maxlen=1000)
    )

    def __post_init__(self) -> None:
        self._events = collections.deque(maxlen=self.maxlen)

    def record(self, event: CloudEventEnvelope) -> dict[str, Any]:
        payload = event.to_dict()
        self._events.append(payload)
        return payload

    def recent(self, limit: int = 50) -> list[dict[str, Any]]:
        items = list(self._events)
        return items[-max(1, limit) :]
