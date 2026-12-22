"""Internal short-lived RS256 embed credential issuer; no provider integration."""

from __future__ import annotations

import base64
import json
import re
import secrets
import time
from typing import Callable

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa

from core.auth.r17_auth_guard import AuthenticatedPrincipal

AUDIENCE = "contracts.bi.embed.jwt.v1"


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _number(value: int) -> str:
    return _b64(value.to_bytes((value.bit_length() + 7) // 8, "big"))


def _identifier(value: str) -> bool:
    return (
        isinstance(value, str)
        and re.fullmatch(r"[A-Za-z0-9_.:-]{1,128}", value) is not None
    )


class RS256EmbedIssuer:
    """Only trusted internal code may construct this with configured key/policy.

    The policy must freshly authorize the exact authenticated subject, tenant,
    dashboard and *all* widgets. Token recipients must pin issuer/audience,
    algorithm and trusted JWKS, and enforce the signed resource scope.
    """

    def __init__(
        self,
        *,
        private_key: rsa.RSAPrivateKey,
        key_id: str,
        issuer: str,
        authorize: Callable[[AuthenticatedPrincipal, str, tuple[str, ...]], bool],
    ):
        if (
            not isinstance(private_key, rsa.RSAPrivateKey)
            or private_key.key_size < 2048
        ):
            raise ValueError("Configured RSA key must be at least 2048 bits")
        if (
            not _identifier(key_id)
            or not isinstance(issuer, str)
            or not 1 <= len(issuer) <= 256
            or not issuer.isascii()
            or any(c.isspace() or ord(c) < 33 for c in issuer)
        ):
            raise ValueError("Invalid issuer or key id")
        self._key = private_key
        self.key_id = key_id
        self.issuer = issuer
        self.authorize = authorize

    def jwks(self) -> dict:
        public = self._key.public_key().public_numbers()
        return {
            "keys": [
                {
                    "kty": "RSA",
                    "use": "sig",
                    "alg": "RS256",
                    "kid": self.key_id,
                    "n": _number(public.n),
                    "e": _number(public.e),
                }
            ]
        }

    def issue(
        self,
        principal: AuthenticatedPrincipal,
        *,
        dashboard_id: str,
        widget_ids: tuple[str, ...],
        ttl_seconds: int,
    ) -> str:
        if not all(
            _identifier(v)
            for v in (principal.tenant_id, principal.actor_id, dashboard_id)
        ):
            raise ValueError("Invalid subject or dashboard scope")
        if (
            type(widget_ids) is not tuple
            or not 1 <= len(widget_ids) <= 32
            or not all(_identifier(w) for w in widget_ids)
            or len(set(widget_ids)) != len(widget_ids)
        ):
            raise ValueError("Invalid widget scope")
        if type(ttl_seconds) is not int or not 1 <= ttl_seconds <= 300:
            raise ValueError("TTL must be 1–300 seconds")
        widgets = tuple(sorted(widget_ids))
        if self.authorize(principal, dashboard_id, widgets) is not True:
            raise PermissionError("Embed scope denied")
        now = int(time.time())
        header = {"alg": "RS256", "typ": "JWT", "kid": self.key_id}
        claims = {
            "iss": self.issuer,
            "aud": AUDIENCE,
            "sub": principal.actor_id,
            "tenant_id": principal.tenant_id,
            "dashboard_id": dashboard_id,
            "widget_ids": widgets,
            "iat": now,
            "nbf": now,
            "exp": now + ttl_seconds,
            "jti": secrets.token_urlsafe(24),
        }

        def encode(obj):
            return _b64(json.dumps(obj, separators=(",", ":"), sort_keys=True).encode())

        signing_input = f"{encode(header)}.{encode(claims)}"
        signature = self._key.sign(
            signing_input.encode("ascii"), padding.PKCS1v15(), hashes.SHA256()
        )
        return f"{signing_input}.{_b64(signature)}"
