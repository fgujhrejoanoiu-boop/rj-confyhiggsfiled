"""R17-F26 R25 Branded Email Edge & Inbound Reply Pipe package."""

from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_adapter import (
    BrandedEmailEdgeAdapter,
)
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_schema import (
    EmailEdgeCreateRequest,
    EmailEdgeUpdateRequest,
)
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_service import (
    EVENT_TYPE_F26,
    BrandedEmailEdgeService,
)

__all__ = [
    "BrandedEmailEdgeAdapter",
    "BrandedEmailEdgeService",
    "EVENT_TYPE_F26",
    "EmailEdgeCreateRequest",
    "EmailEdgeUpdateRequest",
]
