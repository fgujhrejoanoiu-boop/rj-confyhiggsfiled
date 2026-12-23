import hashlib
import hmac
import json
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace

import pytest

from core.gpu_token_metering_bridge.signed_usage_ledger import (
    Usage,
    Tariff,
    UsageLedger,
)

KEY = b"w" * 32
RECEIPT = b"r" * 32
EVENT = Usage(
    "tenant",
    "job",
    1,
    0,
    "event",
    "worker",
    "gpu-fixture",
    "boot",
    "l4",
    "v1",
    100,
    101,
    1,
    2,
)
RATES = Tariff(750_000, 500, 1500)


def signed(event, key=KEY):
    return hmac.new(key, event.signed_bytes(), hashlib.sha256).hexdigest()


def setup(tmp_path):
    db = tmp_path / "ledger.db"
    denied = set()

    def repo(rates=RATES):
        return UsageLedger(
            db,
            worker_keys={"worker": KEY},
            tariffs={("v1", "l4"): rates},
            receipt_key=RECEIPT,
            policy=lambda e: (
                e.tenant in {"tenant", "other"} and e.event_id not in denied
            ),
        )

    return db, denied, repo


def test_actual_ledger_exact_amount_and_concurrent_replay(tmp_path):
    db, _, repo = setup(tmp_path)
    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(
            executor.map(lambda _: repo().ingest(EVENT, signed(EVENT)), range(2))
        )
    assert sorted(replay for _, replay in results) == [False, True]
    receipt = results[0][0]
    assert receipt == results[1][0]
    assert receipt["elapsed_ns"] == 1 and receipt["gpu_atto_usd"] == "750000"
    assert receipt["token_atto_usd"] == "3500000000000"
    assert receipt["total_atto_usd"] == "3500000750000"
    assert receipt["billing_authorized"] is False
    signature = receipt.pop("hmac_sha256")
    assert hmac.compare_digest(
        signature,
        hmac.new(
            RECEIPT,
            json.dumps(receipt, sort_keys=True, separators=(",", ":")).encode(),
            hashlib.sha256,
        ).hexdigest(),
    )
    assert repo().ingest(EVENT, signed(EVENT))[1] is True
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f65_events").fetchone()[0] == 1
    with pytest.raises(ValueError):
        repo(Tariff(1, 500, 1500)).ingest(EVENT, signed(EVENT))


def test_scope_forgery_overlap_and_monotonic_fixture(tmp_path):
    db, denied, repo = setup(tmp_path)
    with pytest.raises(PermissionError):
        repo().ingest(EVENT, signed(EVENT, b"x" * 32))
    repo().ingest(EVENT, signed(EVENT))
    for event in (
        replace(EVENT, event_id="new-id"),
        replace(EVENT, tenant="other", job="other", event_id="overlap"),
        replace(EVENT, output_tokens=3),
    ):
        with pytest.raises(ValueError):
            repo().ingest(event, signed(event))
    with pytest.raises(PermissionError):
        repo().ingest(
            replace(EVENT, tenant="foreign"), signed(replace(EVENT, tenant="foreign"))
        )
    denied.add(EVENT.event_id)
    with pytest.raises(PermissionError):
        repo().ingest(EVENT, signed(EVENT))
    # Real monotonic CPU timing fixture, explicitly not a GPU measurement.
    start = time.monotonic_ns()
    time.sleep(0.002)
    end = time.monotonic_ns()
    next_event = replace(
        EVENT,
        event_id="next",
        segment=1,
        start_ns=start,
        end_ns=end,
        prompt_tokens=0,
        output_tokens=0,
    )
    receipt, replay = repo().ingest(next_event, signed(next_event))
    assert not replay and receipt["elapsed_ns"] == end - start > 0
    assert int(receipt["gpu_atto_usd"]) == (end - start) * RATES.gpu_nano_usd_per_second
    assert receipt["billing_authorized"] is False
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f65_events").fetchone()[0] == 2


def test_concurrent_overlap_and_adjacent_interval(tmp_path):
    db, _, repo = setup(tmp_path)
    competing = replace(EVENT, tenant="other", job="other", event_id="other-event")

    def ingest(event):
        try:
            return repo().ingest(event, signed(event))[0]["event"]["event_id"]
        except ValueError:
            return None

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(ingest, [EVENT, competing]))
    assert sum(result is not None for result in results) == 1
    adjacent = replace(EVENT, segment=1, event_id="adjacent", start_ns=101, end_ns=110)
    assert repo().ingest(adjacent, signed(adjacent))[0]["elapsed_ns"] == 9
    with sqlite3.connect(db) as conn:
        assert conn.execute("SELECT COUNT(*) FROM f65_events").fetchone()[0] == 2
