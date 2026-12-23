"""Actual MCP SDK stdio and persistent local capped reserve tests."""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
import sys

from mcp import ClientSession
from mcp.client.stdio import StdioServerParameters, stdio_client
import pytest

from core.mcp_generative_studio_server.governed_preview_mcp import (
    Budget,
    Principal,
    PreviewLedger,
    PublishedDag,
)

P = Principal("tenant", "workspace", "actor", "agent", 1, ("r22:mcp:invoke",))
DAG = PublishedDag("approved-dag", 3, "a" * 64, "b" * 64, 1001)


@pytest.mark.asyncio
async def test_real_mcp_protocol_stdio(tmp_path):
    args = StdioServerParameters(
        command=sys.executable,
        args=[
            str(Path(__file__).with_name("f69_mcp_fixture.py")),
            str(tmp_path / "ledger.db"),
        ],
        cwd=str(Path(__file__).resolve().parents[2]),
        env={"PYTHONPATH": "."},
    )
    async with (
        stdio_client(args) as (read, write),
        ClientSession(read, write) as client,
    ):
        init = await client.initialize()
        assert init.server_info.name == "r17-studio-preview"
        tools = await client.list_tools()
        assert {t.name for t in tools.tools} == {
            "list_published_workflows",
            "preview_invocation",
            "reserve_preview",
        }
        result = await client.call_tool("list_published_workflows", {})
        assert not result.is_error
        assert result.structured_content["workflows"] == [
            {"id": "approved-dag", "revision": 3, "estimate_micro_usd": 1001}
        ]
        assert not result.structured_content["execution_authorized"]
        fail = await client.call_tool(
            "preview_invocation", {"dag_id": "hidden-dag", "revision": 1}
        )
        assert fail.is_error
        for request in ("one", "two"):
            result = await client.call_tool(
                "reserve_preview",
                {"dag_id": "approved-dag", "revision": 3, "request_id": request},
            )
            assert (
                not result.is_error
                and not result.structured_content["execution_authorized"]
            )
        assert result.structured_content["cumulative_micro_usd"] == 2002
        fail = await client.call_tool(
            "reserve_preview",
            {"dag_id": "approved-dag", "revision": 3, "request_id": "three"},
        )
        assert fail.is_error
        replay = await client.call_tool(
            "reserve_preview",
            {"dag_id": "approved-dag", "revision": 3, "request_id": "two"},
        )
        assert replay.structured_content == result.structured_content


def test_atomic_budget_across_connections_and_scope(tmp_path):
    db = tmp_path / "ledger.db"
    current = [Budget("account", 1, 1001, 3, 2)]

    def repo():
        return PreviewLedger(
            db,
            catalog=lambda _: (DAG,),
            budget=lambda _: current[0],
            policy=lambda p, a, d: p.tenant == "tenant",
            receipt_key=b"r" * 32,
        )

    def reserve(request):
        try:
            return repo().reserve(P, DAG.id, 3, request)
        except PermissionError:
            return None

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(reserve, ["a", "b"]))
    assert sum(result is not None for result in results) == 1
    winner = next(r for r in results if r is not None)
    assert repo().reserve(P, DAG.id, 3, winner["request_id"]) == winner
    with pytest.raises(PermissionError):
        repo().reserve(replace(P, depth=4), DAG.id, 3, "deep")
    with pytest.raises(PermissionError):
        repo().preview(replace(P, scopes=()), DAG.id, 3)
    with pytest.raises(PermissionError):
        repo().preview(replace(P, tenant="foreign"), DAG.id, 3)
    with pytest.raises(PermissionError):
        repo().preview(P, DAG.id, 2)
    current[0] = Budget("account", 2, 1001, 3, 2)
    with pytest.raises(ValueError):
        repo().reserve(P, DAG.id, 3, winner["request_id"])


def test_catalog_and_policy_changes_fail_closed(tmp_path):
    current = [(DAG,)]
    allowed = [True]

    def policy(principal, action, dag):
        if action == "reserve":
            allowed[0] = False
            return True
        return allowed[0]

    ledger = PreviewLedger(
        tmp_path / "ledger.db",
        catalog=lambda _: current[0],
        budget=lambda _: Budget("account", 1, 1001, 3, 2),
        policy=policy,
        receipt_key=b"r" * 32,
    )
    with pytest.raises(PermissionError):
        ledger.reserve(P, DAG.id, 3, "race")
    allowed[0] = True
    current[0] = (replace(DAG, revision=4),)
    with pytest.raises(PermissionError):
        ledger.preview(P, DAG.id, 3)
