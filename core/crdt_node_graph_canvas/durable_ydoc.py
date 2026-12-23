"""Opt-in durable Yjs-compatible graph convergence with authoritative DAG gate."""

from dataclasses import dataclass
import hashlib
import re

from sqlalchemy import (
    Column,
    Integer,
    LargeBinary,
    MetaData,
    String,
    Table,
    insert,
    select,
    update,
)
from sqlalchemy.exc import IntegrityError
from y_py import YDoc, apply_update, encode_state_as_update

from core.crdt_node_graph_canvas.collaborative_crdt_node_graph_canvas_adapter import (
    kahn_topological_sort,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex

metadata = MetaData()
documents = Table(
    "r17_f59_ydoc",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("resource", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("seed_sha256", String(64), nullable=False),
    Column("revision", Integer, nullable=False),
    Column("state", LargeBinary, nullable=False),
    Column("state_sha256", String(64), nullable=False),
)
applied_updates = Table(
    "r17_f59_ydoc_updates",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("resource", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("update_sha256", String(64), primary_key=True),
    Column("revision", Integer, nullable=False),
)
MAX_STATE = 256 * 1024


@dataclass(frozen=True)
class Snapshot:
    revision: int
    state: bytes
    nodes: dict
    edges: tuple


def _projection(doc):
    nodes = dict(doc.get_map("nodes").items())
    raw_edges = dict(doc.get_map("edges").items())
    if (
        not 1 <= len(nodes) <= 256
        or len(raw_edges) > 512
        or any(
            not re.fullmatch("[A-Za-z0-9_-]{1,64}", k)
            or not isinstance(v, str)
            or not re.fullmatch("[A-Za-z][A-Za-z0-9_]{1,127}", v)
            for k, v in nodes.items()
        )
    ):
        raise ValueError("Invalid bounded graph node projection")
    edges = []
    for key, val in raw_edges.items():
        if val is not True or key.count(">") != 1:
            raise ValueError("Invalid edge projection")
        src, dst = key.split(">")
        edges.append((src, dst))
    kahn_topological_sort(list(nodes), edges)
    return nodes, tuple(sorted(edges))


class GraphStore:
    """Trusted complete Yjs states only, no public untrusted binary endpoint.

    Caller policy must verify current record/version, graph ACL and exact binary
    update origin. Only controlled graph clients may create input states; the
    Yjs engine can contain hidden roots/history that are not inspected here.
    """

    def __init__(self, engine):
        self.engine = engine
        metadata.create_all(engine)

    @staticmethod
    def _identity(record):
        if record.status != "preview":
            raise PermissionError("Current graph preview required")
        return dict(tenant=record.tenant_id, resource=record.id, version=record.version)

    @staticmethod
    def _where(table, identity):
        return [table.c[k] == v for k, v in identity.items()]

    def _row(self, conn, record, identity):
        row = (
            conn.execute(select(documents).where(*self._where(documents, identity)))
            .mappings()
            .first()
        )
        if (
            not row
            or row["seed_sha256"] != record.payload["graph_snapshot_sha256"]
            or hashlib.sha256(row["state"]).hexdigest() != row["state_sha256"]
        ):
            raise ValueError("Missing or corrupt graph state")
        return row

    def _snapshot(self, row):
        if len(row["state"]) > MAX_STATE:
            raise ValueError("State bound")
        doc = YDoc()
        apply_update(doc, row["state"])
        nodes, edges = _projection(doc)
        return Snapshot(row["revision"], row["state"], nodes, edges)

    @staticmethod
    def _authorize(record, actor, operation, digest, authorize):
        if (
            not actor
            or authorize(
                record.tenant_id,
                actor,
                record.id,
                record.version,
                record.payload["graph_snapshot_sha256"],
                operation,
                digest,
            )
            is not True
        ):
            raise PermissionError("Graph ACL denied")

    def seed(
        self,
        record: StoredRecord,
        *,
        actor: str,
        nodes: dict,
        edges: list,
        clock: dict,
        authorize,
    ):
        identity = self._identity(record)
        pin = sha256_hex(
            canonical_json(
                {
                    "tenant_id": record.tenant_id,
                    "graph_id": record.payload["graph_id"],
                    "crdt_clock": dict(sorted(clock.items())),
                    "nodes": sorted(nodes.items()),
                    "edges": sorted(edges),
                }
            )
        )
        if pin != record.payload["graph_snapshot_sha256"]:
            raise ValueError("Seed does not match approved snapshot")
        self._authorize(record, actor, "seed", pin, authorize)
        if (
            len(nodes) > 256
            or len(edges) > 512
            or len({tuple(e) for e in edges}) != len(edges)
        ):
            raise ValueError("Invalid seed graph bounds")
        doc = YDoc()
        nm, em = doc.get_map("nodes"), doc.get_map("edges")
        with doc.begin_transaction() as tx:
            for k, v in nodes.items():
                nm.set(tx, k, v)
            for src, dst in edges:
                em.set(tx, f"{src}>{dst}", True)
        _projection(doc)
        state = encode_state_as_update(doc)
        if len(state) > MAX_STATE:
            raise ValueError("State byte bound")
        try:
            with self.engine.begin() as conn:
                conn.execute(
                    insert(documents).values(
                        **identity,
                        seed_sha256=pin,
                        revision=0,
                        state=state,
                        state_sha256=hashlib.sha256(state).hexdigest(),
                    )
                )
        except IntegrityError:
            pass
        return self.read(record, actor=actor, authorize=authorize)

    def read(self, record: StoredRecord, *, actor: str, authorize):
        identity = self._identity(record)
        self._authorize(
            record, actor, "read", record.payload["graph_snapshot_sha256"], authorize
        )
        with self.engine.connect() as conn:
            row = self._row(conn, record, identity)
        result = self._snapshot(row)
        self._authorize(
            record, actor, "read", record.payload["graph_snapshot_sha256"], authorize
        )
        return result

    def merge(
        self, record: StoredRecord, *, actor: str, client_state: bytes, authorize
    ):
        identity = self._identity(record)
        if type(client_state) is not bytes or not 0 < len(client_state) <= MAX_STATE:
            raise ValueError("Client state byte bound")
        pin = hashlib.sha256(client_state).hexdigest()
        self._authorize(record, actor, "merge", pin, authorize)
        for _ in range(4):
            try:
                with self.engine.begin() as conn:
                    old = self._row(conn, record, identity)
                    seen = conn.execute(
                        select(applied_updates).where(
                            *self._where(
                                applied_updates, {**identity, "update_sha256": pin}
                            )
                        )
                    ).first()
                    if seen:
                        self._authorize(record, actor, "merge", pin, authorize)
                        return self._snapshot(old), True
                    if old["revision"] >= 128:
                        raise ValueError("Graph revision budget exhausted")
                    # Throwaway document: rejected cycle never modifies committed state.
                    doc = YDoc()
                    apply_update(doc, old["state"])
                    apply_update(doc, client_state)
                    nodes, edges = _projection(doc)
                    merged = encode_state_as_update(doc)
                    if len(merged) > MAX_STATE:
                        raise ValueError("Merged state byte bound")
                    self._authorize(record, actor, "merge", pin, authorize)
                    revision = old["revision"] + 1
                    changed = conn.execute(
                        update(documents)
                        .where(
                            *self._where(documents, identity),
                            documents.c.revision == old["revision"],
                        )
                        .values(
                            revision=revision,
                            state=merged,
                            state_sha256=hashlib.sha256(merged).hexdigest(),
                        )
                    ).rowcount
                    if changed != 1:
                        continue
                    conn.execute(
                        insert(applied_updates).values(
                            **identity, update_sha256=pin, revision=revision
                        )
                    )
                    return Snapshot(revision, merged, nodes, edges), False
            except IntegrityError:
                continue
        raise ValueError("Concurrent graph revision conflict; retry")
