"""Local non-executing MCP studio preview and cumulative reservation ledger."""

from __future__ import annotations

from contextlib import closing, contextmanager
from dataclasses import asdict, dataclass
import hashlib
import hmac
import json
import re
import sqlite3
from typing import Callable


SHA = re.compile(r"^[a-f0-9]{64}$")


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False
    ).encode()


def _id(value):
    if type(value) is not str or not 1 <= len(value) <= 128:
        raise ValueError("invalid identity")


@dataclass(frozen=True)
class Principal:
    tenant: str
    workspace: str
    actor: str
    agent: str
    depth: int
    scopes: tuple[str, ...]

    def __post_init__(self):
        for value in (self.tenant, self.workspace, self.actor, self.agent):
            _id(value)
        if (
            type(self.depth) is not int
            or not 1 <= self.depth <= 20
            or type(self.scopes) is not tuple
        ):
            raise ValueError("invalid session")


@dataclass(frozen=True)
class Budget:
    account: str
    revision: int
    cap_micro_usd: int
    max_depth: int
    max_reservations: int

    def validate(self, principal):
        _id(self.account)
        if (
            type(self.revision) is not int
            or self.revision < 1
            or type(self.cap_micro_usd) is not int
            or not 1 <= self.cap_micro_usd <= 10**9
            or type(self.max_depth) is not int
            or not 1 <= self.max_depth <= 10
            or type(self.max_reservations) is not int
            or not 1 <= self.max_reservations <= 10000
        ):
            raise ValueError("invalid budget")
        if principal.depth > self.max_depth:
            raise PermissionError("agent invocation depth exceeded")


@dataclass(frozen=True)
class PublishedDag:
    id: str
    revision: int
    model_sha256: str
    graph_sha256: str
    estimate_micro_usd: int

    def validate(self):
        _id(self.id)
        if (
            type(self.revision) is not int
            or self.revision < 1
            or type(self.estimate_micro_usd) is not int
            or not 1 <= self.estimate_micro_usd <= 10**9
        ):
            raise ValueError("invalid published revision")
        if any(
            type(d) is not str or not SHA.fullmatch(d)
            for d in (self.model_sha256, self.graph_sha256)
        ):
            raise ValueError("invalid approved artifact digest")


class PreviewLedger:
    """Callbacks supply current authenticated scope, DAG publication, and budget.

    This is a local reservation ledger, not R20 billing. It never executes any
    workflow; no dispatch callback exists. A trusted transport must construct
    the principal, never from MCP tool arguments.
    """

    def __init__(
        self,
        path,
        *,
        catalog: Callable,
        budget: Callable,
        policy: Callable,
        receipt_key: bytes,
    ):
        if type(receipt_key) is not bytes or len(receipt_key) < 32:
            raise ValueError("weak receipt key")
        self.path, self.catalog, self.budget, self.policy, self.receipt_key = (
            path,
            catalog,
            budget,
            policy,
            receipt_key,
        )
        with self._db() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS f69_reservations(
                tenant TEXT, workspace TEXT, account TEXT, request_id TEXT,
                identity_sha256 TEXT NOT NULL, units INTEGER NOT NULL, receipt_json TEXT NOT NULL,
                PRIMARY KEY(tenant,workspace,account,request_id))""")

    @contextmanager
    def _db(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db, db:
            yield db

    def _budget(self, principal):
        if (
            "r22:mcp:invoke" not in principal.scopes
            or self.policy(principal, "session", None) is not True
        ):
            raise PermissionError("MCP scope denied")
        budget = self.budget(principal)
        if type(budget) is not Budget:
            raise PermissionError("missing budget authority")
        budget.validate(principal)
        return budget

    def list_published(self, principal):
        budget = self._budget(principal)
        items = self.catalog(principal)
        if type(items) is not tuple or len(items) > 256:
            raise ValueError("invalid catalog")
        unique = set()
        result = []
        for dag in items:
            if type(dag) is not PublishedDag:
                raise ValueError("invalid publication")
            dag.validate()
            if dag.id in unique:
                raise ValueError("ambiguous publication")
            unique.add(dag.id)
            if self.policy(principal, "preview", dag) is True:
                result.append(
                    {
                        "id": dag.id,
                        "revision": dag.revision,
                        "estimate_micro_usd": dag.estimate_micro_usd,
                    }
                )
        if self._budget(principal) != budget or self.catalog(principal) != items:
            raise PermissionError("catalog or budget authority changed")
        approved = {item["id"] for item in result}
        if any(
            dag.id in approved and self.policy(principal, "preview", dag) is not True
            for dag in items
        ):
            raise PermissionError("published DAG permission changed")
        return result

    def _current(self, principal, dag_id, revision):
        _id(dag_id)
        if type(revision) is not int or revision < 1:
            raise ValueError("invalid DAG revision")
        budget = self._budget(principal)
        items = self.catalog(principal)
        if type(items) is not tuple or len(items) > 256:
            raise ValueError("invalid catalog")
        matches = [d for d in items if type(d) is PublishedDag and d.id == dag_id]
        if len(matches) != 1 or matches[0].revision != revision:
            raise PermissionError("unpublished or stale DAG")
        dag = matches[0]
        dag.validate()
        if self.policy(principal, "preview", dag) is not True:
            raise PermissionError("published DAG policy denied")
        return budget, dag

    @staticmethod
    def _totals(db, key):
        return db.execute(
            "SELECT COALESCE(SUM(units),0),COUNT(*) FROM f69_reservations WHERE tenant=? AND workspace=? AND account=?",
            key,
        ).fetchone()

    @staticmethod
    def _check(budget, dag, spent, count):
        if (
            spent + dag.estimate_micro_usd > budget.cap_micro_usd
            or count >= budget.max_reservations
        ):
            raise PermissionError("cumulative local reservation cap exceeded")

    def preview(self, principal, dag_id, revision):
        budget, dag = self._current(principal, dag_id, revision)
        with self._db() as db:
            spent, count = self._totals(
                db, (principal.tenant, principal.workspace, budget.account)
            )
        self._check(budget, dag, spent, count)
        if self._current(principal, dag_id, revision) != (budget, dag):
            raise PermissionError("authority changed")
        return {
            "dag_id": dag_id,
            "revision": revision,
            "estimate_micro_usd": dag.estimate_micro_usd,
            "reserved_micro_usd": spent,
            "cap_micro_usd": budget.cap_micro_usd,
            "status": "preview_only",
            "execution_authorized": False,
            "billing_authorized": False,
        }

    def reserve(self, principal, dag_id, revision, request_id):
        _id(request_id)
        budget, dag = self._current(principal, dag_id, revision)
        if self.policy(principal, "reserve", dag) is not True:
            raise PermissionError("reservation denied")
        identity = hashlib.sha256(
            _json(
                {
                    "principal": asdict(principal),
                    "budget": asdict(budget),
                    "dag": asdict(dag),
                    "request": request_id,
                }
            )
        ).hexdigest()
        key = (principal.tenant, principal.workspace, budget.account)
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            if (
                self._current(principal, dag_id, revision) != (budget, dag)
                or self.policy(principal, "reserve", dag) is not True
            ):
                raise PermissionError("reservation authority changed")
            prior = db.execute(
                "SELECT identity_sha256,receipt_json FROM f69_reservations WHERE tenant=? AND workspace=? AND account=? AND request_id=?",
                (*key, request_id),
            ).fetchone()
            if prior:
                if prior[0] != identity:
                    raise ValueError("conflicting reservation replay")
                result = json.loads(prior[1])
                signature = result.pop("hmac_sha256", None)
                if (
                    type(signature) is not str
                    or not signature.isascii()
                    or not hmac.compare_digest(
                        signature,
                        hmac.new(
                            self.receipt_key, _json(result), hashlib.sha256
                        ).hexdigest(),
                    )
                ):
                    raise PermissionError("stored local receipt invalid")
                result["hmac_sha256"] = signature
                return result
            spent, count = self._totals(db, key)
            self._check(budget, dag, spent, count)
            result = {
                "request_id": request_id,
                "identity_sha256": identity,
                "dag_id": dag_id,
                "revision": revision,
                "model_sha256": dag.model_sha256,
                "graph_sha256": dag.graph_sha256,
                "reserved_micro_usd": dag.estimate_micro_usd,
                "cumulative_micro_usd": spent + dag.estimate_micro_usd,
                "budget_cap_micro_usd": budget.cap_micro_usd,
                "status": "reserved_preview_only",
                "execution_authorized": False,
                "billing_authorized": False,
            }
            result["hmac_sha256"] = hmac.new(
                self.receipt_key, _json(result), hashlib.sha256
            ).hexdigest()
            db.execute(
                "INSERT INTO f69_reservations VALUES(?,?,?,?,?,?,?)",
                (
                    *key,
                    request_id,
                    identity,
                    dag.estimate_micro_usd,
                    _json(result).decode(),
                ),
            )
        return result


def build_local_preview_server(principal: Principal, ledger: PreviewLedger):
    """Actual MCP SDK server, fixed trusted principal per private connection.

    Do not expose directly via public HTTP. OAuth2/R22 adaptation is not included.
    """
    from mcp.server.mcpserver import MCPServer
    from mcp.types import ToolAnnotations

    server = MCPServer(
        "r17-studio-preview", description="Non-executing published workflow previews"
    )

    @server.tool(annotations=ToolAnnotations(readOnlyHint=True), structured_output=True)
    def list_published_workflows() -> dict:
        """List only approved workflow metadata, never raw graphs."""
        return {
            "workflows": ledger.list_published(principal),
            "execution_authorized": False,
        }

    @server.tool(annotations=ToolAnnotations(readOnlyHint=True), structured_output=True)
    def preview_invocation(dag_id: str, revision: int) -> dict:
        """Preview a published workflow against local budget; never runs it."""
        return ledger.preview(principal, dag_id, revision)

    @server.tool(
        annotations=ToolAnnotations(
            readOnlyHint=False, idempotentHint=True, destructiveHint=False
        ),
        structured_output=True,
    )
    def reserve_preview(dag_id: str, revision: int, request_id: str) -> dict:
        """Record a local capped preview reservation, not a charge or execution."""
        return ledger.reserve(principal, dag_id, revision, request_id)

    return server
