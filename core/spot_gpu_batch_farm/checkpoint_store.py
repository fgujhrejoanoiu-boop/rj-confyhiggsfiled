"""Durable fenced checkpoint reference store for a reviewed batch plan."""

from dataclasses import dataclass
import hashlib
import hmac
import re

from sqlalchemy import (
    Column,
    Integer,
    LargeBinary,
    MetaData,
    String,
    Table,
    insert,
    select,
    update,
)
from sqlalchemy.exc import IntegrityError
from safetensors.numpy import load

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, hmac_sha256_hex
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_adapter import (
    SpotGpuBatchFarmAdapter,
)

metadata = MetaData()
jobs = Table(
    "r17_f58_checkpoint_state",
    metadata,
    Column("tenant", String(128), primary_key=True),
    Column("resource", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("shard", String(128), primary_key=True),
    Column("plan_sha256", String(64), nullable=False),
    Column("runtime_sha256", String(64), nullable=False),
    Column("fence", Integer, nullable=False),
    Column("worker", String(128), nullable=False),
    Column("step", Integer, nullable=False),
    Column("saved_fence", Integer, nullable=True),
    Column("digest", String(64), nullable=True),
    Column("signature", String(64), nullable=True),
    Column("state", LargeBinary, nullable=True),
)


@dataclass(frozen=True)
class Scope:
    tenant: str
    resource: str
    version: int
    shard: str
    plan_sha256: str
    runtime_sha256: str
    total_steps: int
    every_steps: int
    max_reclaims: int


def make_scope(
    record: StoredRecord,
    adapter: SpotGpuBatchFarmAdapter,
    shard: str,
    runtime_sha256: str,
):
    if (
        record.status != "planned"
        or not adapter.verify_plan(record.payload, record.tenant_id)
        or not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", shard)
        or not re.fullmatch("[0-9a-f]{64}", runtime_sha256)
    ):
        raise PermissionError("Verified current batch plan and exact runtime required")
    p = record.payload
    return Scope(
        record.tenant_id,
        record.id,
        record.version,
        shard,
        p["checkpoint_manifest_sha256"],
        runtime_sha256,
        p["total_diffusion_steps"],
        p["checkpoint_every_steps"],
        p["max_reclaim_retries"],
    )


class Checkpoints:
    """Local SQL state, only trusted scheduler/worker interfaces; no cloud dispatch."""

    def __init__(self, engine, signing_key: bytes):
        if len(signing_key) < 32:
            raise ValueError("Checkpoint key at least 32 bytes")
        self.engine = engine
        self.key = signing_key
        metadata.create_all(engine)

    @staticmethod
    def _id(scope):
        return dict(
            tenant=scope.tenant,
            resource=scope.resource,
            version=scope.version,
            shard=scope.shard,
        )

    def _where(self, scope):
        return [jobs.c[k] == v for k, v in self._id(scope).items()]

    def _row(self, conn, scope):
        row = conn.execute(select(jobs).where(*self._where(scope))).mappings().first()
        if row and (
            row["plan_sha256"] != scope.plan_sha256
            or row["runtime_sha256"] != scope.runtime_sha256
        ):
            raise PermissionError("Checkpoint scope mismatch")
        return row

    @staticmethod
    def _allow(scope, worker, operation, authorize):
        if (
            not isinstance(worker, str)
            or not 0 < len(worker) <= 128
            or authorize(scope, worker, operation) is not True
        ):
            raise PermissionError("Checkpoint approval denied")

    def claim(self, scope: Scope, worker: str, *, expected_fence: int, authorize):
        self._allow(scope, worker, "claim", authorize)
        if (
            type(expected_fence) is not int
            or not 0 <= expected_fence <= scope.max_reclaims
        ):
            raise ValueError("Reclaim budget exhausted")
        try:
            with self.engine.begin() as conn:
                if expected_fence == 0:
                    conn.execute(
                        insert(jobs).values(
                            **self._id(scope),
                            plan_sha256=scope.plan_sha256,
                            runtime_sha256=scope.runtime_sha256,
                            fence=1,
                            worker=worker,
                            step=0,
                        )
                    )
                else:
                    row = self._row(conn, scope)
                    if not row or row["fence"] != expected_fence:
                        raise ValueError("Stale fence")
                    changed = conn.execute(
                        update(jobs)
                        .where(*self._where(scope), jobs.c.fence == expected_fence)
                        .values(fence=expected_fence + 1, worker=worker)
                    ).rowcount
                    if changed != 1:
                        raise ValueError("Stale fence")
            return expected_fence + 1
        except IntegrityError:
            raise ValueError("Checkpoint already claimed") from None

    def _signature(self, scope, step, saved_fence, digest):
        return hmac_sha256_hex(
            self.key,
            canonical_json(
                {
                    "purpose": "r17-f58-checkpoint-v1",
                    "scope": vars(scope),
                    "step": step,
                    "saved_fence": saved_fence,
                    "sha256": digest,
                }
            ),
        )

    def save(
        self,
        scope: Scope,
        worker: str,
        *,
        fence: int,
        expected_step: int,
        step: int,
        state: bytes,
        authorize,
    ):
        self._allow(scope, worker, "save", authorize)
        if (
            type(fence) is not int
            or fence < 1
            or type(state) is not bytes
            or not 0 < len(state) <= 8 * 1024 * 1024
            or type(step) is not int
            or type(expected_step) is not int
            or not 0 <= expected_step < step <= scope.total_steps
            or step != min(expected_step + scope.every_steps, scope.total_steps)
        ):
            raise ValueError("Invalid checkpoint step or byte bound")
        if not load(state):
            raise ValueError("Empty safetensors checkpoint")
        digest = hashlib.sha256(state).hexdigest()
        sig = self._signature(scope, step, fence, digest)
        with self.engine.begin() as conn:
            row = self._row(conn, scope)
            if not row or row["fence"] != fence or row["worker"] != worker:
                raise PermissionError("Stale worker fence")
            if (
                row["step"] == step
                and row["digest"] == digest
                and row["saved_fence"] == fence
            ):
                if row["state"] != state or not hmac.compare_digest(
                    row["signature"], sig
                ):
                    raise ValueError("Corrupt checkpoint replay")
                return digest, True
            self._allow(scope, worker, "save", authorize)
            changed = conn.execute(
                update(jobs)
                .where(
                    *self._where(scope),
                    jobs.c.fence == fence,
                    jobs.c.step == expected_step,
                    jobs.c.worker == worker,
                )
                .values(
                    step=step,
                    saved_fence=fence,
                    digest=digest,
                    signature=sig,
                    state=state,
                )
            ).rowcount
            if changed != 1:
                latest = self._row(conn, scope)
                if (
                    latest
                    and latest["worker"] == worker
                    and latest["fence"] == fence
                    and latest["step"] == step
                    and latest["digest"] == digest
                    and latest["state"] == state
                    and latest["signature"] == sig
                ):
                    return digest, True
                raise ValueError("Checkpoint step conflict")
        return digest, False

    def resume(self, scope: Scope, worker: str, *, fence: int, authorize):
        if type(fence) is not int or fence < 1:
            raise ValueError("Invalid fence")
        self._allow(scope, worker, "resume", authorize)
        with self.engine.connect() as conn:
            row = self._row(conn, scope)
        if (
            not row
            or row["worker"] != worker
            or row["fence"] != fence
            or row["state"] is None
        ):
            raise PermissionError("No current checkpoint")
        digest = hashlib.sha256(row["state"]).hexdigest()
        if digest != row["digest"] or not hmac.compare_digest(
            row["signature"],
            self._signature(scope, row["step"], row["saved_fence"], digest),
        ):
            raise ValueError("Checkpoint integrity failure")
        tensors = load(row["state"])
        self._allow(scope, worker, "resume", authorize)
        with self.engine.connect() as conn:
            latest = self._row(conn, scope)
            if (
                latest is None
                or latest["fence"] != fence
                or latest["step"] != row["step"]
                or latest["digest"] != digest
            ):
                raise PermissionError("Checkpoint changed during resume")
        return row["step"], tensors
