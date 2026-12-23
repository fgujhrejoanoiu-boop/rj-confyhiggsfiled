"""Opt-in scoped local hybrid index for trusted asset ingestion and retrieval."""

from __future__ import annotations

import json
import math
import sqlite3
from contextlib import contextmanager, closing
from dataclasses import dataclass
from typing import Callable

from .semantic_model_lora_output_search_adapter import (
    _cosine_similarity,
    _lexical_overlap,
)

KINDS = {"model", "lora", "output", "prompt"}
MAX_ASSETS = 10000


@dataclass(frozen=True)
class Scope:
    tenant: str
    workspace: str
    actor: str

    def __post_init__(self):
        if any(
            not isinstance(v, str) or not 1 <= len(v) <= 128
            for v in (self.tenant, self.workspace, self.actor)
        ):
            raise ValueError("invalid scope")


# The policy must be operator-supplied, authoritative and fail closed.
Policy = Callable[[Scope, str, str | None], bool]


def _vector(values: list[float], dimensions: int) -> list[float]:
    if (
        type(values) is not list
        or len(values) != dimensions
        or any(
            type(v) not in (int, float)
            or (type(v) is int and abs(v) > 2**53 - 1)
            or not math.isfinite(v)
            for v in values
        )
        or not any(values)
    ):
        raise ValueError("invalid embedding")
    return [float(v) for v in values]


class WorkspaceIndex:
    def __init__(self, path, *, model: str, dimensions: int, policy: Policy):
        if (
            type(model) is not str
            or not model
            or len(model) > 128
            or type(dimensions) is not int
            or not 2 <= dimensions <= 2048
        ):
            raise ValueError("invalid embedding space")
        self.path, self.model, self.dimensions, self.policy = (
            path,
            model,
            dimensions,
            policy,
        )
        with self._connect() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS f60_assets (
                tenant TEXT NOT NULL, workspace TEXT NOT NULL, model TEXT NOT NULL,
                dimensions INTEGER NOT NULL, id TEXT NOT NULL, kind TEXT NOT NULL,
                revision INTEGER NOT NULL, tags TEXT NOT NULL, vector TEXT NOT NULL,
                PRIMARY KEY (tenant, workspace, model, dimensions, id))""")

    @contextmanager
    def _connect(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db, db:
            yield db

    def _allow(self, scope, action, asset=None):
        if self.policy(scope, action, asset) is not True:
            raise PermissionError("asset policy denied")

    def put(
        self,
        scope: Scope,
        *,
        asset_id: str,
        kind: str,
        revision: int,
        tags: list[str],
        embedding: list[float],
    ) -> None:
        self._allow(scope, "index", asset_id)
        if (
            not isinstance(asset_id, str)
            or not 1 <= len(asset_id) <= 128
            or kind not in KINDS
            or type(revision) is not int
            or not 1 <= revision <= 2**31 - 1
            or len(tags) > 32
            or any(not isinstance(t, str) or len(t) > 512 for t in tags)
        ):
            raise ValueError("invalid asset")
        vector = json.dumps(_vector(embedding, self.dimensions), allow_nan=False)
        tags_json = json.dumps(tags)
        key = (scope.tenant, scope.workspace, self.model, self.dimensions, asset_id)
        with self._connect() as db:
            db.execute("BEGIN IMMEDIATE")
            previous = db.execute(
                "SELECT revision, kind, tags, vector FROM f60_assets WHERE tenant=? AND workspace=? AND model=? AND dimensions=? AND id=?",
                key,
            ).fetchone()
            if previous and revision <= previous[0]:
                if previous == (revision, kind, tags_json, vector):
                    return
                raise ValueError("stale or conflicting asset revision")
            if (
                not previous
                and db.execute(
                    "SELECT COUNT(*) FROM f60_assets WHERE tenant=? AND workspace=? AND model=? AND dimensions=?",
                    key[:4],
                ).fetchone()[0]
                >= MAX_ASSETS
            ):
                raise ValueError("local index capacity exceeded")
            self._allow(scope, "index", asset_id)
            db.execute(
                """INSERT INTO f60_assets VALUES (?,?,?,?,?,?,?,?,?)
                ON CONFLICT (tenant,workspace,model,dimensions,id) DO UPDATE SET
                kind=excluded.kind, revision=excluded.revision,tags=excluded.tags,vector=excluded.vector""",
                (*key, kind, revision, tags_json, vector),
            )

    def search(
        self,
        scope: Scope,
        *,
        query: str,
        embedding: list[float],
        top_k: int = 10,
        kind: str | None = None,
    ) -> list[dict]:
        self._allow(scope, "search")
        if (
            not isinstance(query, str)
            or len(query) > 512
            or type(top_k) is not int
            or not 1 <= top_k <= 100
            or (kind is not None and kind not in KINDS)
        ):
            raise ValueError("invalid query")
        vector = _vector(embedding, self.dimensions)
        with self._connect() as db:
            rows = db.execute(
                """SELECT id,kind,revision,tags,vector FROM f60_assets
                WHERE tenant=? AND workspace=? AND model=? AND dimensions=?
                AND (? IS NULL OR kind=?) LIMIT ?""",
                (
                    scope.tenant,
                    scope.workspace,
                    self.model,
                    self.dimensions,
                    kind,
                    kind,
                    MAX_ASSETS + 1,
                ),
            ).fetchall()
        if len(rows) > MAX_ASSETS:
            raise ValueError("local index capacity exceeded")
        results = []
        for asset, asset_kind, revision, tags, stored in rows:
            if self.policy(scope, "read", asset) is not True:
                continue
            similarity = _cosine_similarity(
                vector, _vector(json.loads(stored), self.dimensions)
            )
            lexical = _lexical_overlap(query, json.loads(tags))
            results.append(
                {
                    "id": asset,
                    "kind": asset_kind,
                    "revision": revision,
                    "score": round(0.7 * max(0, similarity) + 0.3 * lexical, 6),
                }
            )
        results.sort(key=lambda r: (-r["score"], r["id"]))
        self._allow(scope, "search")
        return [r for r in results if self.policy(scope, "read", r["id"]) is True][
            :top_k
        ]
