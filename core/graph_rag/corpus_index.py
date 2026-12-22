"""Durable, bounded local graph + lexical/vector retrieval, not LightRAG provider."""

from __future__ import annotations

from collections import deque
import hashlib
import hmac
import json
import math
import re
import unicodedata
from typing import Callable

from sqlalchemy import Column, Integer, MetaData, String, Table, Text, select
from sqlalchemy.exc import IntegrityError

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.r17_platform.db import R17Batch1Database, ConflictError, NotFoundError
from core.r17_platform.resilience import canonical_json

metadata = MetaData()
heads = Table(
    "r17_f28_corpus_heads",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("corpus_id", String(128), primary_key=True),
    Column("version", Integer, nullable=False),
)
revs = Table(
    "r17_f28_corpus_revisions",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("corpus_id", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("embedding_model", String(128), nullable=False),
    Column("dimensions", Integer, nullable=False),
    Column("digest", String(64), nullable=False),
)
nodes = Table(
    "r17_f28_corpus_nodes",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("corpus_id", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("node_id", String(128), primary_key=True),
    Column("content", Text, nullable=False),
    Column("vector_json", Text, nullable=False),
)
edges = Table(
    "r17_f28_corpus_edges",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("corpus_id", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("source", String(128), primary_key=True),
    Column("target", String(128), primary_key=True),
)


def _id(value):
    return (
        isinstance(value, str)
        and re.fullmatch(r"[A-Za-z0-9_.:/-]{1,128}", value) is not None
    )


def _unit(vector, dimension):
    if (
        type(vector) is not list
        or len(vector) != dimension
        or any(
            type(x) not in (int, float) or abs(x) > 1e6 or not math.isfinite(x)
            for x in vector
        )
    ):
        raise ValueError("Invalid vector")
    norm = math.sqrt(math.fsum(x * x for x in vector))
    if norm < 1e-12:
        raise ValueError("Zero or tiny vector")
    return [x / norm for x in vector]


def _tokens(value):
    return set(
        re.findall(
            r"[^\W_]+",
            unicodedata.normalize("NFKC", value).casefold(),
            flags=re.UNICODE,
        )
    )


class CorpusGraphIndex:
    """Full versioned snapshot supplied by trusted indexer with known model ID.

    Policy must cover entire corpus including all documents; no per-node ACL.
    Exact bounded cosine scan + lexical ranks and reciprocal rank fusion.
    """

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        authorize: Callable[[AuthenticatedPrincipal, str, str], bool],
    ):
        if not isinstance(signing_secret, bytes) or len(signing_secret) < 32:
            raise ValueError("Configured index signing key required")
        self.engine = db.engine
        self.key = signing_secret
        self.authorize = authorize
        metadata.create_all(self.engine)

    def _check(self, p, corpus, action):
        if not _id(corpus) or not _id(p.tenant_id):
            raise ValueError("Invalid corpus scope")
        if self.authorize(p, corpus, action) is not True:
            raise PermissionError("Corpus policy denied")

    def _digest(self, p, corpus, version, model, dimension, items, links):
        return hmac.new(
            self.key,
            canonical_json(
                [
                    "R17-F28-corpus-v1",
                    p.tenant_id,
                    corpus,
                    version,
                    model,
                    dimension,
                    items,
                    links,
                ]
            ).encode(),
            hashlib.sha256,
        ).hexdigest()

    def replace(
        self,
        p,
        corpus,
        *,
        expected_version,
        embedding_model,
        dimensions,
        entities,
        relations,
    ):
        self._check(p, corpus, "index")
        if (
            type(expected_version) is not int
            or not 0 <= expected_version < 2**31 - 1
            or not _id(embedding_model)
            or type(dimensions) is not int
            or not 2 <= dimensions <= 256
        ):
            raise ValueError("Invalid index revision")
        if (
            type(entities) is not list
            or not 1 <= len(entities) <= 200
            or type(relations) is not list
            or len(relations) > 600
        ):
            raise ValueError("Corpus snapshot exceeds bounds")
        items = {}
        for item in entities:
            if (
                type(item) is not dict
                or set(item) != {"id", "text", "vector"}
                or not _id(item["id"])
                or item["id"] in items
                or not isinstance(item["text"], str)
                or not 1 <= len(item["text"]) <= 4000
            ):
                raise ValueError("Invalid or duplicate corpus node")
            items[item["id"]] = [
                item["id"],
                item["text"],
                _unit(item["vector"], dimensions),
            ]
        links = set()
        for pair in relations:
            if (
                type(pair) not in (list, tuple)
                or len(pair) != 2
                or any(not _id(x) or x not in items for x in pair)
                or pair[0] == pair[1]
            ):
                raise ValueError("Invalid corpus relation")
            links.add(tuple(pair))
        ordered = [items[k] for k in sorted(items)]
        links = sorted(links)
        version = expected_version + 1
        ident = dict(tenant_id=p.tenant_id, corpus_id=corpus, version=version)
        digest = self._digest(
            p, corpus, version, embedding_model, dimensions, ordered, links
        )
        self._check(p, corpus, "index")
        try:
            with self.engine.begin() as conn:
                if expected_version == 0:
                    conn.execute(heads.insert().values(**ident))
                else:
                    result = conn.execute(
                        heads.update()
                        .where(
                            heads.c.tenant_id == p.tenant_id,
                            heads.c.corpus_id == corpus,
                            heads.c.version == expected_version,
                        )
                        .values(version=version)
                    )
                    if result.rowcount != 1:
                        raise ConflictError(
                            "OWN12_VERSION_CONFLICT", "Corpus revision changed"
                        )
                conn.execute(
                    revs.insert().values(
                        **ident,
                        embedding_model=embedding_model,
                        dimensions=dimensions,
                        digest=digest,
                    )
                )
                conn.execute(
                    nodes.insert(),
                    [
                        dict(
                            **ident, node_id=i, content=t, vector_json=canonical_json(v)
                        )
                        for i, t, v in ordered
                    ],
                )
                if links:
                    conn.execute(
                        edges.insert(),
                        [dict(**ident, source=s, target=t) for s, t in links],
                    )
        except IntegrityError as exc:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT", "Corpus revision changed"
            ) from exc
        return version

    def query(
        self,
        p,
        corpus,
        *,
        embedding_model,
        query_text,
        query_vector,
        max_hops=2,
        top_k=10,
    ):
        self._check(p, corpus, "query")
        if (
            not isinstance(query_text, str)
            or not 1 <= len(query_text) <= 2000
            or type(max_hops) is not int
            or not 0 <= max_hops <= 2
            or type(top_k) is not int
            or not 1 <= top_k <= 20
        ):
            raise ValueError("Invalid retrieval arguments")
        with self.engine.connect() as conn:
            rev = (
                conn.execute(
                    select(revs)
                    .join(
                        heads,
                        (heads.c.tenant_id == revs.c.tenant_id)
                        & (heads.c.corpus_id == revs.c.corpus_id)
                        & (heads.c.version == revs.c.version),
                    )
                    .where(
                        heads.c.tenant_id == p.tenant_id, heads.c.corpus_id == corpus
                    )
                )
                .mappings()
                .first()
            )
            if rev is None:
                raise NotFoundError("Corpus not found")
            version = rev["version"]

            def scope(table):
                return (
                    (table.c.tenant_id == p.tenant_id)
                    & (table.c.corpus_id == corpus)
                    & (table.c.version == version)
                )

            rows = (
                conn.execute(
                    select(nodes)
                    .where(scope(nodes))
                    .order_by(nodes.c.node_id)
                    .limit(201)
                )
                .mappings()
                .all()
            )
            edge_rows = (
                conn.execute(
                    select(edges)
                    .where(scope(edges))
                    .order_by(edges.c.source, edges.c.target)
                    .limit(601)
                )
                .mappings()
                .all()
            )
        if (
            len(rows) > 200
            or len(edge_rows) > 600
            or embedding_model != rev["embedding_model"]
            or not 2 <= rev["dimensions"] <= 256
        ):
            raise ValueError("Corpus or embedding model mismatch")
        items = [
            [r["node_id"], r["content"], json.loads(r["vector_json"])] for r in rows
        ]
        links = [(e["source"], e["target"]) for e in edge_rows]
        if not hmac.compare_digest(
            rev["digest"],
            self._digest(
                p, corpus, version, embedding_model, rev["dimensions"], items, links
            ),
        ):
            raise ValueError("Corpus integrity mismatch")
        q = _unit(query_vector, rev["dimensions"])
        query_tokens = _tokens(query_text)
        lex = []
        vector = []
        by_id = {}
        for node, text, vec in items:
            by_id[node] = text
            overlap = len(query_tokens & _tokens(text))
            cosine = math.fsum(a * b for a, b in zip(q, vec))
            if overlap:
                lex.append((overlap, node))
            if cosine > 0:
                vector.append((cosine, node))
        scores = {}
        for ranking in (lex, vector):
            for rank, (_, node) in enumerate(
                sorted(ranking, key=lambda x: (-x[0], x[1])), start=1
            ):
                scores[node] = scores.get(node, 0.0) + 1 / (60 + rank)
        seeds = sorted(scores, key=lambda node: (-scores[node], node))[: min(3, top_k)]
        adjacency = {node: [] for node in by_id}
        for src, dst in links:
            adjacency[src].append(dst)
        # Multi-source shortest paths; seeds stay ranked by hybrid fusion.
        hops = {node: 0 for node in seeds}
        queue = deque(seeds)
        while queue:
            node = queue.popleft()
            if hops[node] >= max_hops:
                continue
            for other in adjacency[node]:
                if other not in hops:
                    hops[other] = hops[node] + 1
                    queue.append(other)
        order = sorted(
            hops, key=lambda node: (hops[node], -scores.get(node, 0.0), node)
        )[:top_k]
        self._check(p, corpus, "query")
        return {
            "corpus_version": version,
            "embedding_model": embedding_model,
            "retrieval_mode": "local_exact_hybrid_graph",
            "hits": [
                {"id": node, "hop": hops[node], "text": by_id[node]} for node in order
            ],
        }
