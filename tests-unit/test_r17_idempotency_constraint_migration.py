import pytest

from core.r17_platform.db import FEATURE_MODELS
from scripts.ci.migrate_r17_idempotency_constraints_v1 import (
    COLUMNS,
    expected_names,
    plan_constraint,
)


def test_all_legacy_names_map_to_current_constraints():
    plans = []
    for model in FEATURE_MODELS.values():
        table = model.__tablename__
        old, new = expected_names(table)
        current = next(
            c.name
            for c in model.__table__.constraints
            if list(c.columns.keys()) == COLUMNS
        )
        assert new == current
        item = plan_constraint(table, [{"name": old, "column_names": COLUMNS}])
        assert item.old == old and item.new == new
        assert len(old) <= 63 and len(new) <= 63
        assert plan_constraint(table, [{"name": new, "column_names": COLUMNS}]) is None
        plans.append(item)
    assert len(plans) == 80
    assert len({p.old for p in plans}) == 80


def test_unknown_or_duplicate_constraints_fail_closed():
    table = next(iter(FEATURE_MODELS.values())).__tablename__
    old, new = expected_names(table)
    for constraints in (
        [],
        [{"name": "unknown", "column_names": COLUMNS}],
        [
            {"name": old, "column_names": COLUMNS},
            {"name": new, "column_names": COLUMNS},
        ],
        [{"name": old, "column_names": ["idempotency_key"]}],
    ):
        with pytest.raises(ValueError):
            plan_constraint(table, constraints)
