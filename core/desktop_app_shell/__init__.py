"""R17-F39 Standalone Desktop Application package."""

from core.desktop_app_shell.standalone_desktop_application_adapter import (
    StandaloneDesktopAppAdapter,
)
from core.desktop_app_shell.standalone_desktop_application_schema import (
    DesktopSyncStateCreateRequest,
    DesktopSyncStateUpdateRequest,
)
from core.desktop_app_shell.standalone_desktop_application_service import (
    EVENT_TYPE_F39,
    StandaloneDesktopAppService,
)

__all__ = [
    "DesktopSyncStateCreateRequest",
    "DesktopSyncStateUpdateRequest",
    "EVENT_TYPE_F39",
    "StandaloneDesktopAppAdapter",
    "StandaloneDesktopAppService",
]
