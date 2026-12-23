"""Store a client-supplied opaque envelope without accessing encryption keys."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.e2ee_prerelease_vault.e2ee_pre_release_studio_vault_schema import (
    E2eePrereleaseVaultCreateRequest,
)


class E2eePrereleaseVaultAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        # Preserve the route factory interface; this adapter uses neither input.
        pass

    def evaluate(
        self, *, tenant_id: str, req: E2eePrereleaseVaultCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        return (
            {
                "status": "envelope_stored",
                "envelope_format": req.envelope_format or "client_aes_gcm_v1",
                **req.model_dump(exclude_none=True),
            },
            False,
            None,
        )
