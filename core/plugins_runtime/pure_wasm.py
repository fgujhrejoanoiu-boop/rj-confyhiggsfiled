"""Opt-in, no-import numeric WebAssembly hook worker."""

from __future__ import annotations

import hashlib
import time
from collections.abc import Callable
from typing import Any

from core.r17_platform.db import R17FeatureRepository


class PureWasmWorker:
    """A narrow capability: one i32 input and output, no host calls or WASI."""

    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        authorize: Callable[[str, str, str, int, str, str, str, int], bool],
    ):
        self.repo = repo
        self.authorize = authorize

    def invoke(
        self,
        *,
        tenant: str,
        actor: str,
        plugin: str,
        version: int,
        event: str,
        wasm: bytes,
        value: int,
    ) -> dict[str, Any]:
        if (
            not isinstance(wasm, bytes)
            or not 8 <= len(wasm) <= 64 * 1024
            or not wasm.startswith(b"\x00asm\x01\x00\x00\x00")
            or type(value) is not int
            or not -(2**31) <= value < 2**31
        ):
            raise ValueError("bounded binary WASM and i32 required")
        digest = hashlib.sha256(wasm).hexdigest()

        def current():
            row = self.repo.get_by_id(tenant_id=tenant, resource_id=plugin)
            if (
                row is None
                or row.status != "quarantined"
                or row.version != version
                or row.payload.get("capabilities") != ["pure_compute"]
                or event not in row.payload.get("hook_events", [])
                or not self.authorize(
                    tenant,
                    actor,
                    plugin,
                    version,
                    event,
                    row.payload["capability_manifest_hash"],
                    digest,
                    value,
                )
            ):
                raise PermissionError("pure hook policy denied")
            return row

        row = current()
        # Optional runtime dependency; no imports are provided, even WASI.
        import wasmtime

        started = time.perf_counter()
        config = wasmtime.Config()
        config.consume_fuel = True
        config.wasm_threads = False
        config.wasm_memory64 = False
        config.wasm_multi_memory = False
        config.max_wasm_stack = 128 * 1024
        config.parallel_compilation = False
        engine = wasmtime.Engine(config)
        module = wasmtime.Module(engine, wasm)
        if module.imports:
            raise ValueError("host imports forbidden")
        exported = [x for x in module.exports if x.name == "run"]
        if (
            len(module.exports) != 1
            or len(exported) != 1
            or not isinstance(exported[0].type, wasmtime.FuncType)
            or exported[0].type.params != [wasmtime.ValType.i32()]
            or exported[0].type.results != [wasmtime.ValType.i32()]
        ):
            raise ValueError("only run(i32) -> i32 export allowed")
        store = wasmtime.Store(engine)
        store.set_limits(
            memory_size=256 * 1024, table_elements=0, instances=1, tables=0, memories=1
        )
        store.set_fuel(100_000)
        instance = wasmtime.Instance(store, module, [])
        result = instance.exports(store)["run"](store, value)
        elapsed = (time.perf_counter() - started) * 1000
        remaining = store.get_fuel()
        if current().audit_checksum != row.audit_checksum:
            raise PermissionError("plugin manifest changed")
        return {
            "plugin": plugin,
            "version": version,
            "event": event,
            "module_sha256": digest,
            "result": result,
            "fuel_consumed": 100_000 - remaining,
            "elapsed_ms": round(elapsed, 3),
            "mode": "pure_compute",
        }
