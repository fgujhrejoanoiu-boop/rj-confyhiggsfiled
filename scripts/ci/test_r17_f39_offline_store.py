from concurrent.futures import ThreadPoolExecutor
import os
import sqlite3
import subprocess
import sys

from cryptography.exceptions import InvalidTag
import pytest

from core.desktop_app_shell.encrypted_offline_store import (
    Conflict,
    EncryptedOfflineStore,
)


def test_durable_encrypted_delta_and_conflict(tmp_path):
    path = tmp_path / "offline.db"
    kw = dict(tenant="a", actor="alice", device="desktop", key=b"k" * 32)
    store = EncryptedOfflineStore(path, **kw)

    def create(_):
        return store.apply(
            mutation="m1", doc="doc", expected_version=0, title="private fixture draft"
        )

    with ThreadPoolExecutor(2) as pool:
        outputs = list(pool.map(create, range(2)))
    assert sorted(x["replay"] for x in outputs) == [False, True]
    assert store.get("doc") == {
        "title": "private fixture draft",
        "deleted": False,
        "version": 1,
    }
    with pytest.raises(Conflict):
        store.apply(mutation="m1", doc="doc", expected_version=0, title="different")
    with pytest.raises(Conflict):
        store.apply(mutation="m2", doc="doc", expected_version=0, title="stale")
    script = """
import os,sys
from pathlib import Path
from core.desktop_app_shell.encrypted_offline_store import EncryptedOfflineStore
s=EncryptedOfflineStore(Path(sys.argv[1]),tenant='a',actor='alice',device='desktop',key=b'k'*32)
s.apply(mutation='m2',doc='doc',expected_version=1,title='committed after abrupt exit')
os._exit(0)
"""
    subprocess.run(
        [sys.executable, "-c", script, str(path)], check=True, env=os.environ.copy()
    )
    reopened = EncryptedOfflineStore(path, **kw)
    assert reopened.get("doc")["title"] == "committed after abrupt exit"
    assert [x["sequence"] for x in reopened.pending()] == [1, 2]
    assert (
        reopened.apply(mutation="m3", doc="doc", expected_version=2, title=None)[
            "version"
        ]
        == 3
    )
    assert reopened.get("doc")["deleted"] is True
    assert EncryptedOfflineStore(path, **(kw | {"tenant": "b"})).get("doc") is None
    with pytest.raises(ValueError, match="scope key mismatch"):
        EncryptedOfflineStore(path, **(kw | {"key": b"w" * 32})).get("doc")
    assert b"private fixture draft" not in path.read_bytes()
    with sqlite3.connect(path) as conn:
        conn.execute("UPDATE local_drafts SET cipher=? WHERE doc='doc'", (b"corrupt",))
    with pytest.raises(InvalidTag):
        reopened.get("doc")
