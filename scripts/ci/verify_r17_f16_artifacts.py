"""Independent compilation and synthetic gRPC round trip; no external service.

Run with grpcio-tools and openapi-spec-validator installed, from repo root:
PYTHONPATH=. python scripts/ci/verify_r17_f16_artifacts.py
"""

from concurrent import futures
import importlib
from pathlib import Path
import sys
import logging
from tempfile import TemporaryDirectory

import grpc
from grpc_tools import protoc
from openapi_spec_validator import validate

from core.sdk_v1 import SDKv1CreateRequest, compile_typed_sdk_manifest


def main():
    req = SDKv1CreateRequest.model_validate(
        {
            "target_languages": ["python"],
            "endpoints": [
                {
                    "path": "/items/{item}",
                    "method": "GET",
                    "request_schema": "Lookup",
                    "response_schema": "Reply",
                },
                {
                    "path": "/items",
                    "method": "POST",
                    "request_schema": "Lookup",
                    "response_schema": "Reply",
                },
            ],
            "message_fields": {
                "Lookup": [
                    {"name": "item", "type": "string", "number": 1},
                    {"name": "limit", "type": "int32", "number": 2},
                ],
                "Reply": [{"name": "found", "type": "bool", "number": 1}],
            },
        }
    )
    manifest = compile_typed_sdk_manifest(req)
    validate(manifest["openapi_document"])
    with TemporaryDirectory() as temp:
        path = Path(temp)
        source = path / "r17_fixture.proto"
        source.write_text(manifest["proto_source"])
        assert (
            protoc.main(
                [
                    "protoc",
                    f"-I{temp}",
                    f"--python_out={temp}",
                    f"--grpc_python_out={temp}",
                    str(source),
                ]
            )
            == 0
        )
        sys.path.insert(0, temp)
        try:
            pb = importlib.import_module("r17_fixture_pb2")
            rpc = importlib.import_module("r17_fixture_pb2_grpc")

            class Fixture(rpc.AtelierR17V1Servicer):
                def InvokeLookup(self, request, context):
                    return pb.Reply(
                        found=request.item == "fixture" and request.HasField("limit")
                    )

                def InvokeLookup_2(self, request, context):
                    return self.InvokeLookup(request, context)

            with futures.ThreadPoolExecutor(max_workers=2) as pool:
                server = grpc.server(pool)
                rpc.add_AtelierR17V1Servicer_to_server(Fixture(), server)
                port = server.add_insecure_port("127.0.0.1:0")
                assert port
                server.start()
                try:
                    with grpc.insecure_channel(f"127.0.0.1:{port}") as channel:
                        stub = rpc.AtelierR17V1Stub(channel)
                        assert stub.InvokeLookup(
                            pb.Lookup(item="fixture", limit=0), timeout=3
                        ).found
                        assert not stub.InvokeLookup_2(
                            pb.Lookup(item="fixture"), timeout=3
                        ).found
                finally:
                    server.stop(0).wait(5)
        finally:
            sys.path.remove(temp)
    logging.info(
        "OpenAPI 3.1 validated; protoc compiled Python and gRPC stubs; two synthetic loopback calls passed."
    )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
