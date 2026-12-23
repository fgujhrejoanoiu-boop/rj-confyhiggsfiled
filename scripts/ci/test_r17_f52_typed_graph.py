from copy import deepcopy
from dataclasses import replace
import pytest

from core.nl_dag_builder.typed_graph import compile_typed_graph
from core.nl_dag_builder.r38_natural_language_to_dag_builder_adapter import (
    NlDagBuilderAdapter,
)
from core.nl_dag_builder.r38_natural_language_to_dag_builder_schema import (
    NlDagBuilderCreateRequest,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


def test_typed_graph_autowire_and_scope():
    adapter = NlDagBuilderAdapter(signing_secret=b"fixture")
    req = NlDagBuilderCreateRequest(
        prompt="synthetic",
        nodes=[
            {"id": "1", "type": "EmptyLatentImage"},
            {"id": "2", "type": "VAEDecode"},
            {"id": "3", "type": "SaveImage"},
            {"id": "4", "type": "CheckpointLoaderSimple"},
        ],
        edges=[("1", "2"), ("4", "2"), ("2", "3")],
    )
    p, _, _ = adapter.evaluate(tenant_id="a", req=req)
    rec = StoredRecord(
        id="preview",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="structure_preview",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    # Curated fixture subset, not a live Comfy registry or native VAE runtime.
    registry = {
        "EmptyLatentImage": {
            "inputs": {
                "width": {"kind": "int", "min": 64, "max": 1024},
                "height": {"kind": "int", "min": 64, "max": 1024},
                "batch_size": {"kind": "int", "min": 1, "max": 4},
            },
            "outputs": ["LATENT"],
        },
        "VAEDecode": {
            "inputs": {
                "samples": {"kind": "link", "type": "LATENT"},
                "vae": {"kind": "link", "type": "VAE"},
            },
            "outputs": ["IMAGE"],
        },
        "CheckpointLoaderSimple": {
            "inputs": {
                "ckpt_name": {"kind": "enum", "choices": ["fixture.safetensors"]}
            },
            "outputs": ["MODEL", "CLIP", "VAE"],
        },
        "SaveImage": {
            "inputs": {
                "images": {"kind": "link", "type": "IMAGE"},
                "filename_prefix": {"kind": "enum", "choices": ["fixture"]},
            },
            "outputs": [],
            "terminal": True,
        },
    }
    inputs = {
        "1": {"width": 512, "height": 512, "batch_size": 1},
        "2": {},
        "4": {"ckpt_name": "fixture.safetensors"},
        "3": {"filename_prefix": "fixture"},
    }
    regpin = sha256_hex(canonical_json(registry))
    material = sha256_hex(canonical_json({"inputs": inputs, "auto_wire": True}))

    def policy(*grant):
        return grant == (
            "a",
            "alice",
            "preview",
            1,
            p["structure_digest"],
            regpin,
            material,
        )

    kw = dict(
        actor="alice",
        registry=registry,
        inputs=inputs,
        auto_wire=True,
        authorize=policy,
    )
    result = compile_typed_graph(rec, **kw)
    assert result.prompt["2"]["inputs"]["samples"] == ["1", 0]
    assert result.prompt["2"]["inputs"]["vae"] == ["4", 2]
    assert result.prompt["3"]["inputs"]["images"] == ["2", 0]
    assert result.graph_sha256 == sha256_hex(canonical_json(result.prompt))
    assert "synthetic" not in canonical_json(result.prompt)
    assert rec.status == "structure_preview"
    for changed in ({"actor": "bob"}, {"auto_wire": False}):
        with pytest.raises(PermissionError):
            compile_typed_graph(rec, **{**kw, **changed})
    for node, field, value in (
        ("1", "width", True),
        ("1", "width", 2048),
        ("2", "vae", ["4", 0]),
        ("4", "ckpt_name", "unreviewed"),
        ("3", "images", ["1", 0]),
        ("3", "filename_prefix", "../../bad"),
    ):
        bad = deepcopy(inputs)
        bad[node][field] = value
        with pytest.raises(ValueError):
            compile_typed_graph(
                rec, **{**kw, "inputs": bad, "authorize": lambda *_: True}
            )
    ambiguous = deepcopy(registry)
    ambiguous["EmptyLatentImage"]["outputs"] = ["LATENT", "LATENT"]
    with pytest.raises(ValueError, match="ambiguous"):
        compile_typed_graph(
            rec, **{**kw, "registry": ambiguous, "authorize": lambda *_: True}
        )
    choices = deepcopy(inputs)
    choices["2"]["samples"] = ["1", 1]
    assert compile_typed_graph(
        rec,
        **{
            **kw,
            "registry": ambiguous,
            "inputs": choices,
            "authorize": lambda *_: True,
        },
    ).prompt["2"]["inputs"]["samples"] == ["1", 1]
    with pytest.raises(PermissionError):
        compile_typed_graph(replace(rec, status="archived"), **kw)
    decisions = iter([True, False])
    with pytest.raises(PermissionError, match="revoked"):
        compile_typed_graph(rec, **{**kw, "authorize": lambda *_: next(decisions)})
