# SPDX-License-Identifier: MIT
# Copyright (c) Comfy Org
"""The v1 agent host: what ComfyUI loads through the ``comfyui.agent`` entry point.

ComfyUI finds this with ``importlib.metadata.entry_points(group="comfyui.agent")``,
loads the ``v1`` name, calls :func:`create` once and drives the returned object
through ComfyUI's own v1 Protocol: ``start``, ``stop``, ``status`` and
``register`` (ComfyUI calls ``register`` once with its live aiohttp app, and the
host mounts its own ``/api/agent`` and ``/api/workflows`` routes onto it; the
proxy, the loopback/same-origin trust boundary and the fd caps all live here
now, not in ComfyUI core).
Everything about running the agent lives here, so a fix ships as a new package
version without a ComfyUI release: spawning it (``_shim.start``), waiting for it,
restarting it, its tool env, relaying its output, its session token (minted
here, passed in AGENT_SESSION_TOKEN) and its port (from the readiness line it
prints on stdout). ComfyUI calls ``stop()`` on its normal exit path; an
un-clean death (SIGTERM/SIGHUP/SIGKILL) ends the agent through its
parent-death binding on Linux (``AGENT_PARENT_PID``) and the kill-on-close Job
on Windows, and on macOS the next start reaps the orphan.

``status()`` is called on ComfyUI's event loop and must not block, as are the
mounted routes' handlers once requests arrive; ``register()`` runs once at
route-registration time; ``start()`` returns at once; ``stop()`` blocks for a bounded time (about
half a minute at worst) and is called off the event loop.

One rule holds the trust boundary: the child's stdout and stderr stay piped
through this process (``_shim.start`` always passes PIPEs). Every line is
re-logged through ComfyUI's logger behind ``[comfy-agent]``, except the agent's
own product events (PRODUCT_EVENTS), so an ``[agent-event]`` record only ever
reaches Comfy Desktop's log tap from ComfyUI's logger, never from the child.

Lifecycle records (``[agent-event] <event> key=value``) are the closed vocabulary
shared with Desktop's tap (Comfy-Desktop src/main/lib/agentTap.ts): agent_starting,
agent_waiting (every WAITING_INTERVAL_S while not ready, at most
WAITING_EVENTS_MAX), agent_started, health_check_failed, agent_exited,
agent_error, package_missing, agent_orphans_stopped (agents an earlier or
crashed ComfyUI left holding this data dir). A restart is a new agent_starting.

The agent writes its own startup records on stdout in the same grammar
(STARTUP_EVENTS): startup_step (one per step, with its outcome and time),
startup_stalled, startup_failed, the Node records (node_found,
node_fetch_started, node_fetched, node_fetch_failed) and, at any time,
document_host_degraded. AgentRecords rebuilds each from closed tables before
re-logging it, so a value outside its set never passes, and keeps the agent's
agent_ready summary for agent_started instead of forwarding it. The agent's
JSON log on stderr is only ever relayed as output. testdata/startup_events.txt
is the fixture of the startup records, shared with Desktop.

A startup_step that did not succeed, and startup_failed, may carry three
further diagnostic fields, each also a closed table: ``op`` (which operation
was refused), ``file`` (the agent's OWN fixed file name, never a path the user
chose) and ``win_error`` (the Win32 error number). They exist because a reason
alone cannot tell a support engineer which call failed, and they are tabled
rather than free text because that is what keeps a home directory, a user name
or a credential path out of the forwarded record.
"""

from __future__ import annotations

import asyncio
import contextlib
import ipaddress
import json
import logging
import os
import platform
import re
import secrets
import shlex
import shutil
import subprocess
import sys
import sysconfig
import threading
import time
import urllib.parse
from typing import NamedTuple

if os.name == "nt":
    import msvcrt
else:
    import fcntl

    # aiohttp is imported lazily inside the proxy functions below, never at module top,
    # so importing this module stays stdlib-only (it is declared in pyproject for runtime; ComfyUI ships it).

from . import _shim
from ._version import __version__

WAITING_INTERVAL_S = 60.0
WAITING_EVENTS_MAX = 15
STOP_TIMEOUT_S = 10.0
# Restarts after 1, 2, 4 s: up to MAX_RESTARTS of them for exits that never stayed ready STABLE_S; the next such exit leaves it failed.
MAX_RESTARTS = 3
STABLE_S = 60.0

PRODUCT_EVENTS = frozenset(
    {
        "agent_session_started",
        "agent_turn_started",
        "agent_first_response",
        "agent_mutation_applied",
        "agent_turn_completed",
        "agent_turn_failed",
        "agent_run_submitted",
        "agent_run_completed",
        "agent_authoring_install",
        "agent_authoring_lifecycle",
        "agent_authoring_consent",
    }
)
_PRODUCT_EVENT_LINE = re.compile(
    r"\[agent-event\] ([a-z_]+)((?: (?:[a-z_]+=[A-Za-z0-9_.:+-]{1,128}|compatibility_schema=envelope/1))*)"
)
_PRODUCT_EVENT_MAX_CHARS = 2048

# The agent's startup records (local/internal/app/records.go).
STARTUP_EVENTS = frozenset(
    {
        "startup_step",
        "startup_stalled",
        "startup_failed",
        "document_host_degraded",
        "node_found",
        "node_fetch_started",
        "node_fetched",
        "node_fetch_failed",
    }
)
# The agent's ready summary, which agent_started carries.
_READY_EVENT = "agent_ready"

# The agent's startup step ids (startupStepIDs in local/internal/app/startup.go);
# testdata/startup_step_ids.txt is the list both sides are checked against.
STARTUP_STEPS = frozenset(
    {
        "open_data_dir",
        "cli_provision",
        "find_comfyui",
        "code_search_canary",
        "find_node",
        "sandbox_config",
        "egress_proxy",
        "sandbox_grants",
        "object_info",
        "knowledge",
        "cli_skills",
        "detect_environment",
        "document_host",
        "listen",
    }
)
# "init" names a failure before the first step (a configuration that does not load).
_STEP_VALUES = STARTUP_STEPS | {"init"}
_STEP_OUTCOMES = frozenset({"ok", "failed", "degraded"})
# Desktop's REASONS plus the agent's startup reasons; anything else is "unknown".
REASONS = frozenset(
    {
        "timeout",
        "not_found",
        "not_executable",
        "unsupported_platform",
        "spawn_failed",
        "crashed",
        "signal",
        "connection_refused",
        "http_error",
        "network_error",
        "checksum_mismatch",
        "permission_denied",
        "disabled",
        "unknown",
        "data_dir_locked",
        "unreadable_link",
        "address_in_use",
        "not_set_up",
        "config_invalid",
    }
)
# The operation a startup failure was refused on (startupOperations in
# local/internal/app/failuredetail.go); testdata/startup_operations.txt is the
# list both sides are checked against. Content-free names only: the agent never
# forwards an error's text, which holds paths.
STARTUP_OPERATIONS = frozenset(
    {
        "open",
        "stat",
        "mkdir",
        "readdir",
        "readlink",
        "read",
        "write",
        "close",
        "remove",
        "rename",
        "chmod",
        "truncate",
        "resolve_path",
        "resolve_open",
        "resolve_final_name",
        "resolve_attributes",
        "dial",
        "listen",
        "accept",
        "bind",
        "connect",
        "socket",
    }
)
# The agent's OWN fixed file names, the only ones a record may name
# (startupFiles in local/internal/app/failuredetail.go);
# testdata/startup_files.txt is the list both sides are checked against. A path
# the user chose is on neither side, so `file=` can say agent.db and can never
# say a project folder, a credential store or a home directory.
STARTUP_FILES = frozenset(
    {
        "AGENTS.md",
        "agent.db",
        "agent.db-journal",
        "agent.db-shm",
        "agent.db-wal",
        "agent.db.legacy-v0",
        "agent.db.legacy-v0-journal",
        "agent.db.legacy-v0-shm",
        "agent.db.legacy-v0-wal",
        "agent.db.local-v1-new",
        "agent.db.local-v1-new-journal",
        "agent.db.local-v1-new-shm",
        "agent.db.local-v1-new-wal",
        "agent.db.migration.json",
        "agent.db.migration.json.tmp",
        "agent.db.v1.bak",
        "agent.db.v1.bak-journal",
        "agent.db.v1.bak-shm",
        "agent.db.v1.bak-wal",
        "agent.db.v1.bak.tmp",
        "agent.db.v2.bak",
        "agent.db.v2.bak-journal",
        "agent.db.v2.bak-shm",
        "agent.db.v2.bak-wal",
        "agent.db.v2.bak.tmp",
        "agent.json",
        "agent.lock",
        "egress-allow.json",
        "features-cache.json",
        "features-cache.json.tmp",
        "object_info.json",
        "owner.lock",
        "permissions.json",
        "sandbox-grants.json",
    }
)
# Win32 error numbers are unsigned 32-bit; anything else is not one.
_WIN_ERROR_MAX = 0xFFFFFFFF
# The ready summary's values, each bucketed to a closed set ("other" if new).
_READY_VALUES = {
    "crdt": frozenset({"on", "disabled", "failed"}),
    "cli": frozenset({"provisioned", "override", "unavailable"}),
    "sandbox": frozenset({"none", "seatbelt", "appcontainer"}),
    "assets": frozenset({"enabled", "disabled", "unknown"}),
    "comfyui_found_by": frozenset({"explicit", "server", "known_location", "none"}),
    "comfyui_match": frozenset({"match", "mismatch", "unknown"}),
    "comfyui": frozenset({"found", "not_found"}),
    "shell": frozenset({"on", "off"}),
}
# Numbers only: a custom build's suffix can carry a hostname or a username.
_VERSION = re.compile(r"v?\d{1,4}\.\d{1,4}\.\d{1,4}")
# How the Go runtime starts a crash on stderr.
_CRASH_PREFIXES = (("panic:", "panic"), ("fatal error:", "fatal_error"))

_AGENT_LOG_LEVELS = {
    "trace": logging.INFO,
    "debug": logging.INFO,
    "info": logging.INFO,
    "warn": logging.WARNING,
    "error": logging.ERROR,
    "fatal": logging.ERROR,
    "panic": logging.ERROR,
}

# The panel's paths on ComfyUI's origin; the agent serves them without /api.
_ROUTES = ("/api/agent", "/api/workflows")
_SESSION_HEADER = "X-Comfy-Agent-Session"


# --- The trust boundary, HTTP/WebSocket relay and fd caps, moved VERBATIM from
# ComfyUI core (app/agent_host.py) as part of the v1 "host registers its own
# APIs" refactor. The logic is byte-for-byte identical to the core proxy it
# replaces; only its home changed (ComfyUI core -> the comfy-agent wheel). Do
# not rewrite or "improve" it: a reviewer must be able to diff old-vs-new and
# see the security checks are the same. See register() below for where it mounts.

WS_MAX_MSG_SIZE = 16 * 1024 * 1024
# Each proxied socket costs two of ComfyUI's file descriptors.
MAX_PROXIED_WEBSOCKETS = 64
MAX_PROXIED_REQUESTS = 256
_FORWARDED_HEADERS = ("Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "X-Real-IP")
# No total timeout: a proxied response may stream for as long as the agent sends it.
# Built lazily (see _upstream_timeout) so importing this module stays stdlib-only.
# How long the agent has to send response headers or finish a WebSocket handshake.
# On loopback a stuck agent still accepts the connection, so sock_connect never fires.
# Every agent route answers at once (a turn runs on the events socket), so this only
# trips on a hung agent.
_UPSTREAM_HEADER_TIMEOUT = 30

# Guards nothing: single-threaded on ComfyUI's event loop, like the core proxy.
_open_websockets = 0
_open_requests = 0
_logged_proxy_errors: set[str] = set()

def _upstream_timeout():
    import aiohttp
    # total=None: a proxied response may stream for as long as the agent keeps sending.
    return aiohttp.ClientTimeout(total=None, sock_connect=5)


async def _proxy_http(request: web.Request, url: str, forward: CIMultiDict[str]):
    import aiohttp
    from aiohttp import web
    from multidict import CIMultiDict
    async with aiohttp.ClientSession(auto_decompress=False, timeout=_upstream_timeout()) as session:
        try:
            upstream = await asyncio.wait_for(session.request(request.method, url, headers=forward, data=request.content if request.body_exists else None, allow_redirects=False), _UPSTREAM_HEADER_TIMEOUT)
        except asyncio.TimeoutError:
            return web.Response(status=504, text="the local agent did not answer in time")
        except aiohttp.ClientError as e:
            return web.Response(status=502, text=f"the local agent is not reachable: {e}")
        async with upstream:
            # A multidict, so repeated headers such as Set-Cookie all reach the page.
            response = web.StreamResponse(status=upstream.status, headers=CIMultiDict((k, v) for k, v in upstream.headers.items() if k.lower() not in _HOP_HEADERS))
            await response.prepare(request)
            try:
                async for chunk in upstream.content.iter_any():
                    await response.write(chunk)
                await response.write_eof()
            except ConnectionResetError:  # the page went away: nothing to report
                pass
            except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                logging.warning(f"The local agent's response to {request.path!r} was cut off: {e!r}")
                if request.transport is not None:
                    request.transport.close()  # so the page sees a broken response, not a short one
            return response


_HOP_HEADERS = frozenset({"host", "connection", "keep-alive", "upgrade", "transfer-encoding", "content-length", "te", "trailer", "proxy-authorization", "sec-websocket-key", "sec-websocket-version", "sec-websocket-extensions", "sec-websocket-accept"})


async def _proxy_websocket(request: web.Request, url: str, headers: CIMultiDict[str]):
    import aiohttp
    from aiohttp import web
    async with aiohttp.ClientSession(timeout=_upstream_timeout()) as session:
        try:
            upstream = await asyncio.wait_for(session.ws_connect(url, headers=headers, max_msg_size=WS_MAX_MSG_SIZE), _UPSTREAM_HEADER_TIMEOUT)
        except asyncio.TimeoutError:
            return web.Response(status=504, text="the local agent did not answer in time")
        except aiohttp.ClientError as e:
            return web.Response(status=502, text=f"the local agent is not reachable: {e}")
        async with upstream:
            return await _relay_websocket(request, upstream)


async def _relay_websocket(request: web.Request, upstream):
    import aiohttp
    from aiohttp import web
    client = web.WebSocketResponse(max_msg_size=WS_MAX_MSG_SIZE)
    await client.prepare(request)

    async def pump(source, sink, close_code):
        async for msg in source:
            if msg.type == aiohttp.WSMsgType.TEXT:
                await sink.send_str(msg.data)
            elif msg.type == aiohttp.WSMsgType.BINARY:
                await sink.send_bytes(msg.data)
            else:
                break
        await sink.close(code=close_code())

    def agent_close_code():
        # The agent's own close code, or 1011 if it went away without one (a crash).
        return upstream.close_code if upstream.close_code not in (None, 1006) else 1011

    await asyncio.gather(pump(client, upstream, lambda: 1000), pump(upstream, client, agent_close_code), return_exceptions=True)
    return client


def _log_once(key: str, message: str, error: BaseException | None = None) -> None:
    """Log a proxy problem once per kind (key excludes the request path), not on every request."""
    if key not in _logged_proxy_errors and len(_logged_proxy_errors) < 100:
        _logged_proxy_errors.add(key)
        logging.error(message, exc_info=error)


def _from_this_machine(request: web.Request) -> bool:
    """A loopback peer, not behind a proxy that says so, addressing ComfyUI by a
    loopback name (which a site that rebinds its own name to 127.0.0.1 can't),
    from no page or ComfyUI's own; and from ComfyUI's own page for anything that
    changes state or opens a socket, since a same-host reverse proxy can satisfy
    the rest without saying so.

    A browser that sends Sec-Fetch-Site must say same-origin or none: a page on
    another port of this machine is "same-site", and its no-cors GETs (an <img>,
    say) carry no Origin."""
    if not _is_loopback(request.remote) or not _is_loopback(_host_name(request)):
        return False
    if request.headers.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none") or any(h in request.headers for h in _FORWARDED_HEADERS):
        return False
    origin = request.headers.get("Origin")
    same_origin = origin is not None and _same_origin(origin, request)
    if request.method not in ("GET", "HEAD", "OPTIONS") or request.headers.get("Upgrade", "").lower() == "websocket":
        return same_origin
    return origin is None or same_origin


# The 403 body when _from_this_machine refuses. "error" is what the panel shows (an
# AgentError); "code" lets it tell this refusal apart from the agent's own 403s.
# Only the wording varies: the check above decides, and nothing here relaxes it.
REFUSED_CODE = "agent_loopback_only"


def _host_name(request: web.Request) -> str | None:
    """The name the Host header addresses, or None for a Host that does not parse
    (`[bad`), which urlsplit answers with a ValueError rather than a name."""
    try:
        return urllib.parse.urlsplit("//" + request.host).hostname
    except ValueError:
        return None


def _listening_port(request: web.Request) -> int | None:
    """The port this request reached ComfyUI on, from the accepted socket. The Host
    header names the address the browser used, which behind a same-host reverse
    proxy is the proxy's (comfy.example.com, port 80), not ComfyUI's."""
    transport = request.transport
    sockname = transport.get_extra_info("sockname") if transport is not None else None
    if isinstance(sockname, tuple) and len(sockname) >= 2 and isinstance(sockname[1], int):
        return sockname[1]
    return None


def _refusal(request: web.Request) -> dict[str, str]:
    name = _host_name(request)
    proxied = any(h in request.headers for h in _FORWARDED_HEADERS)
    # A proxy that says so gets the proxy wording: the address it was reached by
    # is not ComfyUI's, and the fence above refuses it whatever the page does.
    if name is not None and not _is_loopback(name) and not proxied:  # e.g. ComfyUI opened by its LAN address
        port = _listening_port(request)
        local = f"{request.scheme}://127.0.0.1" + (f":{port}" if port else "")
        message = (
            "The agent only works when ComfyUI is opened on the computer it runs on, by a local address. "
            f"Open {local} in a browser on that computer to use the agent."
        )
    else:
        message = (
            "The agent only answers ComfyUI's own page on this computer. "
            "Open ComfyUI directly in the browser, not through another site or a proxy, to use the agent."
        )
    return {"error": message, "code": REFUSED_CODE}


def _same_origin(origin: str, request: web.Request) -> bool:
    parts = urllib.parse.urlsplit(origin)
    return parts.scheme.lower() == request.scheme.lower() and parts.netloc.lower() == request.host.lower()


def _is_loopback_url(url: str) -> bool:
    try:
        parts = urllib.parse.urlsplit(url)
        return parts.scheme.lower() in ("http", "https", "ws", "wss") and _is_loopback(parts.hostname)
    except ValueError:
        return False


def _is_loopback(host: str | None) -> bool:
    if host == "localhost":
        return True
    try:
        return host is not None and ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False



def create() -> AgentHost:
    return AgentHost()


def _emit(logger: logging.Logger, event: str, /, **fields) -> None:
    parts = [f"[agent-event] {event}"]
    parts += [f"{key}={value}" for key, value in fields.items() if value is not None]
    logger.info(" ".join(parts))


def _platform_fields() -> dict[str, str]:
    """This ComfyUI's Python, in the record grammar. Desktop adds the
    machine's own platform and arch to every event; python_arch can differ
    from it (an x86_64 Python under Rosetta on an arm64 Mac)."""
    machine = platform.machine().lower()
    arch = {"x86_64": "amd64", "amd64": "amd64", "arm64": "arm64", "aarch64": "arm64"}.get(
        machine, "other"
    )
    return {
        "python_arch": arch,
        "python_version": ".".join(str(n) for n in sys.version_info[:3]),
    }


def _count(value) -> int | None:
    if isinstance(value, str) and value.isdigit() and len(value) <= 15:
        return int(value)
    return None


def _reason(value) -> str:
    return value if isinstance(value, str) and value in REASONS else "unknown"


def _version(value) -> str | None:
    return value if isinstance(value, str) and _VERSION.fullmatch(value) else None


def _bucket(kind: str, value) -> str:
    return value if isinstance(value, str) and value in _READY_VALUES[kind] else "other"


def _op(value) -> str | None:
    """The operation a failure was refused on, dropped when it is not one of ours."""
    return value if isinstance(value, str) and value in STARTUP_OPERATIONS else None


def _file(value) -> str | None:
    """The agent's own file name, dropped for anything the user could have chosen."""
    return value if isinstance(value, str) and value in STARTUP_FILES else None


def _win_error(value) -> int | None:
    """A Win32 error number: an unsigned 32-bit integer and nothing else."""
    code = _count(value)
    return code if code is not None and code <= _WIN_ERROR_MAX else None


class AgentRecords:
    """One agent run's startup records and crash.

    ``record`` gets each startup record the agent writes; the supervisor
    reads ``ready_fields`` and ``crash`` after it. Each record is rebuilt from
    typed, closed values: a field that fails its check is left out, and a step
    id or reason outside its set becomes "other" or "unknown", so nothing the
    agent prints is forwarded as text.
    """

    def __init__(self, logger: logging.Logger) -> None:
        self._logger = logger
        # The agent writes agent_ready just before its readiness line, on the
        # same stream and reader thread, so it is here before agent_started.
        self.ready_fields: dict[str, object] = {}
        self.crash: str | None = None

    def output(self, line: str) -> None:
        """Sees each line that is not a record, for a Go runtime crash."""
        if self.crash is None:
            for prefix, kind in _CRASH_PREFIXES:
                if line.startswith(prefix):
                    self.crash = kind

    def record(self, event: str, fields: dict[str, str]) -> None:
        if event == _READY_EVENT:
            order = ("crdt", "cli", "comfyui", "comfyui_found_by", "comfyui_match", "shell", "sandbox", "assets")
            self.ready_fields = {
                "startup_ms": _count(fields.get("startup_ms")),
                **{kind: _bucket(kind, fields.get(kind)) for kind in order},
            }
            return
        step = fields.get("step")
        step = step if step in _STEP_VALUES else "other"
        if event == "startup_step":
            outcome = fields.get("outcome")
            outcome = outcome if outcome in _STEP_OUTCOMES else "other"
            ok = outcome == "ok"
            _emit(
                self._logger,
                event,
                step=step,
                outcome=outcome,
                duration_ms=_count(fields.get("duration_ms")),
                reason=None if ok else _reason(fields.get("reason")),
                # The diagnostic detail belongs to a failure; a step that
                # succeeded has nothing to diagnose and the agent sends none.
                op=None if ok else _op(fields.get("op")),
                file=None if ok else _file(fields.get("file")),
                win_error=None if ok else _win_error(fields.get("win_error")),
            )
        elif event == "startup_stalled":
            _emit(self._logger, event, step=step, duration_ms=_count(fields.get("duration_ms")))
        elif event == "startup_failed":
            _emit(
                self._logger,
                event,
                step=step,
                reason=_reason(fields.get("reason")),
                op=_op(fields.get("op")),
                file=_file(fields.get("file")),
                win_error=_win_error(fields.get("win_error")),
            )
        elif event == "document_host_degraded":
            _emit(self._logger, event, reason=_reason(fields.get("reason")))
        elif event == "node_fetch_failed":
            _emit(
                self._logger,
                event,
                duration_ms=_count(fields.get("duration_ms")),
                reason=_reason(fields.get("reason")),
            )
        elif event == "node_fetch_started":
            _emit(self._logger, event)
        elif event == "node_fetched":
            _emit(
                self._logger,
                event,
                duration_ms=_count(fields.get("duration_ms")),
                node_version=_version(fields.get("node_version")),
            )
        elif event == "node_found":
            _emit(self._logger, event, node_version=_version(fields.get("node_version")))


def relay_line(
    logger: logging.Logger,
    line: str,
    agent_version: str | None,
    records: AgentRecords | None = None,
) -> None:
    """Re-log one line of the agent's output, at INFO or above.

    The prefix keeps an agent line from ever parsing as an ``[agent-event]``
    record, unless it is one of the agent's product events in the record grammar,
    or, with ``records``, one of its startup records (see AgentRecords).
    """
    match = (
        _PRODUCT_EVENT_LINE.fullmatch(line)
        if len(line) <= _PRODUCT_EVENT_MAX_CHARS
        else None
    )
    pairs = [pair.split("=", 1) for pair in match.group(2).split()] if match else []
    fields = dict(pairs)
    # A repeated key stays agent output: the tap rejects one, and a dict would keep only the last.
    if match and len(fields) == len(pairs):
        event = match.group(1)
        if event in PRODUCT_EVENTS:
            fields.pop("agent_version", None)
            _emit(logger, event, **fields, agent_version=agent_version)
            return
        if records is not None and (event in STARTUP_EVENTS or event == _READY_EVENT):
            try:
                records.record(event, fields)
            except Exception:  # noqa: BLE001 - telemetry never breaks the relay
                logger.debug("Could not relay a startup record from the agent.", exc_info=True)
            return
    level = logging.INFO
    try:
        record = json.loads(line)
    except ValueError:
        record = None
    if not isinstance(record, dict):
        record = None
    if record is not None:
        level = _AGENT_LOG_LEVELS.get(
            str(record.get("level", "")).lower(), logging.INFO
        )
    logger.log(level, "[comfy-agent] %s", _encodable(line, logger))
    if records is not None:
        records.output(line)


def _encodable(line: str, logger: logging.Logger | None = None) -> str:
    """line, with any character a stream the logger writes to can't encode escaped.

    On Windows ComfyUI's stdout and stderr are often cp1252 (a redirected or
    piped console), and logging drops a line it can't encode with a
    "--- Logging error ---" traceback: an arrow in an agent message, or a
    username in a path. ComfyUI's logger may write to either stream, so this
    escapes for every stream reached through the logger's handlers, and for
    both stdout and stderr when none of them names a stream.
    """
    for encoding in _log_stream_encodings(logger):
        try:
            line.encode(encoding)
        except UnicodeEncodeError:
            line = line.encode(encoding, "backslashreplace").decode(encoding)
        except LookupError:
            pass
    return line


def _log_stream_encodings(logger: logging.Logger | None) -> list[str]:
    """The encodings of the streams logger's records reach, in handler order."""
    encodings: list[str] = []
    current = logger
    while current is not None:
        for handler in current.handlers:
            encoding = getattr(getattr(handler, "stream", None), "encoding", None)
            if encoding and encoding not in encodings:
                encodings.append(encoding)
        current = current.parent if current.propagate else None
    if not encodings:
        for stream in (sys.stdout, sys.stderr):
            encoding = getattr(stream, "encoding", None)
            if encoding and encoding not in encodings:
                encodings.append(encoding)
    return encodings


def tool_env(
    scripts_dir: str, node: str | None
) -> tuple[dict[str, str], list[str]]:
    """The env pointing the agent at this environment's comfy-cli and the Node
    from the comfy-agent-node wheel, and the packages missing for it. A value
    already in the environment wins.

    Without comfy-cli the agent provisions its own uv, Python and comfy-cli
    (hundreds of MB) before it answers, so a missing one fails the start.

    Node is the official nodejs.org build (OpenJS Foundation-signed), shipped
    in the comfy-agent-node wheel that comfy-agent and comfy-agent-go depend
    on, so nothing is downloaded and run outside pip. Not
    nodejs-wheel-binaries: that package compiles its own node.exe, unsigned and
    different on every release, so Smart App Control blocks it. The agent's own
    first-start Node download stays off.
    """
    environ = os.environ
    env: dict[str, str] = {}
    missing: list[str] = []
    if not environ.get("COMFY_BIN"):
        # comfy-cli-slim first; comfy-agent-go releases before it bring a full comfy-cli (`comfy`).
        exe = ".exe" if os.name == "nt" else ""
        found = [
            path
            for path in (os.path.join(scripts_dir, name + exe) for name in ("comfy-cli-slim", "comfy"))
            if os.path.isfile(path)
        ]
        if found:
            env["COMFY_BIN"] = found[0]
        else:
            missing.append("comfy-cli")
    if not environ.get("AGENT_NODE_BIN") and node is not None and os.path.isfile(node):
        env["AGENT_NODE_BIN"] = node
    if "AGENT_NODE_AUTOINSTALL" not in environ:
        env["AGENT_NODE_AUTOINSTALL"] = "false"
    return env, missing


def _installed_tool_env(node=None) -> tuple[dict[str, str], list[str]]:
    return tool_env(sysconfig.get_path("scripts"), str(node) if node else None)


class _GoFailure(NamedTuple):
    why: str
    binary: tuple | None
    launch_error: bool


def _binary_identity(path) -> tuple | None:
    try:
        st = os.stat(path)
    except OSError:
        return None
    return (str(path), st.st_mtime_ns, st.st_size)


def _default_data_dir() -> str:
    """The base agent dir, derived here because ComfyUI no longer passes one.

    The "agent" system-user dir is deliberately one the userdata API refuses to
    serve -- the agent's session token lives in it."""
    import folder_paths

    return folder_paths.get_system_user_directory("agent")


class AgentHost:
    def __init__(self) -> None:
        # Guards _state only: _handle and _upstream are single references read without it.
        self._lock = threading.Lock()
        self._stopping = threading.Event()
        self._handle = None
        self._thread: threading.Thread | None = None
        self._state = {
            "state": "starting",
            "url": None,
            "reason": None,
            "restarts": 0,
            "max_restarts": MAX_RESTARTS,
        }
        self._logger = logging.getLogger("comfy_agent")
        self._on_change = None
        self._data_dir = ""
        self._owner_lock: int | None = None
        self._upstream: tuple[int, str] | None = None
        self._agent_version = __version__
        self._go_failed: _GoFailure | None = None
        # The current run's startup records; _wait_ready reads its ready summary.
        self._records = AgentRecords(self._logger)

    def start(
        self,
        *,
        comfy_url: str,
        comfy_path: str,
        logger: logging.Logger,
        on_change=None,
    ) -> None:
        """Start supervising the agent and return at once. The host owns its own
        storage: it derives the base agent dir itself (ComfyUI no longer passes
        one), and an agent found already running there is reaped as an orphan."""
        if self._thread is not None:
            return
        self._logger, self._on_change = logger, on_change
        env, missing = _installed_tool_env()
        if missing:
            quote = (lambda arg: subprocess.list2cmdline([arg])) if os.name == "nt" else shlex.quote
            python = quote(sys.executable)
            # ComfyUI's agent_requirements.txt names a bare comfy-agent (Desktop's
            # override needs that), which brings no comfy-cli. The go-nonfree extra
            # at this version adds comfy-agent-go and its pinned comfy-cli-slim.
            pkgs = (
                f"-U -r {quote(os.path.join(comfy_path, 'agent_requirements.txt'))}"
                f" {quote(f'comfy-agent[go-nonfree]=={__version__}')}"
            )
            _emit(
                logger,
                "package_missing",
                missing="comfy_cli_and_node" if len(missing) > 1 else ("comfy_cli" if missing == ["comfy-cli"] else "node"),
            )
            logger.warning(
                f"The local agent needs {' and '.join(missing)}, so it is not started (it would otherwise download them itself). Install them with:\n\t{python} -m pip install {pkgs}"
                + (
                    f"\nor using uv:\n\tuv pip install --python {python} {pkgs}"
                    if shutil.which("uv")
                    else ""
                )
            )
            self._set(state="failed", reason="not_found")
            return
        self._data_dir = self._claim_data_dir(_default_data_dir())
        if self._data_dir is None:
            self._set(state="failed", reason="duplicate")
            return
        self._thread = threading.Thread(
            target=self._supervise,
            args=(env, comfy_url, comfy_path),
            name="comfy-agent-host",
            daemon=True,
        )
        self._thread.start()

    def stop(self, timeout: float = STOP_TIMEOUT_S) -> None:
        """Stop the agent and the supervisor. Safe to call more than once."""
        self._stopping.set()
        # route() stops handing out the port before it can be reused.
        self._upstream = None
        handle = self._handle
        if handle is not None and handle.returncode is None:
            self._logger.info("Stopping the local agent.")
            handle.stop(timeout)
        if self._thread is not None and self._thread is not threading.current_thread():
            # Long enough to see out a spawn in progress (its orphan reap alone takes seconds).
            self._thread.join(timeout + 5)
        # A child spawned during this call that the supervisor may not have stopped yet.
        late = self._handle
        if late is not None and late is not handle and late.returncode is None:
            late.stop(timeout)
        self._release_data_dir()

    def _claim_data_dir(self, base: str) -> str | None:
        """Claim the agent store ``base`` for this ComfyUI install.

        ``base`` is derived from the install itself (folder_paths' agent system-user
        dir, under this install's user directory), so the SAME install always maps to
        the SAME store -- the directory is chosen from the install's identity, never
        from who won a race. The OS lock on ``base/owner.lock`` is only mutual
        exclusion: exactly one host per install supervises the store at a time, so a
        file/history/memory write never collides with another agent's. It is NOT the
        selector of which store this instance adopts -- the old code handed the lock
        winner ``base`` and the loser a ``base``-<port> sibling, and since the lock
        drops on exit, a restart in a different order silently swapped the two
        instances' stores. The lock drops when the owner exits however it exits, so
        the next start reacquires ``base`` cleanly; there is no stale claim to clean
        up. Returns ``base`` on success, or None when another live host on this
        install already holds it (a truly concurrent duplicate, which must not start
        a second agent fighting over the same store)."""
        try:
            os.makedirs(base, exist_ok=True)
            fd = os.open(os.path.join(base, "owner.lock"), os.O_CREAT | os.O_RDWR | getattr(os, "O_NOFOLLOW", 0), 0o600)
        except OSError:
            self._logger.exception("The local agent's data dir could not be opened.")
            return None
        try:
            if os.name == "nt":
                msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
            else:
                fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            os.close(fd)
            self._logger.warning(f"Another ComfyUI host on this install already supervises {base}; this instance will not start a second agent.")
            return None
        self._owner_lock = fd
        return base

    def _release_data_dir(self) -> None:
        if self._owner_lock is not None:
            if os.name == "nt":
                # Windows can hold the region locked past close; unlock first so a
                # quick restart regains the shared dir.
                with contextlib.suppress(OSError):
                    os.lseek(self._owner_lock, 0, os.SEEK_SET)
                    msvcrt.locking(self._owner_lock, msvcrt.LK_UNLCK, 1)
            with contextlib.suppress(OSError):
                os.close(self._owner_lock)
            self._owner_lock = None

    def status(self) -> dict:
        """``{state: starting|ready|failed, url, reason, restarts, max_restarts}``.
        ``url`` is always None: the browser reaches the agent through the subapp
        this host mounts on ComfyUI's origin (see :meth:`register`)."""
        with self._lock:
            return dict(self._state)

    def register(self, app) -> None:
        """Mount the agent's own API routes onto ComfyUI's live aiohttp ``app``.

        This is the v1 contract's one wiring call: ComfyUI hands the host its
        app while it registers routes (before the router freezes), and the host
        mounts a subapp per prefix in ``_ROUTES`` (/api/agent, /api/workflows).
        Each subapp carries the HTTP relay, the WebSocket pump, the fd caps and
        the loopback/same-origin trust boundary -- all of which used to live in
        ComfyUI core and now travel with the wheel, byte-for-byte.

        No agent is running yet: :meth:`start` spawns it later, and the mounted
        routes resolve the upstream port lazily (the job the old ``route()``
        did), answering 503 until the agent is ready. Main thread only."""
        from aiohttp import web
        for prefix in _ROUTES:
            # The bare prefix (e.g. /api/workflows, with no trailing path) is a
            # route on the app itself: a prefixed subapp only matches the prefix
            # followed by "/...", so it can't catch the prefix on its own. It is
            # added before the subapp so it wins for the exact path.
            app.router.add_route("*", prefix, self._proxy)
            sub = web.Application()
            sub.router.add_route("*", "/{tail:.*}", self._proxy)
            app.add_subapp(prefix, sub)

    def _resolve(self, path: str) -> tuple[str | None, dict[str, str]] | None:
        """Where a request for ``path`` (with its query) should be forwarded,
        and the headers to add; None if the agent doesn't serve the path, and
        ``(None, {})`` if it does but isn't ready (restarting or failed).

        Carries the path-traversal fence and the lazy upstream resolution the
        old v1 ``route()`` method held; now an internal detail of :meth:`_proxy`
        rather than something ComfyUI calls."""
        if not any(
            path == r or path.startswith((r + "/", r + "?")) for r in _ROUTES
        ):
            return None
        segments = urllib.parse.unquote(path.split("?", 1)[0]).split("/")
        if "." in segments or ".." in segments:
            return None
        upstream, handle = self._upstream, self._handle
        if upstream is None or handle is None or handle.returncode is not None:
            return None, {}
        port, token = upstream
        return f"http://127.0.0.1:{port}{path[len('/api') :]}", {_SESSION_HEADER: token}

    async def _proxy(self, request: web.Request):
        """Forward a request the agent claims to it, HTTP or WebSocket.

        The body is the core proxy_middleware's, moved verbatim: the only
        changes are that the target comes from :meth:`_resolve` (the host's own
        resolver) and readiness from :meth:`status` instead of ComfyUI's
        feature flag, and that an unclaimed sub-path (a traversal escape) is a
        plain 404 here rather than a fall-through to ComfyUI's own router."""
        global _open_websockets, _open_requests
        from aiohttp import web
        from multidict import CIMultiDict
        target = None
        try:
            target = self._resolve(request.path_qs)
        except Exception as e:
            # repr: the path is URL-decoded and may come from another machine, so
            # it must not be able to start a line in the log Desktop reads.
            _log_once(f"route:{type(e).__name__}:{e}", f"The local agent could not route {request.path!r}.", e)
        if target is None:  # a sub-path the agent doesn't claim: ComfyUI's own 404
            return web.Response(status=404)
        # The session added here is the agent's own credential: only this machine,
        # by a loopback name, and no other site's page may use it.
        if not _from_this_machine(request):
            return web.json_response(_refusal(request), status=403)
        url, headers = target
        status = self.status()
        if status["state"] == "failed":  # for good: retrying won't help
            return web.Response(status=503, text=f"the local agent is not available: {status.get('reason')}")
        if url is None:  # starting or restarting
            return web.Response(status=503, headers={"Retry-After": "2"}, text="the local agent is not ready")
        if not _is_loopback_url(url):  # the session and the page's credentials must not leave this machine
            _log_once("target", f"The local agent asked ComfyUI to forward to {url!r}, which is not on this machine; refused.")
            return web.Response(status=502, text="the local agent's address is not on this machine")
        # Origin was checked above; the agent would refuse an https one.
        forward = CIMultiDict((k, v) for k, v in request.headers.items() if k.lower() not in _HOP_HEADERS and k.lower() != "origin")
        for k, v in headers.items():
            forward[k] = v  # replaces any the page sent
        if request.headers.get("Upgrade", "").lower() == "websocket":
            if _open_websockets >= MAX_PROXIED_WEBSOCKETS:
                return web.Response(status=503, headers={"Retry-After": "5"}, text="too many open connections to the local agent")
            _open_websockets += 1  # reserved before the handshake, so concurrent ones can't overshoot
            try:
                return await _proxy_websocket(request, url, forward)
            finally:
                _open_websockets -= 1
        if _open_requests >= MAX_PROXIED_REQUESTS:
            return web.Response(status=503, headers={"Retry-After": "1"}, text="too many open requests to the local agent")
        _open_requests += 1
        try:
            return await _proxy_http(request, url, forward)
        finally:
            _open_requests -= 1

    def _set(self, **fields) -> None:
        with self._lock:
            changed = any(self._state.get(k) != v for k, v in fields.items())
            self._state.update(fields)
        if changed and self._on_change is not None:
            try:
                self._on_change()
            except Exception:
                self._logger.exception("The agent status callback failed.")

    def _supervise(self, env: dict[str, str], comfy_url: str, comfy_path: str) -> None:
        # Pinned so the URL route() hands out is the address the agent listens on.
        env = {**env, "AGENT_BIND_ADDR": "127.0.0.1", "AGENT_RUN_MODE_ENABLED": "true"}
        restarts = 0
        attempt = 0
        while not self._stopping.is_set():
            started = time.monotonic()
            ready_at = None
            attempt += 1
            # The agent refuses a token shorter than 32 characters.
            token = secrets.token_urlsafe(32)
            backend = None
            records = self._records = AgentRecords(self._logger)
            try:
                backend = self._resolve_backend()
                if self._stopping.is_set():
                    break
                self._agent_version = backend.version
                _emit(
                    self._logger,
                    "agent_starting",
                    agent_version=backend.version,
                    attempt=attempt,
                    **_platform_fields(),
                )
                handle = _shim.start(
                    self._data_dir,
                    comfy_url,
                    comfy_path,
                    env={**env, **_installed_tool_env(backend.node)[0], "AGENT_SESSION_TOKEN": token},
                    on_output=lambda line, records=records, v=backend.version: relay_line(
                        self._logger, line, v, records
                    ),
                    backend=backend,
                )
            except Exception as e:  # noqa: BLE001 - every start failure disables the agent, never ComfyUI
                if backend is None:
                    _emit(self._logger, "agent_starting", agent_version=__version__, attempt=attempt, **_platform_fields())
                if self._demote_go(backend, f"it could not be started: {e}", launch_error=True):
                    _emit(self._logger, "agent_error", reason=e.reason if isinstance(e, _shim.StartError) else "spawn_failed")
                    continue
                reason = e.reason if isinstance(e, _shim.StartError) else "spawn_failed"
                self._logger.error(f"The local agent could not be started: {e}")
                _emit(self._logger, "agent_error", reason=reason)
                self._set(state="failed", url=None, reason=reason)
                return
            for pid in handle.reaped:
                self._logger.info(
                    f"Stopped a local agent (pid {pid}) left running by an earlier ComfyUI."
                )
            if handle.reaped:
                _emit(self._logger, "agent_orphans_stopped", count=len(handle.reaped))
            self._handle = handle
            # stop() may have run before the handle was visible to it.
            if self._stopping.is_set():
                handle.stop(STOP_TIMEOUT_S)
            elif self._wait_ready(handle, started):
                ready_at = time.monotonic()
                self._upstream = (handle.port, token)
                if self._stopping.is_set():
                    self._upstream = None
                self._set(
                    state="ready",
                    url=None,
                    reason=None,
                )
            elif handle.returncode is None:
                handle.stop(STOP_TIMEOUT_S)
            code = handle.wait()
            self._upstream = None
            _emit(
                self._logger,
                "agent_exited",
                code=code,
                uptime_ms=int((time.monotonic() - started) * 1000),
                ready=str(ready_at is not None).lower(),
                crash=records.crash or "none",
            )
            if self._stopping.is_set():
                break
            if ready_at is None and not self._demote_go(backend, f"it exited with code {code} before it was ready"):
                self._clear_go_failure_if_reproduced(backend)
            self._logger.warning(
                f"The local agent exited unexpectedly with code {code}."
            )
            stable = ready_at is not None and time.monotonic() - ready_at >= STABLE_S
            restarts = 0 if stable else restarts + 1
            if restarts > MAX_RESTARTS:
                self._logger.error(
                    f"The local agent exited {restarts} times in a row; not restarting it."
                )
                _emit(self._logger, "agent_error", reason="crashed")
                self._set(
                    state="failed", url=None, reason="crashed", restarts=MAX_RESTARTS
                )
                return
            self._set(state="starting", url=None, reason="crashed", restarts=restarts)
            if self._stopping.wait(2 ** (restarts - 1) if restarts else 1):
                break
        self._set(state="failed", url=None, reason="stopped")

    def _demote_go(self, backend, why: str, *, launch_error: bool = False) -> bool:
        if backend is None or backend.name != "comfy-agent-go" or self._go_failed or _shim.backend_mode()[1] != "auto":
            return False
        self._go_failed = _GoFailure(why, _binary_identity(backend.binary), launch_error)
        self._logger.warning(f"comfy-agent-go {backend.version} failed: {why}; the bundled agent runs until comfy-agent-go changes.")
        return True

    def _clear_go_failure_if_reproduced(self, backend) -> None:
        if backend is not None and backend.name == "bundled" and self._go_failed and not self._go_failed.launch_error:
            self._go_failed = None
            self._logger.info("The bundled agent failed to get ready too, so comfy-agent-go is tried again on the next start.")

    def _resolve_backend(self) -> _shim.Backend:
        backend, skipped = _shim.resolve_backend()
        if backend.name == "comfy-agent-go" and self._go_failed:
            if _binary_identity(backend.binary) == self._go_failed.binary:
                backend, skipped = _shim.resolve_backend(self._go_failed.why)
            else:
                self._go_failed = None
                self._logger.info("comfy-agent-go has changed since it failed; trying it again.")
        if skipped:
            self._logger.warning(f"{skipped}; using the agent bundled with comfy-agent." if backend.name == "bundled" else f"{skipped}.")
        if backend.name == "comfy-agent-go":
            self._logger.info(f"The local agent runs comfy-agent-go {backend.version} ({backend.binary}).")
        return backend

    def _wait_ready(self, handle, started: float) -> bool:
        waits = 0
        while True:
            try:
                handle.wait_ready(WAITING_INTERVAL_S)
            except Exception as e:  # noqa: BLE001 - classified by its reason below
                if self._stopping.is_set():
                    return False
                reason = e.reason if isinstance(e, _shim.StartError) else "unknown"
                if reason == "timeout":
                    # Keep the agent: a slow first start is only saved if it runs to the end.
                    if waits == 0:
                        self._logger.warning(
                            f"The local agent is not ready after {int(WAITING_INTERVAL_S)}s; still waiting for it."
                        )
                    if waits < WAITING_EVENTS_MAX:
                        _emit(
                            self._logger,
                            "agent_waiting",
                            duration_ms=int((time.monotonic() - started) * 1000),
                        )
                        waits += 1
                    continue
                self._logger.warning(f"The local agent did not become ready: {e}")
                _emit(
                    self._logger,
                    "health_check_failed",
                    reason=reason or "unknown",
                )
                return False
            # Ready, but stop() was already called: never report it started.
            if self._stopping.is_set():
                return False
            _emit(
                self._logger,
                "agent_started",
                duration_ms=int((time.monotonic() - started) * 1000),
                agent_version=self._agent_version,
                **self._records.ready_fields,
            )
            self._logger.info(
                f"Local agent ready on 127.0.0.1:{handle.port} (pid {handle.pid})."
            )
            return True
