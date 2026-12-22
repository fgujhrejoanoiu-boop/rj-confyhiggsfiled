"""R17-F23 R37 Embedded Analytics & Executive Dashboards package."""

from core.analytics_bi.r37_embedded_analytics_executive_dashboards_adapter import (
    EmbeddedAnalyticsAdapter,
    mint_embed_jwt_hs256,
)
from core.analytics_bi.r37_embedded_analytics_executive_dashboards_schema import (
    AnalyticsEmbedCreateRequest,
    AnalyticsEmbedUpdateRequest,
)
from core.analytics_bi.r37_embedded_analytics_executive_dashboards_service import (
    EVENT_TYPE_F23,
    EmbeddedAnalyticsService,
)

__all__ = [
    "AnalyticsEmbedCreateRequest",
    "AnalyticsEmbedUpdateRequest",
    "EVENT_TYPE_F23",
    "EmbeddedAnalyticsAdapter",
    "EmbeddedAnalyticsService",
    "mint_embed_jwt_hs256",
]
