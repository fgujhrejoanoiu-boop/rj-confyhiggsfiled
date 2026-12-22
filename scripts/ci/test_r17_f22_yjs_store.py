"""Optional native Yjs integration suite: install y-py==0.6.2 and run pytest."""

from concurrent.futures import ThreadPoolExecutor

import pytest
import y_py

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.collab_crdt.yjs_store import MAX_SNAPSHOT, YjsSnapshotStore
from core.r17_platform.db import ConflictError, R17Batch1Database


def principal(tenant, actor):
    return AuthenticatedPrincipal(
        tenant, actor, frozenset({"operator"}), "api_key", "fixture", "fixture"
    )


def snapshot(client_id, text, initial=None):
    doc = y_py.YDoc(client_id=client_id)
    if initial:
        y_py.apply_update(doc, initial)
    with doc.begin_transaction() as tx:
        doc.get_text("body").extend(tx, text)
    return y_py.encode_state_as_update(doc)


def setup(tmp_path):
    path = tmp_path / "yjs.db"
    allowed = {
        ("a", "alice", "room", "doc"),
        ("a", "bob", "room", "doc"),
        ("b", "alice", "room", "doc"),
    }

    def policy(p, room, doc, action):
        return (p.tenant_id, p.actor_id, room, doc) in allowed

    return (
        path,
        allowed,
        policy,
        YjsSnapshotStore(R17Batch1Database.from_sqlite_path(path), authorize=policy),
    )


def test_restart_convergence_and_tenant_isolation(tmp_path):
    path, allowed, policy, store = setup(tmp_path)
    alice, bob = principal("a", "alice"), principal("a", "bob")
    v, initial = store.merge(
        alice, "room", "doc", expected_version=0, snapshot=snapshot(1, "base")
    )
    a, b = snapshot(2, "A", initial), snapshot(3, "B", initial)
    store.merge(alice, "room", "doc", expected_version=v, snapshot=a)
    with pytest.raises(ConflictError):
        store.merge(bob, "room", "doc", expected_version=v, snapshot=b)
    v, merged = store.merge(bob, "room", "doc", expected_version=2, snapshot=b)
    reopened = YjsSnapshotStore(
        R17Batch1Database.from_sqlite_path(path), authorize=policy
    )
    assert reopened.read(alice, "room", "doc") == (v, merged)
    for raw in (a, b, merged):
        doc = y_py.YDoc()
        y_py.apply_update(doc, raw)
        y_py.apply_update(doc, merged)
        assert str(doc.get_text("body")) in ("baseAB", "baseBA")
    assert reopened.read(principal("b", "alice"), "room", "doc")[0] == 0
    allowed.remove(("a", "bob", "room", "doc"))
    with pytest.raises(PermissionError):
        reopened.read(bob, "room", "doc")
    with pytest.raises(PermissionError):
        reopened.merge(bob, "room", "doc", expected_version=v, snapshot=b)


def test_bounds_and_concurrent_cas(tmp_path):
    _, _, _, store = setup(tmp_path)
    alice = principal("a", "alice")
    with pytest.raises(ValueError):
        store.merge(
            alice, "room", "doc", expected_version=0, snapshot=b"x" * (MAX_SNAPSHOT + 1)
        )
    with pytest.raises(Exception):
        store.merge(alice, "room", "doc", expected_version=0, snapshot=b"\xff\xff")
    assert store.read(alice, "room", "doc")[0] == 0

    def write(n):
        try:
            return store.merge(
                alice, "room", "doc", expected_version=0, snapshot=snapshot(n, str(n))
            )[0]
        except ConflictError:
            return "conflict"

    with ThreadPoolExecutor(max_workers=2) as executor:
        assert sorted(list(executor.map(write, [2, 3])), key=str) == [1, "conflict"]
    assert store.read(alice, "room", "doc")[0] == 1


def test_25_independent_editors_full_snapshot_convergence(tmp_path):
    from core.collab_crdt.r11_crdt_multiplayer_co_editing_presence_service import (
        CollabCRDTMultiplayerService,
    )

    path = tmp_path / "twenty-five.db"
    service = CollabCRDTMultiplayerService(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=b"disposable-test-secret-1234567890123456789",
    )
    store = service.open_document_store(
        authorize=lambda p, r, d, action: (
            p.tenant_id == "a" and r == "room" and d == "doc"
        )
    )
    owner = principal("a", "seed")
    version, seed = store.merge(
        owner, "room", "doc", expected_version=0, snapshot=snapshot(1, "seed:")
    )
    snapshots = [snapshot(n + 2, f"[{n:02d}]", seed) for n in range(25)]
    for n, update in enumerate(reversed(snapshots)):
        version, merged = store.merge(
            principal("a", f"editor{n}"),
            "room",
            "doc",
            expected_version=version,
            snapshot=update,
        )
    assert version == 26
    final = y_py.YDoc()
    y_py.apply_update(final, merged)
    expected = str(final.get_text("body"))
    assert expected.startswith("seed:") and all(
        expected.count(f"[{n:02d}]") == 1 for n in range(25)
    )
    for local in snapshots:
        replica = y_py.YDoc()
        y_py.apply_update(replica, local)
        y_py.apply_update(replica, merged)
        assert str(replica.get_text("body")) == expected
