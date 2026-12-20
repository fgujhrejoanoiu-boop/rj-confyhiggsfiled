"""R17-F36 Active-Active Multi-Region Geo-Replication package."""

from core.multi_region.active_active_multi_region_geo_replication_adapter import (
    MultiRegionGeoAdapter,
    validate_region_topology,
)
from core.multi_region.active_active_multi_region_geo_replication_schema import (
    MultiRegionShardCreateRequest,
    MultiRegionShardUpdateRequest,
)
from core.multi_region.active_active_multi_region_geo_replication_service import (
    EVENT_TYPE_F36,
    MultiRegionGeoService,
)

__all__ = [
    "EVENT_TYPE_F36",
    "MultiRegionGeoAdapter",
    "MultiRegionGeoService",
    "MultiRegionShardCreateRequest",
    "MultiRegionShardUpdateRequest",
    "validate_region_topology",
]
