"""Trusted tenant-configured OIDC ID token verification; no session issuance."""

from __future__ import annotations
import base64
import json
import hashlib
import hmac
import re
import secrets
import time
from urllib.parse import urlsplit

from cryptography.hazmat.primitives.asymmetric import rsa
from sqlalchemy import Boolean, Column, Integer, MetaData, String, Table

from core.r17_platform.db import R17Batch1Database

metadata = MetaData()
nonces = Table(
    "r17_f27_oidc_nonces",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("nonce_hash", String(64), primary_key=True),
    Column("issuer", String(256), nullable=False),
    Column("client_id", String(256), nullable=False),
    Column("expires", Integer, nullable=False),
    Column("consumed", Boolean, nullable=False),
)


class TenantOIDCVerifier:
    """One preconfigured tenant/issuer/client, operator-pinned RSA public keys.

    Only the trusted internal OIDC flow should issue nonces and verify tokens.
    No discovery, JWKS URL fetching, redirects, user lookup or permissions.
    """

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        tenant_id: str,
        issuer: str,
        client_id: str,
        keys: dict[str, rsa.RSAPublicKey],
    ):
        url = urlsplit(issuer)
        if (
            not 1 <= len(tenant_id) <= 128
            or not 1 <= len(client_id) <= 256
            or len(issuer) > 256
            or url.scheme != "https"
            or not url.hostname
            or url.username
            or url.password
            or url.query
            or url.fragment
        ):
            raise ValueError("Invalid trusted OIDC configuration")
        if not 1 <= len(keys) <= 32 or any(
            not re.fullmatch(r"[A-Za-z0-9_.:-]{1,128}", k)
            or not isinstance(v, rsa.RSAPublicKey)
            or v.key_size < 2048
            for k, v in keys.items()
        ):
            raise ValueError("Require pinned RS256 public keys")
        self.tenant_id = tenant_id
        self.issuer = issuer
        self.client_id = client_id
        self.keys = dict(keys)
        self.engine = db.engine
        metadata.create_all(self.engine)

    def _scope(self, nonce):
        return (
            (nonces.c.tenant_id == self.tenant_id)
            & (nonces.c.nonce_hash == hashlib.sha256(nonce.encode()).hexdigest())
            & (nonces.c.issuer == self.issuer)
            & (nonces.c.client_id == self.client_id)
        )

    def issue_nonce(self, ttl_seconds=300):
        if type(ttl_seconds) is not int or not 1 <= ttl_seconds <= 600:
            raise ValueError("Invalid nonce TTL")
        nonce = secrets.token_urlsafe(32)
        with self.engine.begin() as conn:
            conn.execute(
                nonces.insert().values(
                    tenant_id=self.tenant_id,
                    nonce_hash=hashlib.sha256(nonce.encode()).hexdigest(),
                    issuer=self.issuer,
                    client_id=self.client_id,
                    expires=int(time.time()) + ttl_seconds,
                    consumed=False,
                )
            )
        return nonce

    def verify(self, token: str, *, expected_nonce: str) -> dict:
        import jwt

        if (
            not isinstance(token, str)
            or not 1 <= len(token) <= 16384
            or not token.isascii()
            or not isinstance(expected_nonce, str)
            or not re.fullmatch(r"[A-Za-z0-9_-]{43}", expected_nonce)
        ):
            raise ValueError("Invalid token or nonce")

        def unique(pairs):
            obj = {}
            for key, value in pairs:
                if key in obj:
                    raise ValueError("Duplicate JWT JSON key")
                obj[key] = value
            return obj

        chunks = token.split(".")
        if len(chunks) != 3 or any(
            not re.fullmatch(r"[A-Za-z0-9_-]+", part) for part in chunks
        ):
            raise ValueError("Invalid compact JWT")
        for part in chunks[:2]:
            binary = base64.urlsafe_b64decode(part + "=" * (-len(part) % 4))
            parsed = json.loads(binary.decode("utf-8"), object_pairs_hook=unique)
            if not isinstance(parsed, dict):
                raise ValueError("Invalid JWT object")
        try:
            header = jwt.get_unverified_header(token)
            kid = header.get("kid")
            if (
                header.get("alg") != "RS256"
                or not isinstance(kid, str)
                or kid not in self.keys
                or any(k in header for k in ("jku", "jwk", "x5u", "x5c", "crit"))
            ):
                raise ValueError("Untrusted token signing header")
            claims = jwt.decode(
                token,
                self.keys[kid],
                algorithms=["RS256"],
                issuer=self.issuer,
                audience=self.client_id,
                options={
                    "require": ["iss", "sub", "aud", "exp", "iat", "nonce"],
                    "strict_aud": False,
                },
                leeway=0,
            )
        except jwt.InvalidTokenError as exc:
            raise ValueError("Invalid OIDC ID token") from exc
        nonce = claims.get("nonce")
        sub = claims.get("sub")
        if (
            not isinstance(nonce, str)
            or not nonce.isascii()
            or not hmac.compare_digest(nonce, expected_nonce)
        ):
            raise ValueError("Nonce mismatch")
        if (
            not isinstance(sub, str)
            or not 1 <= len(sub) <= 255
            or not sub.isascii()
            or any(not c.isprintable() for c in sub)
        ):
            raise ValueError("Invalid subject")
        if (
            any(type(claims.get(k)) is not int for k in ("iat", "exp"))
            or claims["exp"] <= claims["iat"]
            or claims["exp"] - claims["iat"] > 600
        ):
            raise ValueError("Invalid ID token lifetime")
        if "nbf" in claims and type(claims["nbf"]) is not int:
            raise ValueError("Invalid not-before")
        aud = claims["aud"]
        if isinstance(aud, list):
            if (
                not 1 <= len(aud) <= 16
                or any(not isinstance(x, str) for x in aud)
                or len(set(aud)) != len(aud)
            ):
                raise ValueError("Invalid audiences")
            if len(aud) > 1 and claims.get("azp") != self.client_id:
                raise ValueError("Authorized party mismatch")
        if "azp" in claims and claims["azp"] != self.client_id:
            raise ValueError("Authorized party mismatch")
        scope = self._scope(expected_nonce)
        now = int(time.time())
        with self.engine.begin() as conn:
            result = conn.execute(
                nonces.update()
                .where(scope, nonces.c.consumed.is_(False), nonces.c.expires > now)
                .values(consumed=True)
            )
            if result.rowcount != 1:
                raise ValueError("Expired, unknown or replayed nonce")
        return {
            "tenant_id": self.tenant_id,
            "issuer": self.issuer,
            "subject": sub,
            "identity_token_verified": True,
            "session_issued": False,
            "permissions_applied": False,
        }
