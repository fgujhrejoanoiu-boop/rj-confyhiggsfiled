# SPDX-License-Identifier: MIT
# Copyright (c) Comfy Org
"""comfy-agent: PyPI distribution of the local Comfy agent.

This package is the thin MIT shim + the platform Go binary + the doc-host
JavaScript. See services/agent/packaging/README.md and PRD: Local agent
distribution.
"""
from ._version import __version__

__all__ = ["__version__"]
