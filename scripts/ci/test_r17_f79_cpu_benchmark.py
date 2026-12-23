from dataclasses import replace
from hashlib import sha256

import numpy as np
from onnx import helper, TensorProto
import pytest

from core.open_weight_model_research.cpu_benchmark import BenchmarkPermit, benchmark


def fixture(op="MatMul"):
    x = helper.make_tensor_value_info("x", TensorProto.FLOAT, [2, 2])
    y = helper.make_tensor_value_info("y", TensorProto.FLOAT, [2, 2])
    w = helper.make_tensor("w", TensorProto.FLOAT, [2, 2], [2, 0, 0, 3])
    node = helper.make_node(op, ["x", "w"], ["y"])
    graph = helper.make_graph([node], "synthetic", [x], [y], [w])
    model = helper.make_model(
        graph, opset_imports=[helper.make_opsetid("", 18)], ir_version=10
    )
    blob = model.SerializeToString()
    license_bytes = (
        b"synthetic fixture approval evidence; not third-party model license"
    )
    p = BenchmarkPermit(
        "a",
        "synthetic-matrix",
        "v1",
        sha256(blob).hexdigest(),
        sha256(license_bytes).hexdigest(),
        "p1",
    )
    return p, blob, license_bytes


def test_real_onnx_runtime():
    p, blob, license_bytes = fixture()
    data = np.array([[1, 2], [3, 4]], np.float32)
    result = benchmark(
        p, blob, license_bytes, data, runs=12, authorize=lambda x: x == p
    )
    assert result["provider"] == "CPUExecutionProvider"
    assert (
        result["output_sha256"]
        == sha256(np.array([[2, 6], [6, 12]], np.float32).tobytes()).hexdigest()
    )
    assert result["runs"] == len(result["samples_ns"]) == 12
    assert 0 < result["p50_ns"] <= result["p95_ns"]
    assert result["load_ns"] > 0


def test_wrong_pins_and_revoked_approval():
    p, blob, license_bytes = fixture()
    data = np.ones((2, 2), np.float32)
    for permit, lic in (
        (replace(p, model_sha256="0" * 64), license_bytes),
        (p, b"changed"),
    ):
        with pytest.raises(PermissionError):
            benchmark(permit, blob, lic, data, runs=3, authorize=lambda _: True)
    replies = iter([True, False])
    with pytest.raises(PermissionError):
        benchmark(
            p, blob, license_bytes, data, runs=3, authorize=lambda _: next(replies)
        )


def test_unapproved_op_and_input():
    p, blob, license_bytes = fixture("Sub")
    with pytest.raises(ValueError, match="operator"):
        benchmark(
            p,
            blob,
            license_bytes,
            np.ones((2, 2), np.float32),
            runs=3,
            authorize=lambda _: True,
        )
    p, blob, license_bytes = fixture()
    with pytest.raises(ValueError, match="shape"):
        benchmark(
            p,
            blob,
            license_bytes,
            np.ones((2, 3), np.float32),
            runs=3,
            authorize=lambda _: True,
        )
