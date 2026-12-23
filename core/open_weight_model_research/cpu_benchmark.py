"""Bounded approved ONNX CPU microbenchmark; not a diffusion/GPU benchmark."""

from __future__ import annotations

from dataclasses import dataclass
from hashlib import sha256
import math
import platform
import re
from time import perf_counter_ns
from typing import Callable

import numpy as np
import onnx
import onnxruntime as ort

OPS = {"MatMul", "Add", "Relu", "Identity"}
MAX_ELEMENTS = 1_048_576


@dataclass(frozen=True)
class BenchmarkPermit:
    tenant: str
    model_id: str
    revision: str
    model_sha256: str
    license_evidence_sha256: str
    policy_revision: str


def _shape(value):
    tensor = value.type.tensor_type
    if tensor.elem_type != onnx.TensorProto.FLOAT or not tensor.HasField("shape"):
        raise ValueError("only static float32 tensors allowed")
    dims = [d.dim_value for d in tensor.shape.dim]
    if (
        not 1 <= len(dims) <= 2
        or any(not 1 <= d <= 1024 for d in dims)
        or math.prod(dims) > MAX_ELEMENTS
    ):
        raise ValueError("tensor shape exceeds bound")
    return tuple(dims)


def benchmark(
    permit: BenchmarkPermit,
    model_bytes: bytes,
    license_evidence: bytes,
    inputs: np.ndarray,
    *,
    runs: int,
    authorize: Callable[[BenchmarkPermit], bool],
) -> dict[str, object]:
    """Measure exact approved graph on CPU; license evidence is bound, not legally certified."""
    if (
        not all(
            0 < len(x) <= 128
            for x in (
                permit.tenant,
                permit.model_id,
                permit.revision,
                permit.policy_revision,
            )
        )
        or not re.fullmatch(r"[0-9a-f]{64}", permit.model_sha256)
        or not re.fullmatch(r"[0-9a-f]{64}", permit.license_evidence_sha256)
        or not 1 <= len(model_bytes) <= 8 * 1024 * 1024
        or not 1 <= len(license_evidence) <= 1024 * 1024
        or sha256(model_bytes).hexdigest() != permit.model_sha256
        or sha256(license_evidence).hexdigest() != permit.license_evidence_sha256
        or not authorize(permit)
    ):
        raise PermissionError("benchmark permit or evidence invalid")
    if type(runs) is not int or not 3 <= runs <= 100:
        raise ValueError("invalid sample count")
    model = onnx.load_model_from_string(model_bytes)
    g = model.graph
    if model.functions or model.training_info:
        raise ValueError("unsupported model features")
    if (
        not 1 <= len(g.node) <= 16
        or len(g.input) != 1
        or len(g.output) != 1
        or g.sparse_initializer
        or len(g.initializer) > 16
        or len(model.opset_import) != 1
        or model.opset_import[0].domain != ""
        or not 13 <= model.opset_import[0].version <= 18
    ):
        raise ValueError("unsupported graph structure")
    for node in g.node:
        if node.domain != "" or node.op_type not in OPS or node.attribute:
            raise ValueError("unapproved operator")
    for tensor in g.initializer:
        if (
            tensor.data_location == onnx.TensorProto.EXTERNAL
            or tensor.external_data
            or tensor.data_type != onnx.TensorProto.FLOAT
            or len(tensor.dims) > 2
            or any(not 1 <= d <= 1024 for d in tensor.dims)
            or math.prod(tensor.dims) > MAX_ELEMENTS
        ):
            raise ValueError("initializer exceeds policy")
    onnx.checker.check_model(model)
    inferred = onnx.shape_inference.infer_shapes(model, strict_mode=True)
    shapes = {
        v.name: _shape(v)
        for v in [
            *inferred.graph.input,
            *inferred.graph.output,
            *inferred.graph.value_info,
        ]
    }
    if any(name not in shapes for node in g.node for name in node.output):
        raise ValueError("unbounded intermediate shape")
    if (
        inputs.dtype != np.float32
        or inputs.shape != shapes[g.input[0].name]
        or not np.isfinite(inputs).all()
    ):
        raise ValueError("input shape or type mismatch")
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    opts.inter_op_num_threads = 1
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_DISABLE_ALL
    started = perf_counter_ns()
    session = ort.InferenceSession(
        model_bytes, opts, providers=["CPUExecutionProvider"]
    )
    load_ns = perf_counter_ns() - started
    if session.get_providers() != ["CPUExecutionProvider"]:
        raise RuntimeError("unexpected runtime provider")
    input_bytes = inputs.copy(order="C")
    feed = {g.input[0].name: input_bytes}
    reference = session.run(None, feed)[0]
    if not np.isfinite(reference).all():
        raise ValueError("nonfinite output")
    samples = []
    for _ in range(runs):
        start = perf_counter_ns()
        out = session.run(None, feed)[0]
        samples.append(perf_counter_ns() - start)
        if not np.array_equal(reference, out):
            raise RuntimeError("output changed across measured runs")
    if not authorize(permit):
        raise PermissionError("benchmark permit revoked")
    ordered = sorted(samples)
    return {
        "scope": "local-cpu-onnx-microbenchmark",
        "provider": "CPUExecutionProvider",
        "onnxruntime": ort.__version__,
        "machine": platform.machine(),
        "model_sha256": permit.model_sha256,
        "license_evidence_sha256": permit.license_evidence_sha256,
        "input_sha256": sha256(input_bytes.tobytes()).hexdigest(),
        "output_sha256": sha256(reference.tobytes()).hexdigest(),
        "load_ns": load_ns,
        "runs": runs,
        "p50_ns": ordered[math.ceil(runs * 0.5) - 1],
        "p95_ns": ordered[math.ceil(runs * 0.95) - 1],
        "samples_ns": samples,
    }
