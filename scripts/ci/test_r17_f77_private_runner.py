from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from hashlib import sha256
from io import BytesIO
import json
import sqlite3

from cryptography.exceptions import InvalidTag
from PIL import Image
import pytest

from core.sovereign_workflow_marketplace.private_runner import Listing, PrivateRunner


def png(color):
    b = BytesIO()
    Image.new("RGB", (32, 16), color).save(b, format="PNG")
    return b.getvalue()


@pytest.fixture
def setup(tmp_path):
    graph = {"steps": ["grayscale", "invert"]}
    raw = json.dumps(graph, sort_keys=True, separators=(",", ":")).encode()
    listing = Listing("a", "art", "creator", "v1", sha256(raw).hexdigest(), 1234)
    key = b"k" * 32

    def policy(l, actor, action):
        return l == listing and (
            actor == "creator" if action == "publish" else actor == "buyer"
        )

    path = tmp_path / "db"
    runner = PrivateRunner(path, key, policy)
    return runner, listing, graph, raw, key, policy, path


def test_actual_private_graph_and_exact_intent(setup):
    runner, l, g, raw, key, policy, path = setup
    runner.publish(l, "creator", g)
    source = png((23, 23, 23))
    out, fee, replay = runner.run(
        l, "buyer", "run1", source, approved_budget_microusd=2468
    )
    assert fee == 1234 and not replay
    with Image.open(BytesIO(out)) as im:
        assert im.getpixel((0, 0)) == (232, 232, 232)
    reopened = PrivateRunner(path, key, policy)
    assert reopened.run(l, "buyer", "run1", source, approved_budget_microusd=2468) == (
        out,
        1234,
        True,
    )
    with pytest.raises(ValueError, match="conflicts"):
        runner.run(l, "buyer", "run1", png((0, 0, 0)), approved_budget_microusd=2468)
    assert raw not in path.read_bytes() and out not in path.read_bytes()


def test_concurrent_budget(setup):
    runner, l, g, *_ = setup
    runner.publish(l, "creator", g)

    def work(i):
        try:
            return runner.run(
                l, "buyer", str(i), png((20, 20, 20)), approved_budget_microusd=1234
            )
        except PermissionError:
            return None

    with ThreadPoolExecutor(2) as ex:
        assert sum(r is not None for r in ex.map(work, range(2))) == 1


def test_denied_and_corrupt_ciphertext(setup):
    runner, l, g, raw, key, policy, path = setup
    with pytest.raises(PermissionError):
        runner.publish(l, "buyer", g)
    with pytest.raises(ValueError):
        runner.publish(l, "creator", {"steps": ["unapproved"]})
    runner.publish(l, "creator", g)
    with pytest.raises(PermissionError):
        runner.run(
            replace(l, tenant="b"),
            "buyer",
            "r",
            png((1, 2, 3)),
            approved_budget_microusd=1234,
        )
    with pytest.raises(PermissionError):
        runner.run(l, "other", "r", png((1, 2, 3)), approved_budget_microusd=1234)
    replies = iter([True, False])
    revoked = PrivateRunner(path, key, lambda *_: next(replies))
    with pytest.raises(PermissionError):
        revoked.run(l, "buyer", "r", png((1, 2, 3)), approved_budget_microusd=1234)
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM private_runs").fetchone()[0] == 0
        db.execute("UPDATE private_listing SET packet=?", (b"0" * 50,))
    with pytest.raises(InvalidTag):
        runner.run(l, "buyer", "r", png((1, 2, 3)), approved_budget_microusd=1234)
