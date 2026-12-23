"""R17-F38 Standalone Web Application package."""

from core.web_app_shell.standalone_web_application_adapter import (
    StandaloneWebAppAdapter,
)
from core.web_app_shell.standalone_web_application_schema import (
    WebWorkspaceSessionCreateRequest,
    WebWorkspaceSessionUpdateRequest,
)
from core.web_app_shell.standalone_web_application_service import (
    EVENT_TYPE_F38,
    StandaloneWebAppService,
)

__all__ = [
    "EVENT_TYPE_F38",
    "StandaloneWebAppAdapter",
    "StandaloneWebAppService",
    "WebWorkspaceSessionCreateRequest",
    "WebWorkspaceSessionUpdateRequest",
]
