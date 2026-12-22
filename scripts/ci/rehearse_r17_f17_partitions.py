"""Rehearse on a new disposable local PostgreSQL cluster only.

Requires pgserver and psycopg[binary], plus project dependencies.
PYTHONPATH=. python scripts/ci/rehearse_r17_f17_partitions.py
"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import socket
import logging
import subprocess
from tempfile import TemporaryDirectory
import time

import pgserver
import psycopg
from sqlalchemy import create_engine, text

from core.storage_partition.partition_ddl import (
    build_partition_layout,
    ensure_partition,
)


def main():
    bins = Path(pgserver.__file__).parent / "pginstall" / "bin"
    with TemporaryDirectory() as tmp:
        data = Path(tmp) / "data"
        subprocess.run(
            [str(bins / "initdb"), "-D", str(data), "-U", "postgres", "-A", "trust"],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        with (Path(tmp) / "server.log").open("w") as log:
            server = subprocess.Popen(
                [
                    str(bins / "postgres"),
                    "-D",
                    str(data),
                    "-p",
                    str(port),
                    "-c",
                    "listen_addresses=127.0.0.1",
                    "-c",
                    "unix_socket_directories=",
                ],
                stdout=log,
                stderr=log,
            )
            engine = create_engine(
                f"postgresql+psycopg://postgres@127.0.0.1:{port}/postgres"
            )
            try:
                for _ in range(100):
                    try:
                        with psycopg.connect(
                            host="127.0.0.1",
                            port=port,
                            user="postgres",
                            dbname="postgres",
                            connect_timeout=1,
                        ):
                            break
                    except psycopg.OperationalError:
                        time.sleep(0.1)
                else:
                    raise RuntimeError("Disposable PostgreSQL did not start.")
                with engine.begin() as c:
                    logging.info("PostgreSQL %s", c.scalar(text("SHOW server_version")))
                    c.execute(text("CREATE SCHEMA rehearsal"))
                    c.execute(
                        text(
                            "CREATE TABLE rehearsal.workflows (tenant_id text NOT NULL, partition_month date NOT NULL, shard_bucket integer NOT NULL, payload text NOT NULL) PARTITION BY RANGE (partition_month)"
                        )
                    )
                allowed = frozenset(
                    {
                        ("tenant-a", "rehearsal", "workflows", 16),
                        ("tenant-b", "rehearsal", "workflows", 16),
                    }
                )
                args = {
                    "schema": "rehearsal",
                    "table": "workflows",
                    "tenant_id": "tenant-a",
                    "month": "2026-12",
                    "shard_count": 16,
                    "allowed": allowed,
                }
                with ThreadPoolExecutor(max_workers=2) as pool:
                    outcomes = list(
                        pool.map(lambda _: ensure_partition(engine, **args), range(2))
                    )
                assert sorted(len(r["created"]) for r in outcomes) == [0, 2]
                a = outcomes[0]
                b = ensure_partition(engine, **{**args, "tenant_id": "tenant-b"})
                jan = ensure_partition(engine, **{**args, "month": "2027-01"})
                assert a["month_partition"] != jan["month_partition"]
                with engine.begin() as c:
                    for tenant, month, r in [
                        ("tenant-a", "2026-12-10", a),
                        ("tenant-b", "2026-12-10", b),
                        ("tenant-a", "2027-01-01", jan),
                    ]:
                        got = c.scalar(
                            text(
                                "INSERT INTO rehearsal.workflows VALUES (:tenant,CAST(:month AS date),:bucket,'fixture') RETURNING tableoid::regclass::text"
                            ),
                            {
                                "tenant": tenant,
                                "month": month,
                                "bucket": r["shard_bucket"],
                            },
                        )
                        assert got == "rehearsal." + r["leaf_partition"]
                assert ensure_partition(engine, **args)["created"] == []
                try:
                    ensure_partition(engine, **{**args, "tenant_id": "not-allowed"})
                except PermissionError:
                    pass
                else:
                    raise AssertionError("Unlisted tenant accepted")
                # A same-named ordinary table must not be accepted as a partition.
                collision = build_partition_layout(
                    "workflows", "2027-02", a["shard_bucket"]
                )
                with engine.begin() as c:
                    c.execute(
                        text(
                            f'CREATE TABLE rehearsal."{collision.leaf_name}" (x integer)'
                        )
                    )
                try:
                    ensure_partition(engine, **{**args, "month": "2027-02"})
                except RuntimeError:
                    pass
                else:
                    raise AssertionError("Conflicting leaf accepted")
                with engine.connect() as c:
                    assert (
                        c.scalar(
                            text("SELECT to_regclass(:name)"),
                            {"name": "rehearsal." + collision.month_name},
                        )
                        is None
                    )
                    assert (
                        c.scalar(text("SELECT count(*) FROM rehearsal.workflows")) == 3
                    )
                logging.info(
                    "Concurrent creation, repeat, month rollover, three row routes, allowlist denial and transactional rollback passed."
                )
            finally:
                engine.dispose()
                server.terminate()
                server.wait(timeout=10)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
