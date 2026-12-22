"""Run with YJS_NODE_DIR pointing to installed yjs@13.6.31 module directory."""

import base64
import os
from pathlib import Path
import subprocess
import tempfile

import y_py

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.collab_crdt.yjs_store import YjsSnapshotStore
from core.r17_platform.db import R17Batch1Database

PROGRAM = """
const Y = require(process.env.YJS_NODE_DIR);
const doc = new Y.Doc();
if (process.argv[1]) Y.applyUpdate(doc, Buffer.from(process.argv[1], 'base64'));
if (process.argv[2]) doc.getText('body').insert(doc.getText('body').length, process.argv[2]);
process.stdout.write(JSON.stringify({
  update: Buffer.from(Y.encodeStateAsUpdate(doc)).toString('base64'),
  text: doc.getText('body').toString()
}));
"""


def node(snapshot=b"", insert=""):
    import json

    result = subprocess.run(
        ["node", "-e", PROGRAM, base64.b64encode(snapshot).decode(), insert],
        env=os.environ,
        check=True,
        capture_output=True,
        text=True,
        timeout=20,
    )
    return json.loads(result.stdout)


def main():
    initial = base64.b64decode(node(insert="JavaScript:")["update"])
    py = y_py.YDoc()
    y_py.apply_update(py, initial)
    with py.begin_transaction() as txn:
        py.get_text("body").extend(txn, "Python")
    py_snapshot = y_py.encode_state_as_update(py)
    js_snapshot = base64.b64decode(node(initial, "Yjs")["update"])
    with tempfile.TemporaryDirectory() as directory:
        store = YjsSnapshotStore(
            R17Batch1Database.from_sqlite_path(Path(directory) / "interop.db"),
            authorize=lambda p, r, d, a: (
                p.tenant_id == "fixture" and r == "room" and d == "doc"
            ),
        )
        principal = AuthenticatedPrincipal(
            "fixture", "alice", frozenset({"operator"}), "api_key", "fixture", "fixture"
        )
        store.merge(principal, "room", "doc", expected_version=0, snapshot=py_snapshot)
        _, merged = store.merge(
            principal, "room", "doc", expected_version=1, snapshot=js_snapshot
        )
        result = node(merged)["text"]
        y_py.apply_update(py, merged)
        assert result == str(py.get_text("body"))
        assert result in ("JavaScript:PythonYjs", "JavaScript:YjsPython")


if __name__ == "__main__":
    main()
