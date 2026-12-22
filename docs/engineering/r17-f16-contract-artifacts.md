# R17-F16 submitted contract artifacts

The existing REST creation accepts named request/response types. Optional
`message_fields` maps those names to lists of scalar fields with explicit stable
protobuf numbers. Supported types: string, bool, int32, double, bytes. Fields are
optional in proto3; no live HTTP route introspection or generated package release
is implied. Missing definitions are explicitly listed as placeholder messages.

The manifest contains standalone OpenAPI 3.1 JSON and a proto3 source string.
Path parameters are declared; GET/DELETE use query parameters for submitted scalar
fields. The existing metadata is retained for compatibility. A local tenant-bound
HMAC and digest cover both artifacts. Legacy signatures are not v2 verification
evidence. The registry callback receives only tenant and digest after durable
reservation, and an echo does not prove publication. A freeze-state change
requires a new catalog record; database-wide immutability and package signing
remain future work.

Independent local verification (disposable synthetic server, not production):
```sh
PYTHONPATH=. python scripts/ci/verify_r17_f16_artifacts.py
```
Install grpcio-tools and openapi-spec-validator in the test environment. This
checks generated OpenAPI against an independent validator, compiles proto source
into Python bindings with protoc, and exercises a synthetic loopback gRPC
implementation. It does not verify generated HTTP clients, live routes, package
publishing, compatibility against previous released schemas, or gateway latency.
