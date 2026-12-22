"""Independent PyJWT parity, using only a disposable test RSA key."""

import json

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa

from core.analytics_bi.embed_rs256 import AUDIENCE, RS256EmbedIssuer
from core.auth.r17_auth_guard import AuthenticatedPrincipal


def main():
    issuer = RS256EmbedIssuer(
        private_key=rsa.generate_private_key(public_exponent=65537, key_size=2048),
        key_id="fixture",
        issuer="fixture-issuer",
        authorize=lambda p, d, w: (
            p.tenant_id == "tenant" and d == "dash" and w == ("widget",)
        ),
    )
    token = issuer.issue(
        AuthenticatedPrincipal(
            "tenant", "actor", frozenset({"operator"}), "api_key", "fixture", "fixture"
        ),
        dashboard_id="dash",
        widget_ids=("widget",),
        ttl_seconds=60,
    )
    key = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(issuer.jwks()["keys"][0]))
    claims = jwt.decode(
        token, key, algorithms=["RS256"], issuer="fixture-issuer", audience=AUDIENCE
    )
    assert claims["sub"] == "actor" and claims["widget_ids"] == ["widget"]
    for audience, expected_issuer in (("wrong", "fixture-issuer"), (AUDIENCE, "wrong")):
        try:
            jwt.decode(
                token,
                key,
                algorithms=["RS256"],
                issuer=expected_issuer,
                audience=audience,
            )
        except jwt.InvalidTokenError:
            continue
        raise AssertionError("Wrong issuer/audience accepted")


if __name__ == "__main__":
    main()
