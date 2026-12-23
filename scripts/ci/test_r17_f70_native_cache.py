from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import sqlite3

import cv2
import numpy as np
import pytest

from core.controlnet_map_precache.depth_normal_cache import DepthNormalCache


def request(cache, source, **kwargs):
    params = dict(
        tenant="tenant-a",
        source=source,
        expected_sha256=sha256(source).hexdigest(),
        width=32,
        height=16,
        kind="depth-mm",
        ttl_seconds=30,
        authorize=lambda tenant, digest, kind: tenant == "tenant-a",
    )
    return cache.get_or_compute(**(params | kwargs))


def test_actual_depth_and_normal(tmp_path):
    source = np.tile(np.arange(32, dtype="<u2") * 100, (16, 1)).tobytes()
    cache = DepthNormalCache(tmp_path / "cache.db")
    data, hit = request(cache, source)
    assert not hit
    assert np.array_equal(
        cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_UNCHANGED),
        np.frombuffer(source, "<u2").reshape(16, 32),
    )
    normal, hit = request(cache, source, kind="normal-sobel")
    assert not hit
    bgr = cv2.imdecode(np.frombuffer(normal, np.uint8), cv2.IMREAD_COLOR)
    assert list(bgr[8, 8]) == [254, 128, 115]
    assert request(
        DepthNormalCache(tmp_path / "cache.db"), source, kind="normal-sobel"
    ) == (normal, True)
    assert request(cache, source) == (data, True)


def test_concurrency_and_scope(tmp_path):
    cache = DepthNormalCache(tmp_path / "cache.db")
    source = b"\x01\x00" * 512
    with ThreadPoolExecutor(4) as ex:
        results = list(ex.map(lambda _: request(cache, source), range(4)))
    assert sum(not hit for _, hit in results) == 1
    assert len({data for data, _ in results}) == 1
    with pytest.raises(PermissionError):
        request(cache, source, tenant="tenant-b")
    with pytest.raises(PermissionError):
        request(cache, source, expected_sha256="0" * 64)
    allowed = iter([True, False])
    with pytest.raises(PermissionError):
        request(cache, source, authorize=lambda *_: next(allowed))


def test_corruption_expiry_and_eviction(tmp_path):
    path = tmp_path / "cache.db"
    source = b"\x01\x00" * 512
    cache = DepthNormalCache(path)
    data, _ = request(cache, source)
    with sqlite3.connect(path) as db:
        db.execute("UPDATE depth_normal_cache SET bytes=X'00'")
    assert request(cache, source) == (data, False)
    with sqlite3.connect(path) as db:
        db.execute("UPDATE depth_normal_cache SET expires=0")
    assert request(cache, source) == (data, False)
    cache = DepthNormalCache(path, capacity_bytes=len(data) + 10)
    request(cache, b"\x02\x00" * 512)
    assert request(cache, source) == (data, False)
