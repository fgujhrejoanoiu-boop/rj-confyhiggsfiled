"""Private synthetic stdio-only MCP fixture."""

from pathlib import Path
import sys
from core.mcp_generative_studio_server.governed_preview_mcp import (
    Budget,
    Principal,
    PreviewLedger,
    PublishedDag,
    build_local_preview_server,
)

p = Principal("tenant", "workspace", "actor", "agent", 1, ("r22:mcp:invoke",))
ledger = PreviewLedger(
    Path(sys.argv[1]),
    catalog=lambda _: (
        PublishedDag("approved-dag", 3, "a" * 64, "b" * 64, 1001),
        PublishedDag("hidden-dag", 1, "c" * 64, "d" * 64, 100),
    ),
    budget=lambda _: Budget("account", 1, 2002, 3, 2),
    policy=lambda principal, action, dag: (
        principal == p and (dag is None or dag.id == "approved-dag")
    ),
    receipt_key=b"r" * 32,
)
build_local_preview_server(p, ledger).run(transport="stdio")
