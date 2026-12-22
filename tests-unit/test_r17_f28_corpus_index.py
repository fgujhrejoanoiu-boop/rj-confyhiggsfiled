from concurrent.futures import ThreadPoolExecutor
import pytest
from sqlalchemy import update

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.graph_rag.corpus_index import CorpusGraphIndex, nodes
from core.r17_platform.db import ConflictError, NotFoundError, R17Batch1Database

KEY = b"disposable-fixture-corpus-secret-1234567"
NODES = [
    {"id": "root", "text": "camera lens", "vector": [1, 0]},
    {"id": "middle", "text": "focal plane", "vector": [0, 1]},
    {"id": "leaf", "text": "aperture geometry", "vector": [0, 1]},
    {"id": "unrelated", "text": "other topic", "vector": [-1, 0]},
]
EDGES = [("root", "middle"), ("middle", "leaf"), ("leaf", "root")]


def p(tenant="a", actor="owner"):
    return AuthenticatedPrincipal(
        tenant, actor, frozenset({"operator"}), "api_key", "fixture", "fixture"
    )


def configure(tmp_path):
    path = tmp_path / "corpus.db"
    allowed = {"owner", "reader"}

    def authorize(p, corpus, action):
        return (
            corpus == "corpus"
            and p.actor_id in allowed
            and (action == "query" or p.actor_id == "owner")
        )

    return (
        path,
        allowed,
        authorize,
        CorpusGraphIndex(
            R17Batch1Database.from_sqlite_path(path),
            signing_secret=KEY,
            authorize=authorize,
        ),
    )


def replace(index, version, entities=NODES, relations=EDGES):
    return index.replace(
        p(),
        "corpus",
        expected_version=version,
        embedding_model="fixture-v1",
        dimensions=2,
        entities=entities,
        relations=relations,
    )


def query(index, principal=p(), **kwargs):
    return index.query(
        principal,
        "corpus",
        **{
            "embedding_model": "fixture-v1",
            "query_text": "camera",
            "query_vector": [1, 0],
            "max_hops": 2,
            **kwargs,
        },
    )


def test_hybrid_two_hop_restart_model_and_tenant(tmp_path):
    path, allowed, authorize, index = configure(tmp_path)
    assert replace(index, 0) == 1
    with pytest.raises(NotFoundError):
        query(index, p("b"))
    reopened = CorpusGraphIndex(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=KEY,
        authorize=authorize,
    )
    result = query(reopened, p(actor="reader"))
    assert [(h["id"], h["hop"]) for h in result["hits"]] == [
        ("root", 0),
        ("middle", 1),
        ("leaf", 2),
    ]
    assert len(query(reopened, max_hops=1)["hits"]) == 2
    assert query(reopened, query_text="none", query_vector=[0, -1])["hits"] == []
    with pytest.raises(ValueError, match="model"):
        query(reopened, embedding_model="fixture-v2")
    allowed.remove("reader")
    with pytest.raises(PermissionError):
        query(reopened, p(actor="reader"))


def test_cas_tamper_and_invalid_edges(tmp_path):
    path, _, authorize, index = configure(tmp_path)
    with pytest.raises(ValueError):
        replace(index, 0, relations=[("root", "unknown")])
    with pytest.raises(ValueError):
        replace(
            index,
            0,
            entities=[{"id": "x", "text": "x", "vector": [float("nan"), 1]}],
            relations=[],
        )
    replace(index, 0)
    other = CorpusGraphIndex(
        R17Batch1Database.from_sqlite_path(path),
        signing_secret=KEY,
        authorize=authorize,
    )

    def race(reg):
        try:
            return replace(reg, 1)
        except ConflictError:
            return "conflict"

    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(race, [index, other]), key=str) == [2, "conflict"]
    assert query(other)["corpus_version"] == 2
    with index.engine.begin() as conn:
        conn.execute(
            update(nodes)
            .where(nodes.c.version == 2, nodes.c.node_id == "leaf")
            .values(content="tampered")
        )
    with pytest.raises(ValueError, match="integrity"):
        query(other)


def test_lexical_only_and_vector_only_candidates(tmp_path):
    _, _, _, index = configure(tmp_path)
    documents = [
        {"id": "both", "text": "camera lens", "vector": [1, 0]},
        {"id": "lexical", "text": "camera manual", "vector": [0, 1]},
        {"id": "vector", "text": "optics setup", "vector": [0.9, 0.1]},
        {"id": "irrelevant", "text": "pasta recipe", "vector": [-1, 0]},
    ]
    replace(index, 0, entities=documents, relations=[])
    hits = query(index, max_hops=0)["hits"]
    assert hits[0]["id"] == "both"
    assert {h["id"] for h in hits} == {"both", "lexical", "vector"}
