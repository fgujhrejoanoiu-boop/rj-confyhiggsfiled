from dataclasses import replace
import time

from aiohttp.test_utils import TestClient, TestServer
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
import jwt
import pytest

from core.workflow_api_publisher.scoped_worker import build_worker
from core.workflow_api_publisher.workflow_to_serverless_api_adapter import (
    WorkflowApiPublisherAdapter,
)
from core.workflow_api_publisher.workflow_to_serverless_api_schema import (
    WorkflowApiEndpointCreateRequest,
)
from core.r17_platform.db import StoredRecord


@pytest.mark.asyncio
async def test_exact_route_real_signed_token_and_read_only_execution():
    adapter = WorkflowApiPublisherAdapter(signing_secret=b"fixture-only")
    req = WorkflowApiEndpointCreateRequest(
        workflow_slug="double",
        nodes=["calc"],
        input_specs=[
            {"name": "x", "node_id": "calc", "field": "value", "type": "integer"}
        ],
        required_scope="workflow:invoke:double",
    )
    payload, _, _ = adapter.evaluate(tenant_id="a", req=req)
    record = StoredRecord(
        id="contract",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="planned",
        version=1,
        payload=payload,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    private = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    public = private.public_key().public_bytes(
        Encoding.PEM, PublicFormat.SubjectPublicKeyInfo
    )
    calls = []
    active = True

    def policy(tenant, actor, resource, version, digest):
        return active and (tenant, actor, resource, version, digest) == (
            "a",
            "alice",
            "contract",
            1,
            payload["manifest_sha256"],
        )

    async def execute(bound):
        calls.append(bound)
        return {"result": 2 * bound["calc"]["value"]}

    opts = dict(
        adapter=adapter,
        issuer="fixture-issuer",
        audience="worker-a",
        public_key=public,
        authorize=policy,
        execute_read_only=execute,
    )
    with pytest.raises(ValueError):
        build_worker(record=replace(record, status="cancelled"), **opts)
    now = int(time.time())
    claims = dict(
        iss="fixture-issuer",
        aud="worker-a",
        sub="alice",
        iat=now,
        nbf=now,
        exp=now + 60,
        tenant_id="a",
        resource_id="contract",
        version=1,
        manifest_sha256=payload["manifest_sha256"],
        scope="workflow:invoke:double",
    )

    def headers(**change):
        return {
            "Authorization": "Bearer "
            + jwt.encode({**claims, **change}, private, algorithm="RS256")
        }

    async with TestClient(TestServer(build_worker(record=record, **opts))) as client:
        path = payload["endpoint_path"]
        assert (await client.post(path, json={"x": 21})).status == 401
        for change in ({"aud": "other"}, {"exp": now - 1}, {"iss": "wrong"}):
            assert (
                await client.post(path, json={"x": 21}, headers=headers(**change))
            ).status == 401
        for change in (
            {"tenant_id": "b"},
            {"version": 2},
            {"scope": "workflow:invoke:other"},
            {"sub": "bob"},
            {"manifest_sha256": "0" * 64},
        ):
            assert (
                await client.post(path, json={"x": 21}, headers=headers(**change))
            ).status == 403
        assert (
            await client.post(path, json={"x": True}, headers=headers())
        ).status == 400
        assert (
            await client.post(path, json={"x": 21, "url": "bad"}, headers=headers())
        ).status == 400
        assert (
            await client.post(
                path,
                data='{"x":21,"x":22}',
                headers={**headers(), "Content-Type": "application/json"},
            )
        ).status == 400
        assert (
            await client.post(
                path,
                data=" " * 70000,
                headers={**headers(), "Content-Type": "application/json"},
            )
        ).status == 413
        assert not calls
        response = await client.post(path, json={"x": 21}, headers=headers())
        assert response.status == 200 and await response.json() == {"result": 42}
        assert len(calls) == 1
        active = False
        assert (
            await client.post(path, json={"x": 21}, headers=headers())
        ).status == 403
        assert len(calls) == 1
        assert (await client.post("/prompt", json={}, headers=headers())).status == 404
