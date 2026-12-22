"""Native Wasmtime tests; explicit optional runtime."""

import hashlib

import pytest
import wasmtime

from core.plugins_runtime.pure_wasm import PureWasmWorker
from core.plugins_runtime.sandboxed_plugin_marketplace_hook_runtime_service import (
    PluginHookRuntimeService,
)
from core.r17_platform.db import R17Batch1Database


def test_pure_wasm_policy_fuel_and_memory(tmp_path):
    service = PluginHookRuntimeService(
        R17Batch1Database.from_sqlite_path(tmp_path / "wasm.db"),
        signing_secret=b"fixture" * 8,
    )
    record, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="hook",
        raw_payload={
            "plugin_id": "fixture",
            "plugin_version": "1.0",
            "capabilities": ["pure_compute"],
            "hook_events": ["asset.created"],
        },
    )
    plugin = record["id"]

    def binary(wat):
        return bytes(wasmtime.wat2wasm(wat))

    good = binary(
        '(module (func (export "run") (param i32) (result i32) local.get 0 i32.const 2 i32.mul))'
    )
    allowed = {hashlib.sha256(good).hexdigest()}
    enabled = True

    def policy(t, a, p, v, e, m, d, value):
        return (
            enabled
            and (t, a, p, v, e, m, value)
            == (
                "a",
                "alice",
                plugin,
                1,
                "asset.created",
                record["payload"]["capability_manifest_hash"],
                21,
            )
            and d in allowed
        )

    worker = PureWasmWorker(service.repo, authorize=policy)
    args = dict(
        tenant="a",
        actor="alice",
        plugin=plugin,
        version=1,
        event="asset.created",
        wasm=good,
        value=21,
    )
    result = worker.invoke(**args)
    assert result["result"] == 42 and 0 < result["fuel_consumed"] <= 100000
    print("WASM fixture cold ms:", result["elapsed_ms"])  # noqa: T201
    for patch in [
        {"tenant": "b"},
        {"actor": "other"},
        {"version": 2},
        {"event": "other"},
        {"value": 22},
    ]:
        with pytest.raises(PermissionError):
            worker.invoke(**(args | patch))
    samples = [
        (
            '(module (import "wasi_snapshot_preview1" "fd_write" (func)) (func (export "run") (param i32) (result i32) local.get 0))',
            ValueError,
        ),
        (
            '(module (func (export "run") (param i32) (result i32) (loop br 0) i32.const 0))',
            wasmtime.Trap,
        ),
        (
            '(module (memory 5) (func (export "run") (param i32) (result i32) local.get 0))',
            wasmtime.WasmtimeError,
        ),
        (
            '(module (func (export "run") (param i64) (result i64) local.get 0))',
            ValueError,
        ),
    ]
    for wat, error in samples:
        wasm = binary(wat)
        with pytest.raises(PermissionError):
            worker.invoke(**(args | {"wasm": wasm}))
        allowed.add(hashlib.sha256(wasm).hexdigest())
        with pytest.raises(error):
            worker.invoke(**(args | {"wasm": wasm}))
    enabled = False
    with pytest.raises(PermissionError):
        worker.invoke(**args)
    enabled = True
    service.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=plugin,
        raw_payload={"expected_version": 1, "status": "disabled"},
    )
    with pytest.raises(PermissionError):
        worker.invoke(**args)
