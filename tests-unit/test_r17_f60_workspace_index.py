import pytest

from core.semantic_asset_search.workspace_index import Scope, WorkspaceIndex


def test_real_persisted_hybrid_search(tmp_path):
    a = Scope("tenant-a", "workspace-a", "actor-a")
    b = Scope("tenant-a", "workspace-b", "actor-a")
    c = Scope("tenant-b", "workspace-a", "actor-b")
    denied = set()

    def policy(scope, action, asset):
        return scope.actor in {"actor-a", "actor-b"} and asset not in denied

    db = tmp_path / "index.db"
    index = WorkspaceIndex(db, model="fixture-model-v1", dimensions=3, policy=policy)
    for scope, asset, kind, tags, vector in [
        (a, "hero", "output", ["red car"], [1, 0, 0]),
        (a, "other", "lora", ["blue tree"], [1, 0, 0]),
        (a, "lexical", "model", ["red car"], [0, 1, 0]),
        (b, "private-workspace", "output", ["red car"], [1, 0, 0]),
        (c, "private-tenant", "output", ["red car"], [1, 0, 0]),
    ]:
        index.put(
            scope, asset_id=asset, kind=kind, revision=1, tags=tags, embedding=vector
        )
    reopened = WorkspaceIndex(db, model="fixture-model-v1", dimensions=3, policy=policy)
    results = reopened.search(a, query="red car", embedding=[1, 0, 0])
    assert [r["id"] for r in results] == ["hero", "other", "lexical"]
    assert [r["score"] for r in results] == [1.0, 0.7, 0.3]
    assert set(results[0]) == {"id", "kind", "revision", "score"}
    assert [
        r["id"]
        for r in reopened.search(a, query="red car", embedding=[1, 0, 0], kind="output")
    ] == ["hero"]
    denied.add("hero")
    assert (
        reopened.search(a, query="red car", embedding=[1, 0, 0], top_k=1)[0]["id"]
        == "other"
    )
    with pytest.raises(PermissionError):
        reopened.search(
            Scope(a.tenant, a.workspace, "unknown"), query="red", embedding=[1, 0, 0]
        )
    assert (
        WorkspaceIndex(db, model="other-model", dimensions=3, policy=policy).search(
            a, query="red", embedding=[1, 0, 0]
        )
        == []
    )


def test_index_revision_and_bounds(tmp_path):
    a = Scope("tenant", "workspace", "actor")
    index = WorkspaceIndex(
        tmp_path / "i.db", model="model", dimensions=2, policy=lambda *_: True
    )

    def put(rev, vector):
        index.put(
            a,
            asset_id="asset",
            kind="model",
            revision=rev,
            tags=["tag"],
            embedding=vector,
        )

    put(1, [1, 0])
    put(1, [1, 0])
    with pytest.raises(ValueError):
        put(1, [0, 1])
    put(2, [0, 1])
    with pytest.raises(ValueError):
        put(1, [1, 0])
    for vector in ([0, 0], [1], [float("nan"), 1], [True, 1]):
        with pytest.raises(ValueError):
            put(3, vector)
    assert index.search(a, query="tag", embedding=[0, 1])[0]["revision"] == 2
