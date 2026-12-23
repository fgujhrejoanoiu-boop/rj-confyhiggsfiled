"""Centralized fail-closed server-side auth, tenant isolation, and RBAC guard for R17.

Enforces:
- Real credential extraction only:
  1) API key (`Authorization: ApiKey <raw_key>` or `X-API-Key: <raw_key>`) verified via
     SHA-256 `lookup_hash` against persisted `r17_auth_api_keys` table.
  2) Signed session token (`Authorization: Bearer <token>` or `Cookie: r17_session=<token>`)
     verified via HMAC-SHA256 using validated `R17_AUTH_SIGNING_SECRET` AND checked against
     persisted `r17_auth_sessions` table.
- ZERO trust in spoofable raw identity/role headers (`x-tenant-id`, `x-actor-id`,
  `x-actor-roles`, `x-actor-permissions`).
- Fail-closed HTTP semantics with `Cache-Control: no-store`:
  - `401 UNAUTHENTICATED` on missing, invalid, expired, revoked, or spoofed-only credentials.
  - `403 TENANT_HEADER_MISMATCH` / `403 TENANT_MISMATCH` on cross-tenant access.
  - `403 FORBIDDEN_ROLE` on empty roles or insufficient role tier.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import pathlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Iterable, Mapping

from aiohttp import web
from sqlalchemy import Column, Integer, String, Text, create_engine, select
from sqlalchemy.orm import declarative_base, sessionmaker

R17_AUTH_SIGNING_SECRET_ENV = "R17_AUTH_SIGNING_SECRET"
MIN_SIGNING_SECRET_LENGTH = 32
DEFAULT_SESSION_COOKIE = "r17_session"

AuthBase = declarative_base()


class R17AuthApiKeyModel(AuthBase):
    __tablename__ = "r17_auth_api_keys"

    id = Column(String(64), primary_key=True)
    tenant_id = Column(String(128), nullable=False, index=True)
    actor_id = Column(String(128), nullable=False)
    lookup_hash = Column(String(64), nullable=False, unique=True, index=True)
    roles_json = Column(Text, nullable=False)
    zed_token = Column(String(128), nullable=False)
    revoked = Column(Integer, nullable=False, default=0)
    expires_at = Column(String(64), nullable=True)
    created_at = Column(String(64), nullable=False)


class R17AuthSessionModel(AuthBase):
    __tablename__ = "r17_auth_sessions"

    id = Column(String(64), primary_key=True)
    tenant_id = Column(String(128), nullable=False, index=True)
    actor_id = Column(String(128), nullable=False)
    session_hash = Column(String(64), nullable=False, unique=True, index=True)
    roles_json = Column(Text, nullable=False)
    zed_token = Column(String(128), nullable=False)
    revoked = Column(Integer, nullable=False, default=0)
    expires_at = Column(String(64), nullable=False)
    created_at = Column(String(64), nullable=False)


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def load_validated_signing_secret(env: Mapping[str, str] | None = None) -> bytes:
    """Load and validate R17_AUTH_SIGNING_SECRET (>=32 chars, no hardcoded default)."""
    source = env if env is not None else os.environ
    raw = (source.get(R17_AUTH_SIGNING_SECRET_ENV) or "").strip()
    if len(raw) < MIN_SIGNING_SECRET_LENGTH:
        raise AuthError(
            status=500,
            code="AUTH_CONFIG_INVALID",
            message=(
                f"{R17_AUTH_SIGNING_SECRET_ENV} must be configured with at least "
                f"{MIN_SIGNING_SECRET_LENGTH} characters."
            ),
        )
    return raw.encode("utf-8")


@dataclass(frozen=True)
class AuthenticatedPrincipal:
    tenant_id: str
    actor_id: str
    roles: frozenset[str]
    auth_method: str
    credential_id: str
    zed_token: str


class AuthError(Exception):
    def __init__(self, *, status: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


def auth_error_response(err: AuthError) -> web.Response:
    return web.json_response(
        {
            "error": {
                "code": err.code,
                "message": err.message,
            }
        },
        status=err.status,
        headers={"Cache-Control": "no-store"},
    )


class R17AuthStore:
    """SQLAlchemy/SQLite backed credential store for API keys and signed sessions."""

    def __init__(self, db_url: str) -> None:
        self.db_url = db_url
        connect_args = (
            {"check_same_thread": False} if db_url.startswith("sqlite") else {}
        )
        self.engine = create_engine(db_url, future=True, connect_args=connect_args)
        AuthBase.metadata.create_all(self.engine)
        self._session_factory = sessionmaker(
            bind=self.engine, expire_on_commit=False, future=True
        )

    @classmethod
    def from_sqlite_path(cls, db_path: str | pathlib.Path) -> "R17AuthStore":
        resolved = pathlib.Path(db_path).resolve()
        resolved.parent.mkdir(parents=True, exist_ok=True)
        return cls(f"sqlite:///{resolved}")

    def issue_api_key(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        roles: Iterable[str],
        expires_in_seconds: int | None = None,
    ) -> tuple[str, R17AuthApiKeyModel]:
        raw_key = f"r17k_{secrets.token_urlsafe(32)}"
        lookup_hash = _sha256_hex(raw_key)
        now = _utc_now()
        expires_at = (
            (now + timedelta(seconds=expires_in_seconds)).isoformat()
            if expires_in_seconds is not None
            else None
        )
        normalized_roles = sorted({r.strip() for r in roles if r and r.strip()})
        record = R17AuthApiKeyModel(
            id=f"key_{secrets.token_hex(12)}",
            tenant_id=tenant_id.strip(),
            actor_id=actor_id.strip(),
            lookup_hash=lookup_hash,
            roles_json=json.dumps(normalized_roles),
            zed_token=f"zt_{secrets.token_hex(16)}",
            revoked=0,
            expires_at=expires_at,
            created_at=now.isoformat(),
        )
        with self._session_factory() as session:
            session.add(record)
            session.commit()
            session.refresh(record)
        return raw_key, record

    def revoke_api_key(self, key_id: str) -> bool:
        with self._session_factory() as session:
            row = session.get(R17AuthApiKeyModel, key_id)
            if row is None:
                return False
            row.revoked = 1
            session.commit()
            return True

    def lookup_api_key(self, raw_key: str) -> R17AuthApiKeyModel | None:
        candidate_hash = _sha256_hex(raw_key)
        with self._session_factory() as session:
            stmt = select(R17AuthApiKeyModel).where(
                R17AuthApiKeyModel.lookup_hash == candidate_hash
            )
            row = session.execute(stmt).scalar_one_or_none()
            if row is None:
                return None
            if not hmac.compare_digest(row.lookup_hash, candidate_hash):
                return None
            return row

    def issue_signed_session(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        roles: Iterable[str],
        signing_secret: bytes,
        ttl_seconds: int = 3600,
    ) -> tuple[str, R17AuthSessionModel]:
        if len(signing_secret) < MIN_SIGNING_SECRET_LENGTH:
            raise AuthError(
                status=500,
                code="AUTH_CONFIG_INVALID",
                message="Signing secret does not meet minimum entropy length.",
            )
        now = _utc_now()
        exp = now + timedelta(seconds=ttl_seconds)
        session_id = f"ses_{secrets.token_hex(12)}"
        nonce = secrets.token_hex(16)
        payload = {
            "sid": session_id,
            "tid": tenant_id.strip(),
            "sub": actor_id.strip(),
            "exp": int(exp.timestamp()),
            "nonce": nonce,
        }
        payload_b64 = base64.urlsafe_b64encode(
            json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
        ).decode("ascii")
        sig = hmac.new(
            signing_secret, payload_b64.encode("ascii"), hashlib.sha256
        ).hexdigest()
        token = f"{payload_b64}.{sig}"
        normalized_roles = sorted({r.strip() for r in roles if r and r.strip()})
        record = R17AuthSessionModel(
            id=session_id,
            tenant_id=tenant_id.strip(),
            actor_id=actor_id.strip(),
            session_hash=_sha256_hex(token),
            roles_json=json.dumps(normalized_roles),
            zed_token=f"zt_{secrets.token_hex(16)}",
            revoked=0,
            expires_at=exp.isoformat(),
            created_at=now.isoformat(),
        )
        with self._session_factory() as session:
            session.add(record)
            session.commit()
            session.refresh(record)
        return token, record

    def revoke_session(self, session_id: str) -> bool:
        with self._session_factory() as session:
            row = session.get(R17AuthSessionModel, session_id)
            if row is None:
                return False
            row.revoked = 1
            session.commit()
            return True

    def lookup_session(self, token: str) -> R17AuthSessionModel | None:
        token_hash = _sha256_hex(token)
        with self._session_factory() as session:
            stmt = select(R17AuthSessionModel).where(
                R17AuthSessionModel.session_hash == token_hash
            )
            row = session.execute(stmt).scalar_one_or_none()
            if row is None:
                return None
            if not hmac.compare_digest(row.session_hash, token_hash):
                return None
            return row


class R17AuthGuard:
    """Fail-closed authenticator & authorizer wired to R17AuthStore + validated env secret."""

    def __init__(
        self, store: R17AuthStore, env: Mapping[str, str] | None = None
    ) -> None:
        self.store = store
        self._env = env

    def _get_signing_secret(self) -> bytes:
        return load_validated_signing_secret(self._env)

    def _is_expired(self, expires_at: str | None) -> bool:
        if not expires_at:
            return False
        parsed = datetime.fromisoformat(expires_at)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return _utc_now() >= parsed

    def _verify_api_key(self, raw_key: str) -> AuthenticatedPrincipal:
        row = self.store.lookup_api_key(raw_key)
        if row is None or row.revoked or self._is_expired(row.expires_at):
            raise AuthError(
                status=401,
                code="UNAUTHENTICATED",
                message="Invalid, revoked, or expired API key.",
            )
        roles = frozenset(json.loads(row.roles_json))
        return AuthenticatedPrincipal(
            tenant_id=row.tenant_id,
            actor_id=row.actor_id,
            roles=roles,
            auth_method="api_key",
            credential_id=row.id,
            zed_token=row.zed_token,
        )

    def _verify_signed_session(self, token: str) -> AuthenticatedPrincipal:
        if "." not in token:
            raise AuthError(
                status=401, code="UNAUTHENTICATED", message="Malformed session token."
            )
        payload_b64, provided_sig = token.rsplit(".", 1)
        secret = self._get_signing_secret()
        expected_sig = hmac.new(
            secret, payload_b64.encode("ascii"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(provided_sig, expected_sig):
            raise AuthError(
                status=401, code="UNAUTHENTICATED", message="Invalid session signature."
            )
        try:
            payload = json.loads(
                base64.urlsafe_b64decode(payload_b64.encode("ascii")).decode("utf-8")
            )
        except Exception as exc:
            raise AuthError(
                status=401, code="UNAUTHENTICATED", message="Corrupted session payload."
            ) from exc
        if int(payload.get("exp", 0)) <= int(_utc_now().timestamp()):
            raise AuthError(
                status=401, code="UNAUTHENTICATED", message="Session token expired."
            )

        row = self.store.lookup_session(token)
        if row is None or row.revoked or self._is_expired(row.expires_at):
            raise AuthError(
                status=401,
                code="UNAUTHENTICATED",
                message="Session not found or revoked.",
            )
        if row.tenant_id != payload.get("tid") or row.actor_id != payload.get("sub"):
            raise AuthError(
                status=401, code="UNAUTHENTICATED", message="Session binding mismatch."
            )

        roles = frozenset(json.loads(row.roles_json))
        return AuthenticatedPrincipal(
            tenant_id=row.tenant_id,
            actor_id=row.actor_id,
            roles=roles,
            auth_method="signed_session",
            credential_id=row.id,
            zed_token=row.zed_token,
        )

    def authenticate_request(
        self,
        request: web.Request,
        *,
        required_roles: Iterable[str] = (),
        target_tenant_id: str | None = None,
    ) -> AuthenticatedPrincipal:
        auth_header = (request.headers.get("Authorization") or "").strip()
        api_key_header = (request.headers.get("X-API-Key") or "").strip()
        cookie_token = (request.cookies.get(DEFAULT_SESSION_COOKIE) or "").strip()

        principal: AuthenticatedPrincipal | None = None
        if api_key_header:
            principal = self._verify_api_key(api_key_header)
        elif auth_header.startswith("ApiKey "):
            principal = self._verify_api_key(auth_header[7:].strip())
        elif auth_header.startswith("Bearer "):
            principal = self._verify_signed_session(auth_header[7:].strip())
        elif cookie_token:
            principal = self._verify_signed_session(cookie_token)
        else:
            raise AuthError(
                status=401,
                code="UNAUTHENTICATED",
                message="Valid API key or signed session credential is required.",
            )

        # Reject cross-tenant header spoofing even when authenticated
        claimed_tenant = (request.headers.get("X-Tenant-Id") or "").strip()
        if claimed_tenant and claimed_tenant != principal.tenant_id:
            raise AuthError(
                status=403,
                code="TENANT_HEADER_MISMATCH",
                message="Claimed tenant header does not match authenticated tenant.",
            )

        if target_tenant_id and target_tenant_id != principal.tenant_id:
            raise AuthError(
                status=403,
                code="TENANT_MISMATCH",
                message="Cross-tenant resource access is forbidden.",
            )

        if not principal.roles:
            raise AuthError(
                status=403,
                code="FORBIDDEN_ROLE",
                message="Authenticated principal has no assigned roles.",
            )

        req_set = {r.strip() for r in required_roles if r and r.strip()}
        if req_set and not (principal.roles & req_set):
            raise AuthError(
                status=403,
                code="FORBIDDEN_ROLE",
                message="Insufficient role for requested operation.",
            )

        return principal


def require_authenticated_principal(
    guard: R17AuthGuard,
    request: web.Request,
    *,
    required_roles: Iterable[str] = (),
    target_tenant_id: str | None = None,
) -> AuthenticatedPrincipal:
    return guard.authenticate_request(
        request,
        required_roles=required_roles,
        target_tenant_id=target_tenant_id,
    )
