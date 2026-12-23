from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from hashlib import sha256
import hmac
import sqlite3

import pytest

from cloudevents.v1.http import from_http

from core.p5_atelier_unified_fabric.local_fanout import AssetEvent, LocalFanout


@pytest.fixture
def setup(tmp_path):
    key = b"k" * 32
    event = AssetEvent(
        "a",
        "pipeline",
        "e1",
        "a" * 64,
        "b" * 64,
        ("R09", "R23", "R02", "R12"),
        "v1",
        True,
    )

    def policy(e, t, a):
        return e == event

    def sign(e):
        return hmac.digest(key, b"r17-f78-event-v1\x00" + e.canonical(), "sha256")

    path = tmp_path / "db"
    return LocalFanout(path, key, policy), event, key, policy, sign, path


def test_real_cloudevent_fanout(setup):
    bus, e, key, policy, sign, path = setup
    with ThreadPoolExecutor(3) as ex:
        results = list(ex.map(lambda _: bus.publish(e, sign(e)), range(3)))
    assert results.count(False) == 1
    bus = LocalFanout(path, key, policy)
    for target in e.targets:
        wire = bus.receive(e, target)
        parsed = from_http({"Content-Type": "application/cloudevents+json"}, wire)
        assert parsed["id"] == "e1" and parsed["type"] == "com.atelier.r17.asset.v1"
        assert parsed.data["target"] == target and parsed.data["local_only"] is True
        assert not bus.acknowledge(e, target, sha256(wire).hexdigest())
        assert bus.acknowledge(e, target, sha256(wire).hexdigest())
        assert bus.receive(e, target) is None


def test_denied_target_no_partial_enqueue(setup):
    bus, e, key, policy, sign, path = setup
    denied = LocalFanout(path, key, lambda e, t, a: t != "R23")
    with pytest.raises(PermissionError):
        denied.publish(e, sign(e))
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM local_inbox").fetchone()[0] == 0
    with pytest.raises(PermissionError):
        bus.publish(e, b"0" * 32)
    bus.publish(e, sign(e))
    with pytest.raises(PermissionError):
        bus.receive(replace(e, tenant="b"), "R09")
    with pytest.raises(ValueError):
        bus.acknowledge(e, "R09", "0" * 64)
    assert bus.receive(e, "R09") is not None
    with pytest.raises(PermissionError):
        LocalFanout(path, key, lambda *_: False).receive(e, "R09")


def test_conflicting_event_and_tampered_wire(setup):
    bus, e, key, policy, sign, path = setup
    any_policy = LocalFanout(path, key, lambda *_: True)
    bus.publish(e, sign(e))
    other = replace(e, asset_sha256="c" * 64)
    with pytest.raises(ValueError, match="conflict"):
        any_policy.publish(other, sign(other))
    with sqlite3.connect(path) as db:
        db.execute("UPDATE local_inbox SET wire=X'00' WHERE target='R09'")
    with pytest.raises(ValueError, match="changed"):
        bus.receive(e, "R09")
