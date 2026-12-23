from dataclasses import replace
from concurrent.futures import ThreadPoolExecutor
import pytest
from sqlalchemy import create_engine
from y_py import YDoc, apply_update, encode_state_as_update

from core.crdt_node_graph_canvas.durable_ydoc import GraphStore
from core.crdt_node_graph_canvas.collaborative_crdt_node_graph_canvas_adapter import (
    CrdtNodeGraphCanvasAdapter,
)
from core.crdt_node_graph_canvas.collaborative_crdt_node_graph_canvas_schema import (
    CrdtNodeGraphCanvasCreateRequest,
)
from core.r17_platform.db import StoredRecord


def test_real_ydoc_convergence_and_cycle_gate(tmp_path):
    adapter = CrdtNodeGraphCanvasAdapter(signing_secret=b"fixture")
    nodes = {"a": "Source", "b": "Sampler", "c": "Decode"}
    edges = [("a", "b")]
    clock = {"seed": 1}
    p, _, _ = adapter.evaluate(
        tenant_id="a",
        req=CrdtNodeGraphCanvasCreateRequest(
            graph_id="graph",
            nodes=[{"id": k, "type": v} for k, v in nodes.items()],
            edges=edges,
            crdt_clock=clock,
        ),
    )
    rec = StoredRecord(
        id="preview",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="preview",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    engine = create_engine(f"sqlite:///{tmp_path / 'ydoc.db'}")
    store = GraphStore(engine)

    def acl(tenant, actor, resource, version, pin, operation, digest):
        return (
            tenant == "a"
            and actor in ("alice", "bob")
            and resource == "preview"
            and version == 1
            and pin == p["graph_snapshot_sha256"]
        )

    seeded = store.seed(
        rec, actor="alice", nodes=nodes, edges=edges, clock=clock, authorize=acl
    )

    def client(state, edits):
        doc = YDoc()
        apply_update(doc, state)
        with doc.begin_transaction() as tx:
            for map_name, key, val in edits:
                doc.get_map(map_name).set(tx, key, val)
        return encode_state_as_update(doc)

    a = client(seeded.state, [("nodes", "d", "Output"), ("edges", "c>d", True)])
    b = client(seeded.state, [("edges", "b>c", True)])
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(
            pool.map(
                lambda pair: store.merge(
                    rec, actor=pair[0], client_state=pair[1], authorize=acl
                ),
                [("alice", a), ("bob", b)],
            )
        )
    assert all(not replay for _, replay in results)
    durable = GraphStore(engine).read(rec, actor="alice", authorize=acl)
    assert durable.revision == 2 and durable.nodes["d"] == "Output"
    assert durable.edges == (("a", "b"), ("b", "c"), ("c", "d"))
    for first, second in ((a, b), (b, a)):
        doc = YDoc()
        apply_update(doc, first)
        apply_update(doc, second)
        assert dict(doc.get_map("nodes").items()) == durable.nodes
        assert set(doc.get_map("edges").keys()) == {"a>b", "b>c", "c>d"}
    assert store.merge(rec, actor="alice", client_state=a, authorize=acl)[1]
    cyc = client(seeded.state, [("edges", "c>a", True)])
    with pytest.raises(ValueError, match="cycle"):
        store.merge(rec, actor="alice", client_state=cyc, authorize=acl)
    assert store.read(rec, actor="alice", authorize=acl).revision == 2
    with pytest.raises(PermissionError):
        store.merge(rec, actor="viewer", client_state=b, authorize=acl)
    with pytest.raises(PermissionError):
        store.read(replace(rec, tenant_id="b"), actor="alice", authorize=acl)
    engine.dispose()
