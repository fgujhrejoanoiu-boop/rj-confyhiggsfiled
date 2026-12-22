from concurrent.futures import ThreadPoolExecutor
from threading import Barrier, local

import pytest
from sqlalchemy import event, func, select

from core.r17_platform.db import (
    ConflictError,
    R17Batch1Database,
    R17FeatureRepository,
    R17UsageLedgerModel,
)


@pytest.fixture
def repository(tmp_path):
    database = R17Batch1Database.from_sqlite_path(tmp_path / "foundation.sqlite3")
    yield R17FeatureRepository(database, "R17-F01", "rec")
    database.engine.dispose()


def create(repository, fingerprint="same", tenant_id="a"):
    return repository.create_idempotent(
        tenant_id=tenant_id,
        actor_id="actor",
        idempotency_key="request",
        request_fingerprint=fingerprint,
        status="created",
        payload={"initial": True},
        event_type="created",
    )


def race_after_read(repository, *actions):
    barrier = Barrier(len(actions), timeout=5)
    thread = local()

    def rendezvous(_conn, _cursor, sql, _params, _context, _executemany):
        if not getattr(thread, "read", False) and sql.lstrip().startswith("SELECT"):
            thread.read = True
            barrier.wait()

    event.listen(repository.db.engine, "after_cursor_execute", rendezvous)
    try:
        with ThreadPoolExecutor(max_workers=len(actions)) as pool:
            jobs = [pool.submit(action) for action in actions]
            return [job.result(timeout=15) for job in jobs]
    finally:
        event.remove(repository.db.engine, "after_cursor_execute", rendezvous)


def test_concurrent_replays_do_not_bill_twice(repository):
    results = race_after_read(
        repository, lambda: create(repository), lambda: create(repository)
    )
    assert sorted(replayed for _, replayed in results) == [False, True]
    assert results[0][0].id == results[1][0].id
    assert (
        len(repository.list_checkpoints(tenant_id="a", resource_id=results[0][0].id))
        == 1
    )
    with repository.db.session_factory() as session:
        assert (
            session.scalar(select(func.count()).select_from(R17UsageLedgerModel)) == 1
        )


def test_create_fingerprint_conflict_and_tenant_independence(repository):
    first, _ = create(repository)
    other, replayed = create(repository, "different", tenant_id="b")
    assert not replayed and other.id != first.id
    with pytest.raises(ConflictError) as exc:
        create(repository, "different")
    assert exc.value.code == "OWN12_IDEMPOTENCY_CONFLICT"
    repository.soft_delete(
        tenant_id="a", actor_id="actor", resource_id=first.id, event_type="deleted"
    )
    with pytest.raises(ConflictError) as exc:
        create(repository)
    assert exc.value.code == "OWN12_DELETED_RESOURCE_CONFLICT"


def test_concurrent_updates_allow_one_version_winner(repository):
    record, _ = create(repository)

    def change(status):
        try:
            return repository.update_optimistic(
                tenant_id="a",
                actor_id="actor",
                resource_id=record.id,
                expected_version=1,
                new_status=status,
                payload_updates={"winner": status},
                event_type="updated",
            )
        except ConflictError as exc:
            return exc.code

    results = race_after_read(
        repository, lambda: change("first"), lambda: change("second")
    )
    winner = [result for result in results if not isinstance(result, str)]
    assert len(winner) == 1 and "OWN12_VERSION_CONFLICT" in results
    current = repository.get_by_id(tenant_id="a", resource_id=record.id)
    assert current == winner[0]
    assert current.version == 2
    checkpoints = repository.list_checkpoints(tenant_id="a", resource_id=record.id)
    assert [entry["seq"] for entry in checkpoints] == [1, 2]
    assert checkpoints[1]["prev_checksum"] == checkpoints[0]["audit_checksum"]


def test_concurrent_delete_preserves_one_audit_transition(repository):
    record, _ = create(repository)

    def delete():
        try:
            return repository.soft_delete(
                tenant_id="a",
                actor_id="actor",
                resource_id=record.id,
                event_type="deleted",
            )
        except ConflictError as exc:
            return exc.code

    results = race_after_read(repository, delete, delete)
    winner = [result for result in results if not isinstance(result, str)]
    assert len(winner) == 1 and "OWN12_VERSION_CONFLICT" in results
    assert winner[0].version == 2 and winner[0].status == "deleted"
    assert repository.get_by_id(tenant_id="a", resource_id=record.id) is None
    checkpoints = repository.list_checkpoints(tenant_id="a", resource_id=record.id)
    assert [entry["seq"] for entry in checkpoints] == [1, 2]
    assert checkpoints[1]["prev_checksum"] == checkpoints[0]["audit_checksum"]
    with repository.db.session_factory() as session:
        assert (
            session.scalar(select(func.count()).select_from(R17UsageLedgerModel)) == 1
        )


def test_foundation_schema_compiles_for_postgresql():
    from sqlalchemy.dialects import postgresql
    from sqlalchemy.schema import CreateTable

    from core.r17_platform.db import R17Base

    dialect = postgresql.dialect()
    for table in R17Base.metadata.sorted_tables:
        assert str(CreateTable(table).compile(dialect=dialect)).strip()


def test_list_has_stable_order_for_equal_timestamps(repository, monkeypatch):
    monkeypatch.setattr(
        "core.r17_platform.db._utc_iso", lambda: "2026-01-01T00:00:00+00:00"
    )
    identifiers = iter(
        [
            "001",
            "chk-a",
            "usage-a",
            "003",
            "chk-b",
            "usage-b",
            "002",
            "chk-c",
            "usage-c",
        ]
    )
    monkeypatch.setattr(
        "core.r17_platform.db.secrets.token_hex", lambda _: next(identifiers)
    )
    for key in ("alpha", "beta", "gamma"):
        repository.create_idempotent(
            tenant_id="a",
            actor_id="actor",
            idempotency_key=key,
            request_fingerprint=key,
            status="created",
            payload={},
            event_type="created",
        )
    pages = [
        repository.list_for_tenant(tenant_id="a", limit=1, offset=offset)[0].id
        for offset in range(3)
    ]
    assert pages == ["rec_003", "rec_002", "rec_001"]


@pytest.mark.parametrize(
    "tamper",
    [
        "payload",
        "version",
        "head",
        "sequence",
        "actor",
        "event",
        "delete_checkpoint",
        "fingerprint",
    ],
)
def test_audit_v2_rejects_record_and_checkpoint_corruption(repository, tamper):
    import json
    from core.r17_platform.db import R17AuditCheckpointModel

    first, _ = create(repository)
    second = repository.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first.id,
        expected_version=1,
        new_status="updated",
        payload_updates={"added": True},
        event_type="update",
    )
    result = repository.verify_audit_chain(tenant_id="a", resource_id=first.id)
    assert result["valid"] and result["v2_checkpoints"] == 2
    assert not result["historical_payloads_verified"]
    assert not repository.verify_audit_chain(tenant_id="other", resource_id=first.id)[
        "valid"
    ]
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        cp = session.scalar(
            select(R17AuditCheckpointModel).where(
                R17AuditCheckpointModel.resource_id == first.id,
                R17AuditCheckpointModel.seq == 1,
            )
        )
        if tamper == "payload":
            row.payload_json = '{"modified": true}'
        elif tamper == "version":
            row.version = 4
        elif tamper == "head":
            row.audit_checksum = "a" * 64
        elif tamper == "sequence":
            cp.seq = 0
        elif tamper == "actor":
            detail = json.loads(cp.detail_json)
            detail["actor_id"] = "unauthorized"
            cp.detail_json = json.dumps(detail)
        elif tamper == "event":
            cp.event_type = "forged"
        elif tamper == "delete_checkpoint":
            session.delete(cp)
        elif tamper == "fingerprint":
            row.request_fingerprint = "other"
        session.commit()
    assert second.version == 2
    assert not repository.verify_audit_chain(tenant_id="a", resource_id=first.id)[
        "valid"
    ]


def test_audit_v2_soft_delete_remains_verifiable(repository):
    first, _ = create(repository)
    repository.soft_delete(
        tenant_id="a", actor_id="actor", resource_id=first.id, event_type="deleted"
    )
    result = repository.verify_audit_chain(tenant_id="a", resource_id=first.id)
    assert result["valid"] and result["v2_checkpoints"] == 2
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        row.payload_json = '{"changed":true}'
        session.commit()
    assert not repository.verify_audit_chain(tenant_id="a", resource_id=first.id)[
        "valid"
    ]


def test_legacy_chain_can_be_extended_without_rewriting_history(repository):
    import json
    from core.r17_platform.db import R17AuditCheckpointModel
    from core.r17_platform.resilience import compute_chained_checksum

    first, _ = create(repository)
    # Reproduce the original persisted v1 create material and checkpoint format.
    legacy = compute_chained_checksum(
        "0" * 64, {"id": first.id, "status": first.status, "payload": first.payload}
    )
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        cp = session.scalar(
            select(R17AuditCheckpointModel).where(
                R17AuditCheckpointModel.resource_id == first.id
            )
        )
        row.audit_checksum = cp.audit_checksum = legacy
        cp.detail_json = json.dumps(
            {"action": "create", "status": first.status, "actor_id": "actor"}
        )
        session.commit()
    result = repository.verify_audit_chain(tenant_id="a", resource_id=first.id)
    assert result["valid"] and result["legacy_checkpoints"] == 1
    repository.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first.id,
        expected_version=1,
        new_status="next",
        payload_updates={"number": 2},
        event_type="updated",
    )
    result = repository.verify_audit_chain(tenant_id="a", resource_id=first.id)
    assert (
        result["valid"]
        and result["legacy_checkpoints"] == result["v2_checkpoints"] == 1
    )
    assert (
        repository.list_checkpoints(tenant_id="a", resource_id=first.id)[0][
            "audit_checksum"
        ]
        == legacy
    )
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        row.payload_json = '{"number":3}'
        session.commit()
    assert not repository.verify_audit_chain(tenant_id="a", resource_id=first.id)[
        "valid"
    ]


def test_legacy_delete_checks_last_live_payload(repository):
    import json
    from core.r17_platform.db import R17AuditCheckpointModel
    from core.r17_platform.resilience import compute_chained_checksum

    first, _ = create(repository)
    deleted = repository.soft_delete(
        tenant_id="a", actor_id="actor", resource_id=first.id, event_type="deleted"
    )
    old_create = compute_chained_checksum(
        "0" * 64, {"id": first.id, "status": first.status, "payload": first.payload}
    )
    old_delete = compute_chained_checksum(
        old_create,
        {"id": first.id, "action": "soft_delete", "deleted_at": deleted.deleted_at},
    )
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        cp1, cp2 = session.scalars(
            select(R17AuditCheckpointModel)
            .where(R17AuditCheckpointModel.resource_id == first.id)
            .order_by(R17AuditCheckpointModel.seq)
        ).all()
        cp1.audit_checksum = old_create
        cp1.detail_json = json.dumps(
            {"action": "create", "status": first.status, "actor_id": "actor"}
        )
        cp2.prev_checksum = old_create
        cp2.audit_checksum = row.audit_checksum = old_delete
        cp2.detail_json = json.dumps({"action": "soft_delete", "actor_id": "actor"})
        session.commit()
    result = repository.verify_audit_chain(tenant_id="a", resource_id=first.id)
    assert result["valid"] and result["legacy_checkpoints"] == 2
    with repository.db.session_factory() as session:
        row = session.get(repository.model, first.id)
        row.payload_json = '{"modified":true}'
        session.commit()
    assert not repository.verify_audit_chain(tenant_id="a", resource_id=first.id)[
        "valid"
    ]
