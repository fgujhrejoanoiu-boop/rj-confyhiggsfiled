"""Centralized fail-closed server-side authentication, tenant isolation, and RBAC guard."""

from core.auth.r17_auth_guard import (
    R17_AUTH_SIGNING_SECRET_ENV,
    AuthError,
    AuthenticatedPrincipal,
    R17AuthGuard,
    R17AuthStore,
    auth_error_response,
    load_validated_signing_secret,
    require_authenticated_principal,
)

__all__ = [
    "R17_AUTH_SIGNING_SECRET_ENV",
    "AuthError",
    "AuthenticatedPrincipal",
    "R17AuthGuard",
    "R17AuthStore",
    "auth_error_response",
    "load_validated_signing_secret",
    "require_authenticated_principal",
]
