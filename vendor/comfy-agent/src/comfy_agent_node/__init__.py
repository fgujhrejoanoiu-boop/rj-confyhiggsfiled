# SPDX-License-Identifier: MIT
# Copyright (c) Comfy Org
"""comfy-agent-node: the official Node.js runtime the local Comfy agent's
document host runs on, as its own platform wheel.

It carries the nodejs.org build for one platform, unmodified (so it keeps the
OpenJS Foundation signature), at the runtime version the agent pins, and
nothing else. Its package release is independently versioned so a reviewed
`.postN` wheel revision need not change the embedded Node. comfy-agent and
comfy-agent-go depend on that exact package release.

comfy-agent and comfy-agent-go find the runtime through this distribution's
installed file list, not by importing this module, so a comfy_agent_node folder
elsewhere on sys.path is never run.
"""

from __future__ import annotations

from pathlib import Path

from ._version import __version__

try:
    from ._buildinfo import GOARCH, GOOS
except Exception:
    GOOS = GOARCH = None


def node_path() -> Path | None:
    p = Path(__file__).resolve().parent / "_bin" / ("node.exe" if GOOS == "windows" else "node")
    return p if p.is_file() else None


__all__ = ["GOARCH", "GOOS", "__version__", "node_path"]
