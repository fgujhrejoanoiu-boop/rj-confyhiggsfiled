"""Bounded synthetic index benchmark, not external semantic model evaluation."""

import json
from pathlib import Path
import sys
import tempfile
import time
from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.graph_rag.corpus_index import CorpusGraphIndex
from core.r17_platform.db import R17Batch1Database


def main():
    with tempfile.TemporaryDirectory() as tmp:
        index = CorpusGraphIndex(
            R17Batch1Database.from_sqlite_path(Path(tmp) / "graph.db"),
            signing_secret=b"local-synthetic-fixture-key-1234567890123456789",
            authorize=lambda *_: True,
        )
        principal = AuthenticatedPrincipal(
            "fixture", "actor", frozenset({"operator"}), "api_key", "fixture", "fixture"
        )
        nodes = [
            {
                "id": f"node{i:03d}",
                "text": "needle camera" if i == 0 else f"fixture document {i}",
                "vector": [
                    1.0 if j == (0 if i == 0 else 1) else 0.0 for j in range(256)
                ],
            }
            for i in range(200)
        ]
        links = [("node000", "node001"), ("node001", "node002")]
        links.extend(
            (f"node{i:03d}", f"node{j:03d}")
            for i in range(3, 195)
            for j in (i + 1, i + 2, i + 3)
        )
        index.replace(
            principal,
            "fixture",
            expected_version=0,
            embedding_model="synthetic-v1",
            dimensions=256,
            entities=nodes,
            relations=links,
        )
        times = []
        for _ in range(30):
            start = time.perf_counter()
            result = index.query(
                principal,
                "fixture",
                embedding_model="synthetic-v1",
                query_text="needle",
                query_vector=[1.0] + [0.0] * 255,
                max_hops=2,
                top_k=3,
            )
            times.append((time.perf_counter() - start) * 1000)
            assert [hit["id"] for hit in result["hits"]] == [
                "node000",
                "node001",
                "node002",
            ]
        sys.stdout.write(
            json.dumps(
                {
                    "nodes": 200,
                    "edges": len(links),
                    "dimensions": 256,
                    "queries": 30,
                    "synthetic_recall_at_3": 1.0,
                    "local_p95_ms": round(sorted(times)[28], 3),
                }
            )
            + "\n"
        )


if __name__ == "__main__":
    main()
