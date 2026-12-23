from concurrent.futures import ThreadPoolExecutor
import os
from sqlalchemy import create_engine, select, func, event, inspect
import pytest

from core.zero_charge_retry.refund_ledger import (
    CreditLedger,
    Charge,
    metadata,
    decisions,
    retry_intents,
)


def test_atomic_ledger_refund_and_retry_concurrency(tmp_path):
    # Optional disposable PostgreSQL only; no application DB is touched.
    url = os.environ.get(
        "R17_F54_DISPOSABLE_DATABASE_URL", f"sqlite:///{tmp_path / 'credits.db'}"
    )
    engine = create_engine(url)
    if set(inspect(engine).get_table_names()) & set(metadata.tables):
        engine.dispose()
        raise ValueError("Refusing fixture against existing ledger tables")
    try:
        ledger = CreditLedger(engine)
        charge = Charge("a", "charge", "run", 1, 12345, 1)
        assert ledger.register_charge(charge, authorize=lambda c: c == charge)
        assert not ledger.register_charge(charge, authorize=lambda c: c == charge)
        with pytest.raises(ValueError, match="Conflicting"):
            ledger.register_charge(
                Charge("a", "other", "run", 1, 12345, 1), authorize=lambda *_: True
            )
        assert ledger.net_charge_units("a", "charge") == 12345

        def auth(c, actor, qa, accepted):
            return (
                c == charge and actor == "trusted" and qa == "a" * 64 and not accepted
            )

        kwargs = dict(
            actor="trusted", qa_sha256="a" * 64, accepted=False, authorize=auth
        )
        with pytest.raises(PermissionError):
            ledger.settle("b", "charge", **kwargs)
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(
                pool.map(lambda _: ledger.settle("a", "charge", **kwargs), range(4))
            )
        assert sum(not replay for _, replay in results) == 1
        assert all(
            item["refund_units"] == 12345 and item["retry_attempt"] == 2
            for item, _ in results
        )
        restarted = CreditLedger(engine)
        assert restarted.net_charge_units("a", "charge") == 0
        assert restarted.settle("a", "charge", **kwargs)[1]
        with pytest.raises(ValueError, match="Conflicting"):
            restarted.settle(
                "a",
                "charge",
                actor="trusted",
                qa_sha256="b" * 64,
                accepted=True,
                authorize=lambda *_: True,
            )
        with engine.connect() as conn:
            assert conn.scalar(select(func.count()).select_from(decisions)) == 1
            assert conn.scalar(select(func.count()).select_from(retry_intents)) == 1
        # Failure after reversal INSERT but before retry intent must roll back both.
        other = Charge("a", "charge-2", "run2", 1, 999, 2)
        ledger.register_charge(other, authorize=lambda *_: True)

        def abort(conn, cursor, statement, parameters, context, executemany):
            if statement.lower().startswith("insert into r17_f54_retry_intents"):
                raise RuntimeError("fixture interrupted before retry insert")

        event.listen(engine, "before_cursor_execute", abort)
        try:
            with pytest.raises(RuntimeError, match="interrupted"):
                ledger.settle(
                    "a",
                    "charge-2",
                    actor="trusted",
                    qa_sha256="c" * 64,
                    accepted=False,
                    authorize=lambda *_: True,
                )
        finally:
            event.remove(engine, "before_cursor_execute", abort)
        assert ledger.net_charge_units("a", "charge-2") == 999
        exhausted = Charge("a", "charge-3", "run3", 1, 100, 0)
        ledger.register_charge(exhausted, authorize=lambda *_: True)
        entry, _ = ledger.settle(
            "a",
            "charge-3",
            actor="trusted",
            qa_sha256="d" * 64,
            accepted=False,
            authorize=lambda *_: True,
        )
        assert entry["refund_units"] == 100 and entry["retry_attempt"] is None
        accepted = Charge("a", "charge-4", "run4", 1, 500, 1)
        ledger.register_charge(accepted, authorize=lambda *_: True)
        entry, _ = ledger.settle(
            "a",
            "charge-4",
            actor="trusted",
            qa_sha256="e" * 64,
            accepted=True,
            authorize=lambda *_: True,
        )
        assert (
            entry["refund_units"] == 0
            and ledger.net_charge_units("a", "charge-4") == 500
        )
    finally:
        metadata.drop_all(engine)
        engine.dispose()
