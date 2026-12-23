"""Opt-in local signed metering reconciliation, never a payment or provider call."""

from __future__ import annotations

from contextlib import closing, contextmanager
from dataclasses import asdict, dataclass
import hashlib
import hmac
import json
import sqlite3
from typing import Callable

MAX_NS = 24 * 60 * 60 * 10**9


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False
    ).encode()


@dataclass(frozen=True)
class Usage:
    tenant: str
    job: str
    attempt: int
    segment: int
    event_id: str
    worker: str
    device: str
    boot: str
    sku: str
    tariff: str
    start_ns: int
    end_ns: int
    prompt_tokens: int
    output_tokens: int

    def validate(self):
        for item in (
            self.tenant,
            self.job,
            self.event_id,
            self.worker,
            self.device,
            self.boot,
            self.sku,
            self.tariff,
        ):
            if type(item) is not str or not 1 <= len(item) <= 128:
                raise ValueError("invalid usage identity")
        for item in (self.attempt, self.segment):
            if type(item) is not int or not 0 <= item <= 2**31 - 1:
                raise ValueError("invalid attempt/segment")
        if (
            type(self.start_ns) is not int
            or type(self.end_ns) is not int
            or not 0 <= self.start_ns < self.end_ns <= 2**63 - 1
            or self.end_ns - self.start_ns > MAX_NS
        ):
            raise ValueError("invalid monotonic interval")
        for tokens in (self.prompt_tokens, self.output_tokens):
            if type(tokens) is not int or not 0 <= tokens <= 2_000_000:
                raise ValueError("invalid token delta")

    def signed_bytes(self):
        self.validate()
        return b"r17-f65-usage-v1\0" + _json(asdict(self))


@dataclass(frozen=True)
class Tariff:
    gpu_nano_usd_per_second: int
    prompt_nano_usd_per_token: int
    output_nano_usd_per_token: int

    def __post_init__(self):
        for rate in asdict(self).values():
            if type(rate) is not int or not 0 <= rate <= 10**12:
                raise ValueError("invalid tariff")


class UsageLedger:
    """Worker keys and immutable tariff revisions must be operator configured.

    Scope policy must check the actual job attempt, worker, exclusive device/boot
    assignment, tariff and event. Shared GPUs require separate trusted accounting.
    """

    def __init__(
        self,
        path,
        *,
        worker_keys: dict[str, bytes],
        tariffs: dict[tuple[str, str], Tariff],
        receipt_key: bytes,
        policy: Callable,
    ):
        if (
            type(receipt_key) is not bytes
            or len(receipt_key) < 32
            or any(type(k) is not bytes or len(k) < 32 for k in worker_keys.values())
        ):
            raise ValueError("weak metering keys")
        self.path, self.worker_keys, self.tariffs, self.receipt_key, self.policy = (
            path,
            dict(worker_keys),
            dict(tariffs),
            receipt_key,
            policy,
        )
        with self._db() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS f65_events(
                event_id TEXT PRIMARY KEY,tenant TEXT NOT NULL,job TEXT NOT NULL,
                attempt INTEGER NOT NULL,segment INTEGER NOT NULL,
                worker TEXT NOT NULL,device TEXT NOT NULL,boot TEXT NOT NULL,
                start_ns INTEGER NOT NULL,end_ns INTEGER NOT NULL,
                event_digest TEXT NOT NULL,receipt_json TEXT NOT NULL,
                UNIQUE(tenant,job,attempt,segment))""")
            db.execute("""CREATE INDEX IF NOT EXISTS f65_interval
                        ON f65_events(worker,device,boot,start_ns,end_ns)""")

    @contextmanager
    def _db(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db, db:
            yield db

    def _verify(self, event: Usage, signature: str):
        material = event.signed_bytes()
        key = self.worker_keys.get(event.worker)
        if (
            key is None
            or type(signature) is not str
            or len(signature) != 64
            or not signature.isascii()
            or not hmac.compare_digest(
                signature, hmac.new(key, material, hashlib.sha256).hexdigest()
            )
        ):
            raise PermissionError("untrusted worker telemetry")
        if self.policy(event) is not True:
            raise PermissionError("metering scope denied")
        tariff = self.tariffs.get((event.tariff, event.sku))
        if not isinstance(tariff, Tariff):
            raise PermissionError("unrecognized tariff revision")
        return hashlib.sha256(material).hexdigest(), tariff

    def ingest(self, event: Usage, signature: str):
        digest, tariff = self._verify(event, signature)
        elapsed = event.end_ns - event.start_ns
        # nano-USD/second * ns = atto-USD; no float or per-segment rounding.
        gpu_cost = elapsed * tariff.gpu_nano_usd_per_second
        token_cost = (
            event.prompt_tokens * tariff.prompt_nano_usd_per_token
            + event.output_tokens * tariff.output_nano_usd_per_token
        ) * 10**9
        receipt = {
            "event": asdict(event),
            "event_sha256": digest,
            "elapsed_ns": elapsed,
            "tariff_rates": asdict(tariff),
            "gpu_atto_usd": str(gpu_cost),
            "token_atto_usd": str(token_cost),
            "total_atto_usd": str(gpu_cost + token_cost),
            "billing_authorized": False,
            "status": "reconciled_local",
        }
        receipt["hmac_sha256"] = hmac.new(
            self.receipt_key, _json(receipt), hashlib.sha256
        ).hexdigest()
        encoded = _json(receipt).decode()
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            if self._verify(event, signature) != (digest, tariff):
                raise PermissionError(
                    "metering configuration changed during reconciliation"
                )
            prior = db.execute(
                "SELECT event_digest,receipt_json FROM f65_events WHERE event_id=?",
                (event.event_id,),
            ).fetchone()
            if prior:
                if prior != (digest, encoded):
                    raise ValueError("conflicting event replay or tariff mutation")
                return json.loads(prior[1]), True
            if db.execute(
                """SELECT 1 FROM f65_events WHERE tenant=? AND job=? AND attempt=? AND segment=?""",
                (event.tenant, event.job, event.attempt, event.segment),
            ).fetchone():
                raise ValueError("segment already reconciled")
            if db.execute(
                """SELECT 1 FROM f65_events WHERE worker=? AND device=? AND boot=?
                      AND start_ns<? AND end_ns>? LIMIT 1""",
                (event.worker, event.device, event.boot, event.end_ns, event.start_ns),
            ).fetchone():
                raise ValueError("overlapping exclusive-device interval")
            db.execute(
                "INSERT INTO f65_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                (
                    event.event_id,
                    event.tenant,
                    event.job,
                    event.attempt,
                    event.segment,
                    event.worker,
                    event.device,
                    event.boot,
                    event.start_ns,
                    event.end_ns,
                    digest,
                    encoded,
                ),
            )
        return receipt, False
