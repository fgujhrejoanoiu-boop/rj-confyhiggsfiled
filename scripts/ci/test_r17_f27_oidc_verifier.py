"""Optional PyJWT/native RSA OIDC verifier integration; synthetic IdP only."""

import time
from concurrent.futures import ThreadPoolExecutor
import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa

from api_server.routes.r17_f27_routes import build_f27_runtime
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV

ISSUER = "https://idp.example.test"
SECRET = "disposable-test-fixture-signing-secret-long-enough-123456789"


def setup(tmp_path):
    path = tmp_path / "oidc.db"
    service = build_f27_runtime(
        db_path=path, env={R17_AUTH_SIGNING_SECRET_ENV: SECRET}
    ).service
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    config = dict(
        tenant_id="a", issuer=ISSUER, client_id="client", keys={"k1": key.public_key()}
    )
    return path, key, config, service.open_oidc_verifier(**config)


def token(key, expected_nonce, **changes):
    now = int(time.time())
    return jwt.encode(
        {
            "iss": ISSUER,
            "aud": "client",
            "sub": "subject",
            "iat": now,
            "exp": now + 120,
            "nonce": expected_nonce,
            **changes,
        },
        key,
        algorithm="RS256",
        headers={"kid": "k1"},
    )


def test_real_token_replay_restart_and_denial(tmp_path):
    path, key, config, verifier = setup(tmp_path)
    nonce = verifier.issue_nonce()
    for changes in (
        {"iss": "https://wrong.example.test"},
        {"aud": "wrong"},
        {"aud": ["client", "other"]},
        {"exp": int(time.time()) - 1},
        {"nonce": "wrong"},
        {"iat": int(time.time()) + 100},
    ):
        with pytest.raises(ValueError):
            verifier.verify(token(key, nonce, **changes), expected_nonce=nonce)
    wrong = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    with pytest.raises(ValueError):
        verifier.verify(token(wrong, nonce), expected_nonce=nonce)
    good = token(key, nonce, roles=["owner"], tenant_id="b")
    other = build_f27_runtime(
        db_path=path, env={R17_AUTH_SIGNING_SECRET_ENV: SECRET}
    ).service.open_oidc_verifier(**{**config, "tenant_id": "b"})
    with pytest.raises(ValueError):
        other.verify(good, expected_nonce=nonce)
    result = verifier.verify(good, expected_nonce=nonce)
    assert (
        result["tenant_id"] == "a"
        and result["subject"] == "subject"
        and result["permissions_applied"] is False
        and "roles" not in result
    )
    reopened = build_f27_runtime(
        db_path=path, env={R17_AUTH_SIGNING_SECRET_ENV: SECRET}
    ).service.open_oidc_verifier(**config)
    with pytest.raises(ValueError, match="replayed"):
        reopened.verify(good, expected_nonce=nonce)


def test_concurrent_nonce_consumption(tmp_path):
    _, key, _, verifier = setup(tmp_path)
    nonce = verifier.issue_nonce()
    raw = token(key, nonce, aud=["client", "other"], azp="client")

    def check(_):
        try:
            verifier.verify(raw, expected_nonce=nonce)
            return "verified"
        except ValueError:
            return "denied"

    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(check, [1, 2])) == ["denied", "verified"]


def test_expired_nonce_and_untrusted_header(tmp_path):
    from sqlalchemy import update
    from core.enterprise_sso.oidc_verifier import nonces

    _, key, _, verifier = setup(tmp_path)
    nonce = verifier.issue_nonce()
    now = int(time.time())
    claims = {
        "iss": ISSUER,
        "aud": "client",
        "sub": "subject",
        "iat": now,
        "exp": now + 60,
        "nonce": nonce,
    }
    for headers in (
        {"kid": "unknown"},
        {"kid": "k1", "jku": "https://not-allowed.example.test/keys"},
    ):
        raw = jwt.encode(claims, key, algorithm="RS256", headers=headers)
        with pytest.raises(ValueError):
            verifier.verify(raw, expected_nonce=nonce)
    with verifier.engine.begin() as conn:
        conn.execute(update(nonces).values(expires=0))
    with pytest.raises(ValueError, match="Expired"):
        verifier.verify(token(key, nonce), expected_nonce=nonce)
