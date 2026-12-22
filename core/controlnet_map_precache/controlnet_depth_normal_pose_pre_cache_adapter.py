"""Domain adapter for R17-F70 ControlNet Depth/Normal/Pose Pre-Cache."""

from __future__ import annotations

from typing import Any, Callable

from core.controlnet_map_precache.controlnet_depth_normal_pose_pre_cache_schema import (
    ControlnetMapPrecacheCreateRequest,
)
from core.r17_platform.resilience import canonical_json, sha256_hex


class ControlnetMapPrecacheAdapter:
    """Calculate a prospective tenant-scoped cache identity; no map is generated."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: ControlnetMapPrecacheCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        identity = {
            "namespace": "r17:f70:map:v2",
            "tenant_id": tenant_id,
            "map_kind": req.map_kind,
            "source_frame_sha256": req.source_frame_sha256,
            "preprocessor_version": req.preprocessor_version,
            "resolution": req.resolution,
        }
        return (
            {
                "status": "planned",
                "map_kind": req.map_kind,
                "preprocessor_version": req.preprocessor_version,
                "resolution": req.resolution,
                "ttl_days": req.ttl_days,
                "cache_key_version": 2,
                "cache_content_key": sha256_hex(canonical_json(identity)),
                "cache_populated": False,
            },
            False,
            None,
        )
