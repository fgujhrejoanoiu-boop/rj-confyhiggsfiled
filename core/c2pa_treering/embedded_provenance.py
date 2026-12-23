"""Optional local Rust-backed C2PA signing with an explicitly trusted issuer."""

from dataclasses import dataclass
import hashlib
import io
import json
from typing import Callable

import c2pa
from cryptography import x509
from cryptography.hazmat.primitives import hashes
from PIL import Image

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex

MAX_JPEG = 8 * 1024 * 1024
ASSERTION = "org.atelier.r17.provenance"


@dataclass(frozen=True)
class EmbeddedProvenance:
    asset: bytes
    asset_sha256: str
    manifest_label: str
    binding_sha256: str


def _context(root_pem: str):
    if not root_pem:
        raise ValueError("Explicit trusted root required")
    return c2pa.Context.from_dict(
        {
            "trust": {"trust_anchors": root_pem},
            "core": {"allowed_network_hosts": []},
            "verify": {
                "verify_trust": True,
                "verify_after_reading": True,
                "verify_after_sign": True,
                "remote_manifest_fetch": False,
                "ocsp_fetch": False,
            },
        }
    )


def verify_embedded(
    asset: bytes, *, root_pem: str, binding_sha256: str, leaf_serial: int
) -> str:
    """Require SDK trust, signature and asset data hash, plus exact scoped assertion."""
    if type(asset) is not bytes or not 0 < len(asset) <= MAX_JPEG + 1024 * 1024:
        raise ValueError("Asset byte bound")
    with _context(root_pem) as ctx:
        with c2pa.Reader("image/jpeg", io.BytesIO(asset), context=ctx) as reader:
            result = json.loads(reader.json())
    label = result.get("active_manifest")
    status = result.get("validation_results", {}).get("activeManifest", {})
    success = {v["code"] for v in status.get("success", [])}
    if (
        not label
        or result.get("validation_state") != "Trusted"
        or status.get("failure")
        or not {
            "signingCredential.trusted",
            "claimSignature.validated",
            "assertion.dataHash.match",
        }
        <= success
    ):
        raise ValueError("C2PA trust or integrity validation failed")
    active = result["manifests"][label]
    assertions = [
        v["data"] for v in active.get("assertions", []) if v["label"] == ASSERTION
    ]
    if assertions != [{"binding_sha256": binding_sha256}] or active.get(
        "signature_info", {}
    ).get("cert_serial_number") != str(leaf_serial):
        raise ValueError("C2PA scoped binding or signer mismatch")
    return label


def sign_generated_jpeg(
    record: StoredRecord,
    *,
    actor: str,
    asset: bytes,
    leaf_chain_pem: str,
    root_pem: str,
    sign_es256: Callable[[bytes], bytes],
    authorize: Callable[[str, str, str, int, str, str, str], bool],
) -> EmbeddedProvenance:
    """Sign a newly generated JPEG only after trusted origin, key and rights approval.

    No private key from the HTTP caller, no remote TSA/OCSP, no legal/AI claim.
    """
    p = record.payload
    if (
        record.status != "draft"
        or p.get("evidence_scope") != "local_metadata_draft"
        or not actor
    ):
        raise PermissionError("Current provenance draft required")
    draft = {
        k: p[k]
        for k in (
            "asset_sha256",
            "claim_generator",
            "watermark_mode",
            "eu_ai_act_disclosure",
            "metadata",
        )
    }
    draft.update(
        feature_code="R17-F50", tenant_id=record.tenant_id, requested_c2pa_version="2.1"
    )
    digest = sha256_hex(canonical_json(draft))
    if (
        digest != p.get("draft_metadata_digest")
        or type(asset) is not bytes
        or not 0 < len(asset) <= MAX_JPEG
    ):
        raise ValueError("Invalid draft or asset size")
    if hashlib.sha256(asset).hexdigest() != p["asset_sha256"]:
        raise ValueError("Asset digest mismatch")
    leaf = x509.load_pem_x509_certificates(leaf_chain_pem.encode())[0]
    cert_pin = leaf.fingerprint(hashes.SHA256()).hex()
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        digest,
        p["asset_sha256"],
        cert_pin,
    )
    if authorize(*grant) is not True:
        raise PermissionError("Signer or asset origin denied")
    with Image.open(io.BytesIO(asset), formats=["JPEG"]) as image:
        if image.width * image.height > 1024 * 1024 or image.mode != "RGB":
            raise ValueError("Unsupported JPEG size or mode")
        image.load()
    binding = sha256_hex(
        canonical_json({"purpose": "r17-f50-c2pa-v1", "scope": list(grant)})
    )
    definition = {
        "claim_generator_info": [{"name": "Atelier R17", "version": "1"}],
        "format": "image/jpeg",
        "title": "Authorized generated asset",
        "assertions": [
            {
                "label": "c2pa.actions",
                "data": {
                    "actions": [
                        {
                            "action": "c2pa.created",
                            "digitalSourceType": "http://cv.iptc.org/newscodes/digitalsourcetype/digitalCreation",
                        }
                    ]
                },
            },
            {"label": ASSERTION, "data": {"binding_sha256": binding}},
        ],
    }
    with _context(root_pem) as ctx:
        try:
            with c2pa.Reader("image/jpeg", io.BytesIO(asset), context=ctx):
                raise ValueError("Existing provenance must not be replaced")
        except c2pa.C2paError as exc:
            if not str(exc).startswith("ManifestNotFound:"):
                raise
        if authorize(*grant) is not True:
            raise PermissionError("Signer approval revoked")
        with c2pa.Signer.from_callback(
            sign_es256, c2pa.C2paSigningAlg.ES256, leaf_chain_pem, None
        ) as signer:
            with c2pa.Builder(definition, ctx) as builder:
                out = io.BytesIO()
                builder.sign(signer, "image/jpeg", io.BytesIO(asset), out)
    signed = out.getvalue()
    label = verify_embedded(
        signed,
        root_pem=root_pem,
        binding_sha256=binding,
        leaf_serial=leaf.serial_number,
    )
    if authorize(*grant) is not True:
        raise PermissionError("Signed asset release denied")
    return EmbeddedProvenance(
        signed, hashlib.sha256(signed).hexdigest(), label, binding
    )
