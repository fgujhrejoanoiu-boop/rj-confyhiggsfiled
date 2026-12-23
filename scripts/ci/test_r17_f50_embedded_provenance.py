from datetime import datetime, timedelta, timezone
from dataclasses import replace
import hashlib
import io
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID, ExtendedKeyUsageOID
from PIL import Image
import pytest
import c2pa

from core.c2pa_treering.embedded_provenance import sign_generated_jpeg, verify_embedded
from core.c2pa_treering.cryptographic_c2pa_treering_mark_adapter import (
    C2paTreeringAdapter,
)
from core.c2pa_treering.cryptographic_c2pa_treering_mark_schema import (
    C2paTreeringCreateRequest,
)
from core.r17_platform.db import StoredRecord


def certificates():
    now = datetime.now(timezone.utc)
    rootkey = ec.generate_private_key(ec.SECP256R1())
    leafkey = ec.generate_private_key(ec.SECP256R1())
    rootname = x509.Name(
        [x509.NameAttribute(NameOID.COMMON_NAME, "Disposable test root")]
    )
    leafname = x509.Name(
        [x509.NameAttribute(NameOID.COMMON_NAME, "Disposable test signer")]
    )

    def builder(name, issuer, key):
        return (
            x509.CertificateBuilder()
            .subject_name(name)
            .issuer_name(issuer)
            .public_key(key.public_key())
            .serial_number(x509.random_serial_number())
            .not_valid_before(now - timedelta(days=1))
            .not_valid_after(now + timedelta(days=1))
            .add_extension(
                x509.SubjectKeyIdentifier.from_public_key(key.public_key()), False
            )
        )

    root = (
        builder(rootname, rootname, rootkey)
        .add_extension(x509.BasicConstraints(ca=True, path_length=0), True)
        .add_extension(
            x509.KeyUsage(False, False, False, False, False, True, True, None, None),
            True,
        )
        .add_extension(
            x509.AuthorityKeyIdentifier.from_issuer_public_key(rootkey.public_key()),
            False,
        )
        .sign(rootkey, hashes.SHA256())
    )
    leaf = (
        builder(leafname, rootname, leafkey)
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), True)
        .add_extension(
            x509.KeyUsage(True, False, False, False, False, False, False, None, None),
            True,
        )
        .add_extension(
            x509.ExtendedKeyUsage([ExtendedKeyUsageOID.EMAIL_PROTECTION]), False
        )
        .add_extension(
            x509.AuthorityKeyIdentifier.from_issuer_public_key(rootkey.public_key()),
            False,
        )
        .sign(rootkey, hashes.SHA256())
    )
    rp = root.public_bytes(serialization.Encoding.PEM).decode()
    lp = leaf.public_bytes(serialization.Encoding.PEM).decode()
    return rp, lp + rp, leaf, leafkey


def test_real_c2pa_asset_signature_trust_and_tamper():
    root, chain, leaf, key = certificates()
    output = io.BytesIO()
    Image.new("RGB", (32, 32), (20, 30, 40)).save(output, format="JPEG")
    asset = output.getvalue()
    sha = hashlib.sha256(asset).hexdigest()
    adapter = C2paTreeringAdapter(signing_secret=b"fixture")
    p, _, _ = adapter.evaluate(
        tenant_id="a", req=C2paTreeringCreateRequest(asset_sha256=sha)
    )
    rec = StoredRecord(
        id="draft",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="draft",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    cert_pin = leaf.fingerprint(hashes.SHA256()).hex()

    def policy(*grant):
        return grant == (
            "a",
            "alice",
            "draft",
            1,
            p["draft_metadata_digest"],
            sha,
            cert_pin,
        )

    kw = dict(
        actor="alice",
        asset=asset,
        leaf_chain_pem=chain,
        root_pem=root,
        sign_es256=lambda msg: key.sign(msg, ec.ECDSA(hashes.SHA256())),
        authorize=policy,
    )
    evidence = sign_generated_jpeg(rec, **kw)
    assert evidence.asset_sha256 == hashlib.sha256(evidence.asset).hexdigest()
    args = dict(
        root_pem=root,
        binding_sha256=evidence.binding_sha256,
        leaf_serial=leaf.serial_number,
    )
    assert verify_embedded(evidence.asset, **args) == evidence.manifest_label
    untrusted, *_ = certificates()
    with pytest.raises(ValueError, match="trust"):
        verify_embedded(evidence.asset, **{**args, "root_pem": untrusted})
    with pytest.raises(ValueError, match="binding"):
        verify_embedded(evidence.asset, **{**args, "binding_sha256": "0" * 64})
    tampered = bytearray(evidence.asset)
    tampered[-12] ^= 1
    with pytest.raises((ValueError, c2pa.C2paError)):
        verify_embedded(bytes(tampered), **args)
    with pytest.raises(PermissionError):
        sign_generated_jpeg(rec, **{**kw, "actor": "bob"})
    with pytest.raises(ValueError, match="digest"):
        sign_generated_jpeg(rec, **{**kw, "asset": asset + b"x"})
    with pytest.raises(PermissionError):
        sign_generated_jpeg(replace(rec, status="archived"), **kw)
    decisions = iter([True, True, False])
    with pytest.raises(PermissionError, match="release"):
        sign_generated_jpeg(rec, **{**kw, "authorize": lambda *_: next(decisions)})
    next_payload, _, _ = adapter.evaluate(
        tenant_id="a", req=C2paTreeringCreateRequest(asset_sha256=evidence.asset_sha256)
    )
    with pytest.raises(ValueError, match="Existing provenance"):
        sign_generated_jpeg(
            replace(rec, payload=next_payload),
            **{**kw, "asset": evidence.asset, "authorize": lambda *_: True},
        )
    assert rec.status == "draft"
