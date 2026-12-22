"""Bounded process-local asynchronous bytes cache for trusted authorized reads.

A service must reauthorize each caller before accessing this cache and include
all security/representation dimensions in the key. No public route invokes a
loader supplied by an HTTP client.
"""

from __future__ import annotations

import asyncio
from collections import OrderedDict
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
import time


@dataclass(frozen=True)
class CacheKey:
    tenant_id: str
    authorization_scope: str
    resource_key: str
    representation: str

    def __post_init__(self):
        if any(
            not isinstance(v, str) or not 1 <= len(v) <= 256
            for v in (
                self.tenant_id,
                self.authorization_scope,
                self.resource_key,
                self.representation,
            )
        ):
            raise ValueError("Complete bounded cache identity required.")


class LocalSingleflightCache:
    """Single event-loop cache; byte/entry/flight bounds, TTL and LRU.

    A canceled waiter cannot cancel a shared load. Explicit invalidation cancels
    the flight and prevents a cancellation-resistant loader from publishing it.
    Oversized values are rejected, not retained or served.
    """

    def __init__(
        self,
        *,
        max_entries: int = 256,
        max_bytes: int = 16 * 1024 * 1024,
        max_value_bytes: int = 1024 * 1024,
        max_inflight: int = 32,
        ttl_seconds: float = 30,
        load_timeout: float = 5,
        clock=time.monotonic,
    ):
        if not (
            1 <= max_entries <= 10000
            and 1 <= max_value_bytes <= max_bytes <= 256 * 1024 * 1024
            and 1 <= max_inflight <= 256
            and 0 < ttl_seconds <= 86400
            and 0 < load_timeout <= 60
        ):
            raise ValueError("Invalid cache capacity or timing.")
        self.max_entries = max_entries
        self.max_bytes = max_bytes
        self.max_value_bytes = max_value_bytes
        self.max_inflight = max_inflight
        self.ttl_seconds = ttl_seconds
        self.load_timeout = load_timeout
        self.clock = clock
        self._values: OrderedDict[CacheKey, tuple[float, bytes]] = OrderedDict()
        self._inflight: dict[CacheKey, asyncio.Task[bytes]] = {}
        self._invalidated: set[asyncio.Task[bytes]] = set()
        self._bytes = 0
        self._loop = None

    def _check_loop(self):
        loop = asyncio.get_running_loop()
        if self._loop is None:
            self._loop = loop
        elif self._loop is not loop:
            raise RuntimeError("Cache is scoped to one event loop.")

    def _pop(self, key):
        item = self._values.pop(key, None)
        if item is not None:
            self._bytes -= len(item[1])

    def _purge(self):
        now = self.clock()
        for key, (expiry, _) in list(self._values.items()):
            if now >= expiry:
                self._pop(key)

    async def get_or_load(
        self, key: CacheKey, loader: Callable[[], Awaitable[bytes]]
    ) -> bytes:
        self._check_loop()
        if not isinstance(key, CacheKey):
            raise ValueError("Use a scoped CacheKey.")
        self._purge()
        if key in self._values:
            self._values.move_to_end(key)
            return self._values[key][1]
        task = self._inflight.get(key)
        if task is None:
            if len(self._inflight) >= self.max_inflight:
                raise RuntimeError("Cache loader capacity reached.")
            task = asyncio.create_task(self._load(key, loader))
            # All waiters may cancel; consume background exceptions.
            task.add_done_callback(lambda t: self._done(key, t))
            self._inflight[key] = task
        return await asyncio.shield(task)

    def _done(self, key, task):
        self._invalidated.discard(task)
        if self._inflight.get(key) is task:
            self._inflight.pop(key, None)
        if not task.cancelled():
            task.exception()

    async def _load(self, key, loader):
        task = asyncio.current_task()
        try:
            deadline = asyncio.get_running_loop().time() + self.load_timeout
            async with asyncio.timeout(self.load_timeout):
                value = await loader()
            if asyncio.get_running_loop().time() >= deadline:
                raise TimeoutError("Cache loader deadline exceeded.")
            if type(value) is not bytes or len(value) > self.max_value_bytes:
                raise ValueError("Cache loader must return bounded immutable bytes.")
            if self._inflight.get(key) is not task or task in self._invalidated:
                raise asyncio.CancelledError("Cache identity invalidated during load.")
            self._purge()
            self._pop(key)
            while self._values and (
                len(self._values) >= self.max_entries
                or self._bytes + len(value) > self.max_bytes
            ):
                self._pop(next(iter(self._values)))
            self._values[key] = (self.clock() + self.ttl_seconds, value)
            self._bytes += len(value)
            return value
        finally:
            self._invalidated.discard(task)
            if self._inflight.get(key) is task:
                self._inflight.pop(key, None)

    def invalidate(self, key):
        self._check_loop()
        self._pop(key)
        # Retain canceled task in inflight capacity until it exits; subsequent
        # requests must not start another loader while it is unsettled.
        task = self._inflight.get(key)
        if task is not None:
            self._invalidated.add(task)
            task.cancel()

    async def close(self):
        self._check_loop()
        tasks = list(self._inflight.values())
        for task in tasks:
            self._invalidated.add(task)
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        self._values.clear()
        self._bytes = 0
        self._inflight.clear()
