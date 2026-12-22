"""Synthetic local loader rehearsal; not production latency or SLA evidence."""

import asyncio
import logging
import math
import time
from core.edge_perf.local_cache import CacheKey, LocalSingleflightCache


async def main():
    cache = LocalSingleflightCache()
    key = CacheKey("fixture", "scope", "resource", "bytes")
    calls = 0

    async def loader():
        nonlocal calls
        calls += 1
        await asyncio.sleep(0.01)
        return b"fixture"

    async def measure(fn):
        samples = []
        for _ in range(30):
            start = time.perf_counter()
            assert await fn() == b"fixture"
            samples.append((time.perf_counter() - start) * 1000)
        return sorted(samples)[math.ceil(len(samples) * 0.95) - 1]

    baseline = await measure(loader)
    warmed = await cache.get_or_load(key, loader)
    assert warmed == b"fixture"
    before = calls
    cached = await measure(lambda: cache.get_or_load(key, loader))
    assert calls == before
    logging.info(
        "Synthetic 30-sample p95: uncached %.3f ms, warm cache %.3f ms; zero loader calls during warm samples.",
        baseline,
        cached,
    )
    await cache.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    asyncio.run(main())
