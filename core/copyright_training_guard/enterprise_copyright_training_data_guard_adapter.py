"""Domain adapter for R17-F63 Enterprise Copyright & Training-Data Guard."""

from __future__ import annotations

import re
from typing import Any, Callable
from urllib.parse import urlsplit

from core.copyright_training_guard.enterprise_copyright_training_data_guard_schema import (
    CopyrightTrainingGuardCreateRequest,
)

REVIEW_MODEL_IDS = frozenset(
    [
        "flux1_schnell",
        "flux2_klein_4b",
        "qwen_image_v1",
        "wan2_2",
        "trellis_2",
        "triposr",
        "ace_step_1_5",
    ]
)

BLOCKED_MODEL_DOMAINS: frozenset[str] = frozenset(
    {
        "civitai.com",
        "www.civitai.com",
        "mega.nz",
        "anonfiles.com",
    }
)


_HOST_LABEL = re.compile(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?")


def _source_host(value: str) -> str:
    message = "Supply a credential-free HTTPS, R2, or S3 object URI without a query or fragment."
    if any(ord(c) <= 32 for c in value) or any(c in value for c in ("?", "#", chr(92))):
        raise ValueError(message)
    try:
        parsed = urlsplit(value)
        host = (parsed.hostname or "").lower().removesuffix(".")
        port = parsed.port
    except ValueError:
        raise ValueError(message) from None
    if (
        parsed.scheme not in {"https", "r2", "s3"}
        or not host
        or len(host) > 253
        or any(not _HOST_LABEL.fullmatch(label) for label in host.split("."))
        or parsed.username is not None
        or parsed.password is not None
        or (port is not None and (parsed.scheme != "https" or port != 443))
        or not parsed.path.strip("/")
    ):
        raise ValueError(message)
    if any(
        host == blocked or host.endswith("." + blocked)
        for blocked in BLOCKED_MODEL_DOMAINS
    ):
        raise ValueError("Model source domain is blocked by local review policy.")
    return host


class CopyrightTrainingGuardAdapter:
    """Record local screening without certifying licenses or authorizing use."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: CopyrightTrainingGuardCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        host = _source_host(req.model_source_url)
        model_id = req.model_id.strip().lower()
        if model_id not in REVIEW_MODEL_IDS:
            raise ValueError("Model ID is not on the local review list.")
        return (
            {
                "status": "review",
                "workflow_id": req.workflow_id,
                "model_id": model_id,
                "model_source_host": host,
                "require_indemnity_audit": req.require_indemnity_audit,
                "execution_authorized": False,
                "license_verified": False,
            },
            False,
            None,
        )
