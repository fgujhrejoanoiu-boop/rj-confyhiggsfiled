# SPDX-License-Identifier: MIT
# Copyright (c) Comfy Org
#
# The comfy-agent shim: it finds the bundled Go binary, starts it, waits for it
# to report ready, and stops it, cleaning up an orphan it left. It parses no
# workflows, makes no model calls, and holds no key, so that it can be MIT while
# the binary it launches keeps its own, independent license (see the "Why is the
# shim separate?" FAQ in PRD: Local agent distribution).
"""Launch the bundled comfy-agent binary.

Console entry points (declared in pyproject.toml):
    comfy-agent            -> main()  (start the agent, or `--version`)

The binary is shipped inside this wheel under comfy_agent/_bin/, one wheel per
platform. The JavaScript document host is bundled beside it (_bin/dochost); the
official Node runtime that runs it comes from the comfy-agent-node wheel, a
dependency with a package release bound to the Node pin (bundled_node). The SPDX header above covers
this shim only -- it is not a statement about _bin/, whose contents carry
their own licenses, and reconciling that with the distribution metadata is an
open packaging decision on BE-11353. Do not infer that answer from here.
"""

from __future__ import annotations

import contextlib
import http.client
import importlib
import importlib.metadata
import importlib.util
import json
import os
import platform
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from threading import Lock, Thread
from typing import NamedTuple

try:
    from ._version import __version__
except Exception:  # pragma: no cover - _version.py is written at build time
    __version__ = "0.0.0+unknown"

# Health probe budget: the binary prints its readiness line (with the real
# listener port) on stdout and answers /health once its listener and ComfyUI
# probe are settled.
#
# It must cover the binary's own pre-serve wait for ComfyUI (app.Run waits up
# to ten minutes for object_info on a first run, objectInfoStartWait, and 5s
# once a catalog has been saved). At 60s a first start alongside a booting
# ComfyUI — a machine that starts both, or a ComfyUI slowed by many custom
# nodes — was reported unhealthy and the agent killed, which is the moment a
# user most wants it running. The budget is therefore the binary's worst case
# plus a margin for the listener itself; a hang past it is a real failure.
_HEALTH_TIMEOUT_S = 660.0
_HEALTH_POLL_S = 0.25
# Per-request ceiling for one /health call, so a port that accepts and then says
# nothing cannot hold a probe open.
_HEALTH_REQUEST_S = 2.0
# How long stop() still waits after SIGKILL before it gives up and says so. A
# process that outlives SIGKILL is in uninterruptible I/O, and no amount of
# waiting here helps: the only thing a longer wait changes is how long the
# launcher's shutdown is held hostage to it.
_STOP_KILL_GRACE_S = 5.0

# /health is ALWAYS loopback, so it must never go through a proxy. The default
# opener builds a ProxyHandler from the environment, and a host with HTTP_PROXY
# set and no_proxy not covering 127.0.0.1 would send the probe to the proxy:
# either the agent never looks ready, or an unrelated 2xx from the proxy makes a
# dead agent look ready. An explicitly empty ProxyHandler is the only way to opt
# out per-request.
_LOOPBACK = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def _health_ok(host: str, port: int, timeout: float) -> bool:
    """True if /health on this loopback port answers 2xx within ``timeout``."""
    url = f"http://{host}:{port}/health"
    try:
        with _LOOPBACK.open(url, timeout=max(0.05, timeout)) as resp:  # noqa: S310 (loopback only)
            return 200 <= resp.status < 300
    except (urllib.error.URLError, http.client.HTTPException, ConnectionError, OSError):
        return False


# Maps Python's platform names to the GOARCH the wheel was built for, so an
# Intel Python on Apple silicon (which would pull the x86_64 wheel) fails with a
# clear message instead of "exec format error".
_ARCH_ALIASES = {
    "x86_64": "amd64",
    "amd64": "amd64",
    "arm64": "arm64",
    "aarch64": "arm64",
}


def _binary_path() -> Path:
    """Return the path to the bundled binary, or raise if it is missing."""
    name = "comfy-agent.exe" if os.name == "nt" else "comfy-agent"
    p = Path(__file__).resolve().parent / "_bin" / name
    if not p.exists():
        raise SystemExit(
            f"comfy-agent: bundled binary not found at {p}. The wheel is "
            "corrupt or was built for another platform; reinstall with "
            "`pip install --force-reinstall comfy-agent`."
        )
    return p


def bundled_node() -> Path | None:
    """The official Node.js build for the document host, from the installed
    comfy-agent-node distribution (a dependency of this wheel), or None when it
    is missing (a development build, or an install made with --no-deps).

    Found through that distribution's file list, never by importing a
    comfy_agent_node module: one elsewhere on sys.path is never run."""
    name = "node.exe" if os.name == "nt" else "node"
    try:
        dist = importlib.metadata.distribution("comfy-agent-node")
    except importlib.metadata.PackageNotFoundError:
        return None
    for f in dist.files or ():
        if f.as_posix() == "comfy_agent_node/_bin/" + name:
            p = Path(dist.locate_file(f))
            return p if p.is_file() else None
    return None


def _check_arch() -> None:
    """Refuse a wheel whose binary does not match the running CPU.

    A universal-2 or emulated interpreter can install the wrong-arch wheel; the
    binary would then fail to exec with an opaque OS error. Catch it here. The
    target arch is stamped into _buildinfo.py by build-wheel.sh (and force-
    included in the wheel via pyproject artifacts).
    """
    try:
        from ._buildinfo import GOARCH as want  # written at build time
    except Exception:
        return  # older/dev wheel with no build info: skip the guard
    have = _ARCH_ALIASES.get(platform.machine().lower())
    if have and want and have != want:
        raise SystemExit(
            f"comfy-agent: this wheel targets {want} but the running Python is "
            f"{have} ({platform.machine()}). Install under a native "
            f"{have} Python, e.g. reinstall with `pip install --force-reinstall "
            "--no-cache-dir comfy-agent`."
        )



GO_LAUNCH_ABI = 1
_GO_VERSION_TIMEOUT_S = 60.0
_go_probes: dict[tuple[str, int, int], tuple[int, str]] = {}


class Backend(NamedTuple):

    name: str
    binary: Path
    node: Path | None
    version: str


class _GoUnusable(Exception):
    def __init__(self, message: str, *, absent: bool = False):
        super().__init__(message)
        self.absent = absent


def _go_backend() -> Backend:
    """comfy-agent-go's binary, or _GoUnusable saying why it can't run here.

    Every check is about this machine and this shim, not the release: a wheel
    for another CPU, a contract this shim doesn't speak, or a binary that is
    missing or reports a different version than its package (a half-upgraded
    or hand-replaced install) is passed over, so a bad comfy-agent-go can only
    ever cost the preference, never the start."""
    try:
        return _probe_go_backend()
    except _GoUnusable:
        raise
    except (Exception, SystemExit) as exc:  # noqa: BLE001 - a broken install is a reason, not a crash
        raise _GoUnusable(f"probing it failed: {exc!r}") from exc


def _probe_go_backend() -> Backend:
    # Re-read from disk on every start: a long-running ComfyUI may have seen it upgraded or removed.
    for name in [m for m in sys.modules if m == "comfy_agent_go" or m.startswith("comfy_agent_go.")]:
        del sys.modules[name]
    importlib.invalidate_caches()
    spec = importlib.util.find_spec("comfy_agent_go")
    if spec is None:
        raise _GoUnusable("not installed", absent=True)
    owned = _distribution_files()
    if spec.origin is None or Path(spec.origin).resolve() not in owned:
        raise _GoUnusable(f"the comfy_agent_go found at {spec.origin} is not the installed comfy-agent-go distribution's")
    try:
        go = importlib.import_module("comfy_agent_go")
    except (Exception, SystemExit) as exc:  # noqa: BLE001
        raise _GoUnusable(f"it could not be imported: {exc!r}") from exc
    abi = getattr(go, "LAUNCH_ABI", None)
    if abi != GO_LAUNCH_ABI:
        raise _GoUnusable(f"it speaks launch contract {abi!r}, this comfy-agent speaks {GO_LAUNCH_ABI}")
    want = getattr(go, "GOARCH", None)
    have = _ARCH_ALIASES.get(platform.machine().lower())
    if not want or (have and want != have):
        raise _GoUnusable(f"it was built for {want}, this Python runs on {platform.machine()}")
    want_os = getattr(go, "GOOS", None)
    have_os = {"win32": "windows", "darwin": "darwin"}.get(sys.platform, "linux" if sys.platform.startswith("linux") else sys.platform)
    if want_os != have_os:
        raise _GoUnusable(f"it was built for {want_os}, this machine runs {have_os}")
    version = str(getattr(go, "__version__", ""))
    try:
        binary = Path(go.binary_path())
        node = go.node_path()
    except Exception as exc:  # noqa: BLE001
        raise _GoUnusable(f"it does not say where its binary is: {exc!r}") from exc
    if not binary.is_file() or not os.access(binary, os.X_OK):
        raise _GoUnusable(f"its binary {binary} is missing or not executable")
    if binary.resolve() not in owned:
        raise _GoUnusable(f"its binary {binary} is not a file of the installed comfy-agent-go distribution")
    # The host and console preserve an explicit override in the child's env.
    # Validate that same candidate, even if the carrier also has a good Node.
    node = os.environ.get("AGENT_NODE_BIN") or node
    if not _usable_node(node):
        raise _GoUnusable("its Node runtime is missing or unusable (including AGENT_NODE_BIN)")
    returncode, got = _probe_version(binary)
    if returncode != 0:
        raise _GoUnusable(f"its binary {binary} exited {returncode} on --version")
    if not version or got != version:
        raise _GoUnusable(f"its binary reports version {got!r}, its package is {version!r}")
    older = _older_than(version, __version__)
    if older is None:
        raise _GoUnusable(f"its version {version!r} can't be compared with comfy-agent {__version__!r}")
    if older:
        raise _GoUnusable(f"it is version {version}, older than comfy-agent {__version__}, whose bundled agent may carry fixes it lacks")
    return Backend("comfy-agent-go", binary, Path(node), version)


def _distribution_files() -> set[Path]:
    """Every file the installed comfy-agent-go distribution records, resolved.
    A comfy_agent_go elsewhere on sys.path (a folder in ComfyUI's root, a custom
    node's path entry) is not one of them, so it is never imported or run."""
    try:
        dist = importlib.metadata.distribution("comfy-agent-go")
    except importlib.metadata.PackageNotFoundError:
        return set()
    return {Path(dist.locate_file(f)).resolve() for f in dist.files or ()}


def _probe_version(binary: Path) -> tuple[int, str]:
    st = binary.stat()
    key = (str(binary), st.st_mtime_ns, st.st_size)
    if key not in _go_probes:
        try:
            probe = subprocess.run(  # noqa: S603 (comfy-agent-go's own binary)
                [str(binary), "--version"], capture_output=True, text=True, encoding="utf-8", errors="replace",
                timeout=_GO_VERSION_TIMEOUT_S,
            )
        except (OSError, subprocess.SubprocessError) as exc:
            raise _GoUnusable(f"its binary {binary} does not run here: {exc}") from exc
        _go_probes[key] = (probe.returncode, probe.stdout.strip())
    return _go_probes[key]


# PEP 440 ordering without a runtime dependency (the shim remains stdlib-only).
# Accept the project's three-part release numbers and the standard normalized
# pre/post/dev/local spellings. Other release shapes fail closed, not by guess.
_VERSION = re.compile(
    r"v?(?P<release>[0-9]+\.[0-9]+\.[0-9]+)"
    r"(?:[-_.]?(?P<pre>alpha|beta|preview|pre|rc|a|b|c)[-_.]?(?P<pre_n>[0-9]*))?"
    r"(?:(?:-(?P<post_n1>[0-9]+))|(?:[-_.]?(?P<post>post|rev|r)[-_.]?(?P<post_n2>[0-9]*)))?"
    r"(?:[-_.]?(?P<dev>dev)[-_.]?(?P<dev_n>[0-9]*))?"
    r"(?:\+(?P<local>[a-z0-9]+(?:[-_.][a-z0-9]+)*))?",
    re.IGNORECASE | re.ASCII,
)


def _version_key(version: str):
    """PEP 440 key for three-part releases; None outside the supported grammar.

    See packaging/README.md. Exact binary/package identity is checked separately
    and is deliberately not normalized by this ordering key.
    """
    m = _VERSION.fullmatch(version.strip())
    if m is None:
        return None
    pre = m["pre"]
    post = m["post"] is not None or m["post_n1"] is not None
    dev = m["dev"] is not None
    # A dev-only release precedes alpha; dev of a post-release follows final.
    pre_key = (-1, 0) if dev and not pre and not post else (3, 0)
    if pre:
        phase = {"a": 0, "alpha": 0, "b": 1, "beta": 1,
                 "c": 2, "rc": 2, "pre": 2, "preview": 2}[pre.lower()]
        pre_key = (phase, int(m["pre_n"] or 0))
    post_key = (1, int(m["post_n1"] or m["post_n2"] or 0)) if post else (0, 0)
    dev_key = (0, int(m["dev_n"] or 0)) if dev else (1, 0)
    local = tuple(
        (1, int(part), "") if part.isdigit() else (0, 0, part.lower())
        for part in re.split(r"[-_.]", m["local"] or "") if part
    )
    return (tuple(int(n) for n in m["release"].split(".")), pre_key, post_key, dev_key, local)


# The native doc host's probe (internal/dochost/launch.go probeNode): same
# timeout, same `^v(\d+)\.(\d+)\.(\d+)` start-anchored match, same floor. The
# match is deliberately NOT end-anchored there, so rc, nightly and vendor-
# suffixed builds ("v22.0.0-rc.1") run natively; refusing them here would pass
# over a carrier the agent itself starts fine.
_NODE_VERSION_TIMEOUT_S = 10.0
_NODE_VERSION = re.compile(r"v([0-9]+)\.([0-9]+)\.([0-9]+)", re.ASCII)
_MIN_NODE_MAJOR = 20


def _usable_node(node) -> bool:
    """Probe the same Node 20+ contract as dochost, without fetching or setup.

    Windows executable usability is decided by CreateProcess, not POSIX mode
    bits. Probe every selection so permission changes cannot outlive a cache.
    Output and OS errors stay private: neither can carry arbitrary log content.
    """
    if not node or not Path(node).is_file():
        return False
    if os.name != "nt" and not os.access(node, os.X_OK):
        return False
    try:
        result = subprocess.run(
            # Match native exec: preserve symlink names, relative paths and PATH lookup.
            [str(node), "--version"], capture_output=True,
            text=True, encoding="utf-8", errors="replace", timeout=_NODE_VERSION_TIMEOUT_S,
        )
    except (OSError, subprocess.SubprocessError):
        return False
    version = _NODE_VERSION.match(result.stdout.strip())
    return result.returncode == 0 and version is not None and int(version[1]) >= _MIN_NODE_MAJOR


def _older_than(version: str, floor: str) -> bool | None:
    a, b = _version_key(version), _version_key(floor)
    return None if a is None or b is None else a < b


def backend_mode() -> tuple[str, str]:
    raw = os.environ.get("COMFY_AGENT_BACKEND", "").strip().lower() or "auto"
    return raw, raw if raw in ("auto", "go", "bundled") else "bundled"


def resolve_backend(go_failed: str | None = None) -> tuple[Backend, str | None]:
    """The agent a start runs, and why comfy-agent-go was passed over (None when
    it is used or not installed).

    comfy-agent-go wins when it is installed and usable here; otherwise the
    binary bundled in this wheel runs, exactly as before comfy-agent-go existed.
    COMFY_AGENT_BACKEND=bundled skips comfy-agent-go, =go refuses to fall back,
    and any other value is read as bundled. ``go_failed`` is why comfy-agent-go
    already failed to start in this process; in auto mode it is then passed over.
    Failures raise :class:`StartError` with the launcher's reason vocabulary."""
    raw, mode = backend_mode()
    skipped = None if raw == mode else f"COMFY_AGENT_BACKEND={raw!r} is not auto, go or bundled, so it is read as bundled"
    if mode == "auto" and go_failed:
        skipped = f"comfy-agent-go is installed but not used: {go_failed}"
    elif mode != "bundled":
        try:
            return _go_backend(), skipped
        except _GoUnusable as exc:
            if mode == "go":
                raise StartError("not_found", f"COMFY_AGENT_BACKEND=go, but comfy-agent-go can't be used: {exc}") from exc
            if not exc.absent:
                skipped = f"comfy-agent-go is installed but not used: {exc}"
    try:
        _check_arch()
    except SystemExit as exc:
        raise StartError("unsupported_platform", str(exc) + (f" ({skipped})" if skipped else "")) from exc
    try:
        binary = _binary_path()
    except SystemExit as exc:
        raise StartError("not_found", str(exc) + (f" ({skipped})" if skipped else "")) from exc
    return Backend("bundled", binary, bundled_node(), __version__), skipped


def _wait_healthy(ready: list[int], proc) -> None:
    host = os.environ.get("AGENT_HEALTH_HOST", "127.0.0.1")
    deadline = time.monotonic() + _HEALTH_TIMEOUT_S
    while time.monotonic() < deadline:
        if proc.poll() is not None:
            raise SystemExit(
                f"comfy-agent: the agent exited during startup "
                f"(code {proc.returncode}). See its logs above."
            )
        if ready and _health_ok(host, ready[0], _HEALTH_REQUEST_S):
            return
        time.sleep(_HEALTH_POLL_S)
    raise SystemExit(
        f"comfy-agent: the agent did not become healthy within "
        f"{int(_HEALTH_TIMEOUT_S)}s. If ComfyUI is still starting, let it "
        f"finish and run comfy-agent again."
    )


class StartError(RuntimeError):
    """A launcher-facing failure with the closed reason vocabulary Core uses."""

    def __init__(self, reason: str, message: str):
        super().__init__(message)
        self.reason = reason


def _ready_port(line: str) -> int | None:
    if not line.startswith('{"agent_ready"'):
        return None
    try:
        doc = json.loads(line)
    except ValueError:
        return None
    port = doc.get("port") if isinstance(doc, dict) and doc.get("agent_ready") == 1 else None
    return port if type(port) is int and 0 < port < 65536 else None


def _catch_ready(ready: list[int], relay):

    def line(text: str) -> None:
        if not ready:
            found = _ready_port(text)
            if found is not None:
                ready.append(found)
                return
        relay(text)

    return line


_JOB_KILL_ON_CLOSE = 0x2000
_JOB_BREAKAWAY_OK = 0x800  # comfy-cli's detached workers ask to break away (as from runner/procgroup_windows.go's job)
_JOB_EXTENDED_LIMIT_INFORMATION = 9


def _kill_on_close_job(proc):
    """On Windows, ends the agent with this process however it ends (Windows has no reap); keep the returned job handle open."""
    if os.name != "nt":
        return None
    import ctypes
    from ctypes import wintypes

    class Basic(ctypes.Structure):
        _fields_ = [
            ("PerProcessUserTimeLimit", ctypes.c_int64),
            ("PerJobUserTimeLimit", ctypes.c_int64),
            ("LimitFlags", wintypes.DWORD),
            ("MinimumWorkingSetSize", ctypes.c_size_t),
            ("MaximumWorkingSetSize", ctypes.c_size_t),
            ("ActiveProcessLimit", wintypes.DWORD),
            ("Affinity", ctypes.c_size_t),
            ("PriorityClass", wintypes.DWORD),
            ("SchedulingClass", wintypes.DWORD),
        ]

    class Extended(ctypes.Structure):
        _fields_ = [
            ("BasicLimitInformation", Basic),
            ("IoInfo", ctypes.c_uint64 * 6),
            ("ProcessMemoryLimit", ctypes.c_size_t),
            ("JobMemoryLimit", ctypes.c_size_t),
            ("PeakProcessMemoryUsed", ctypes.c_size_t),
            ("PeakJobMemoryUsed", ctypes.c_size_t),
        ]

    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.CreateJobObjectW.restype = wintypes.HANDLE
    kernel32.SetInformationJobObject.argtypes = [wintypes.HANDLE, ctypes.c_int, ctypes.c_void_p, wintypes.DWORD]
    kernel32.AssignProcessToJobObject.argtypes = [wintypes.HANDLE, wintypes.HANDLE]
    job = kernel32.CreateJobObjectW(None, None)
    if not job:
        return None
    info = Extended()
    info.BasicLimitInformation.LimitFlags = _JOB_KILL_ON_CLOSE | _JOB_BREAKAWAY_OK
    if not (
        kernel32.SetInformationJobObject(job, _JOB_EXTENDED_LIMIT_INFORMATION, ctypes.byref(info), ctypes.sizeof(info))
        and kernel32.AssignProcessToJobObject(job, int(proc._handle))
    ):
        _close_handle(job)
        return None
    return job


def _close_handle(handle) -> None:
    import ctypes

    ctypes.WinDLL("kernel32").CloseHandle(ctypes.c_void_p(handle))


class AgentHandle:
    """Process handle returned by :func:`start` to an embedding launcher."""

    def __init__(
        self,
        proc,
        readers: tuple[Thread, ...],
        reaped: tuple[int, ...] = (),
        ready: list[int] | None = None,
        job=None,
    ):
        self._proc = proc
        self._ready = ready if ready is not None else []
        self._job = job
        self._job_lock = Lock()
        self._readers = readers
        # Agents this start had to stop before it could take the data dir; see
        # _reap_stale_agent. Empty is the normal case and means nothing was
        # orphaned, NOT that reaping is unimplemented.
        self.reaped: tuple[int, ...] = reaped
        self.port = 0

    @property
    def pid(self) -> int:
        return self._proc.pid

    @property
    def returncode(self) -> int | None:
        return self._proc.poll()

    def wait_ready(self, timeout: float) -> None:
        """Wait about ``timeout`` seconds (plus at most one /health request)
        without terminating a slow start."""
        host = "127.0.0.1"
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            self._raise_if_exited()
            port = self._ready[0] if self._ready else None
            if port and _health_ok(host, port, _HEALTH_REQUEST_S):
                self.port = port
                return
            time.sleep(min(_HEALTH_POLL_S, max(0, deadline - time.monotonic())))
        # The loop can be left by a child that died inside its last sleep or
        # health request. Reporting that as `timeout` tells the launcher to keep
        # waiting on a process that is already gone, so check once more here.
        self._raise_if_exited()
        raise StartError("timeout", f"the agent did not become healthy within {timeout:g}s")

    def _raise_if_exited(self) -> None:
        code = self._proc.poll()
        if code is not None:
            raise StartError("crashed", f"the agent exited during startup (code {code})")

    def wait(self, timeout: float | None = None) -> int:
        try:
            return self._proc.wait(timeout=timeout)
        finally:
            if self._proc.poll() is not None:
                with self._job_lock:
                    job, self._job = self._job, None
                if job is not None:
                    _close_handle(job)
            for reader in self._readers:
                reader.join(timeout=1)

    def stop(self, timeout: float = 10.0) -> int | None:
        """Stop the agent; return its exit code, or ``None`` if it outlived the
        whole budget.

        Every wait here is bounded because ComfyUI's shutdown waits on it:
        AgentHost.stop() runs from ComfyUI's exit path, and an unbounded wait
        there hangs ComfyUI rather than the agent. A caller that genuinely
        wants to block for the exit code has :meth:`wait`.
        """
        if self._proc.poll() is None:
            self._proc.terminate()
            try:
                # Wait on the PROCESS here, not on wait(): wait() joins the
                # reader threads, which would spend their join budget before
                # the escalation below and can be sitting inside the launcher's
                # own callback. Readers are joined once, after the child is
                # actually gone.
                self._proc.wait(timeout=timeout)
            except subprocess.TimeoutExpired:
                self._proc.kill()
                with contextlib.suppress(subprocess.TimeoutExpired):
                    self._proc.wait(timeout=_STOP_KILL_GRACE_S)
        with contextlib.suppress(subprocess.TimeoutExpired):
            return self.wait(timeout=_STOP_KILL_GRACE_S)
        return None


def _relay_lines(stream, on_output, serialize) -> None:
    """Drain one of the child's streams into ``on_output``, line by line.

    The callback belongs to the launcher, so it is both serialized across the
    two reader threads and isolated per line. Isolation is the load-bearing
    part: if a raising callback ended this loop, the ``finally`` would close
    our end of the pipe, and the child's next write to fd 1 or 2 would take a
    SIGPIPE the Go runtime turns into an exit. A logging failure in the
    launcher must not be able to kill the agent, so a bad line is dropped and
    the drain continues.
    """
    try:
        for line in iter(stream.readline, ""):
            text = line.rstrip("\r\n")
            with serialize:
                with contextlib.suppress(Exception):  # the launcher's callback
                    on_output(text)
    finally:
        with contextlib.suppress(OSError):
            stream.close()


# Core asks start() to report the agents it had to stop (AgentHandle.reaped).
# That exists because the agent takes an EXCLUSIVE, non-blocking lock on its
# data dir before it touches anything inside it (localstore.Open on agent.lock),
# and nothing ties its lifetime to its launcher on any platform: a SIGKILL, a
# crash or a failed tree kill leaves an agent holding that lock, and every later
# start then exits immediately with "agent data directory is in use". Without a
# reap, one orphan breaks `--enable-agent` until the user finds the process.
#
# Killing a process whose pid came out of a file is only defensible with proof,
# so this acts on three corroborating signals and never on fewer:
#
#   1. agent.lock is held -> SOME agent owns this data dir;
#   2. agent.json names pid P and port Q -> the agent writes its own getpid()
#      there only after taking the lock, and deletes the file while starting up,
#      so a record that exists belongs to the current lock holder;
#   3. Q answers /health -> P's listener is live, not a recycled pid.
#
# Anything less, any error, or any platform with no interoperable lock probe
# reaps nothing: a missed orphan is a start failure the launcher already
# reports, while a wrong kill is somebody else's process. For the same reason
# only SIGTERM is sent, never an escalation, and a pid is reported as reaped
# only once the lock is observably free again.
#
# The budget below is spent only when an orphan is actually there, and it has to
# fit inside AgentHost.stop()'s join of the thread start() runs on. A reap that
# releases the lock later than this is simply not claimed; the agent is still
# going down and the next start succeeds.
#
# Only start() reaps. `comfy-agent` run by hand (_run) must never kill an agent
# the user started somewhere else.
_LOCK_FILE = "agent.lock"
_REAP_HEALTH_TIMEOUT_S = 1.0
_REAP_RELEASE_S = 3.0


def _lock_is_held(data_dir: Path) -> bool | None:
    """True if another process holds the data-dir lock, None if unknowable."""
    import errno

    path = data_dir / _LOCK_FILE
    if not path.is_file():
        return False
    try:
        import fcntl  # POSIX only; Windows has no interoperable probe from here
    except ImportError:
        return None
    try:
        fd = os.open(path, os.O_RDWR)
    except OSError:
        return None
    try:
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            # EWOULDBLOCK/EAGAIN is the "somebody else holds it" answer. Any
            # other errno is a failure to lock and must not be read as held.
            if exc.errno in (errno.EWOULDBLOCK, errno.EAGAIN):
                return True
            return None
        fcntl.flock(fd, fcntl.LOCK_UN)
        return False
    finally:
        os.close(fd)


def _reap_stale_agent(data_dir: Path, host: str) -> tuple[int, ...]:
    """Stop an agent orphaned in ``data_dir``; return the pids proven stopped."""
    import signal

    try:
        if _lock_is_held(data_dir) is not True:
            return ()
        doc = json.loads((data_dir / "agent.json").read_bytes())
        pid, port = doc.get("pid"), doc.get("port")
        if not isinstance(pid, int) or isinstance(pid, bool) or pid <= 1:
            return ()
        if pid == os.getpid() or not isinstance(port, int) or not 0 < port < 65536:
            return ()
        if not _health_ok(host, port, _REAP_HEALTH_TIMEOUT_S):
            return ()
        os.kill(pid, signal.SIGTERM)
    except Exception:  # noqa: BLE001 - cleanup must never be able to fail a start
        return ()
    deadline = time.monotonic() + _REAP_RELEASE_S
    while time.monotonic() < deadline:
        if _lock_is_held(data_dir) is False:
            return (pid,)
        time.sleep(_HEALTH_POLL_S)
    return ()


def start(
    data_dir: str,
    comfy_url: str,
    comfy_path: str,
    *,
    on_output,
    env: dict[str, str] | None = None,
    backend: Backend | None = None,
) -> AgentHandle:
    """Start the agent for ComfyUI Core without blocking on readiness.

    ``backend`` is what :func:`resolve_backend` chose (resolved here when None):
    comfy-agent-go's binary when it is installed and usable, else the bundled one.

    Readiness belongs to ``AgentHandle.wait_ready`` so Core can report a slow
    Windows first start and keep waiting instead of killing the process.

    ``env`` is added to this process's environment for the child only.

    Calling this takes ownership of ``data_dir``: an agent found orphaned there
    is stopped and reported in ``AgentHandle.reaped``. Pass a directory this
    launcher owns, not one a user may have started an agent in by hand.

    Every failure leaves here as a :class:`StartError` carrying a reason from
    the vocabulary Core shares with Comfy Desktop's log tap. That is why the two
    guards below are translated rather than left to propagate: both answer a
    bad install with ``SystemExit``, which derives from ``BaseException`` and so
    passes straight through the launcher's ``except Exception`` — a corrupt or
    wrong-architecture wheel would end ComfyUI's own startup instead of
    disabling an optional feature (resolve_backend does that translation).
    """
    if backend is None:
        backend, _ = resolve_backend()
    binary = backend.binary
    # Resolve the data dir ONCE and give both sides the same resolved string, so
    # the folder the reap checks is the one the binary locks: a relative one is
    # absolutised by Go against its own cwd. abspath (not resolve) matches
    # filepath.Abs, which does not follow symlinks.
    resolved = Path(os.path.abspath(data_dir))
    reaped = _reap_stale_agent(resolved, "127.0.0.1")
    env = {**os.environ, **(env or {})}
    env["AGENT_STANDALONE"] = "true"
    # Linux: the agent arms PR_SET_PDEATHSIG against this pid itself (a preexec_fn would run Python after fork in ComfyUI's
    # threaded process); the kernel ties it to THIS thread, so call start() only from a thread that outlives the agent.
    env["AGENT_PARENT_PID"] = str(os.getpid())
    argv = [
        str(binary),
        "--data-dir", str(resolved),
        "--comfy-url", str(comfy_url),
        "--comfy-path", str(comfy_path),
        "--port", "0",
    ]
    callback = on_output
    ready: list[int] = []
    stdout_line = _catch_ready(ready, callback)

    try:
        proc = subprocess.Popen(  # noqa: S603 (fixed, in-wheel binary)
            argv,
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            # The binary writes UTF-8 (zerolog JSON carrying node titles, paths
            # and prompts). Decoding by the interpreter's locale instead would
            # mangle those on a cp1252 Windows install, and a mangled line can
            # stop parsing as the JSON the launcher reads the log level from.
            encoding="utf-8",
            errors="replace",
            bufsize=1,
        )
    except PermissionError as exc:
        raise StartError("permission_denied", str(exc)) from exc
    except OSError as exc:
        raise StartError("spawn_failed", str(exc)) from exc
    job = _kill_on_close_job(proc)

    serialize = Lock()
    readers = tuple(
        Thread(target=_relay_lines, args=(stream, relay, serialize), daemon=True)
        for stream, relay in ((proc.stdout, stdout_line), (proc.stderr, callback))
        if stream is not None
    )
    started: list[Thread] = []
    try:
        for reader in readers:
            reader.start()
            started.append(reader)
    except RuntimeError as exc:
        # The child is already running but nobody would be draining its pipes,
        # so it would wedge on a full buffer with no handle to stop it by. A
        # launcher that only ever sees StartError must not be handed that.
        AgentHandle(proc, tuple(started), job=job).stop(1)
        raise StartError("spawn_failed", f"could not start the output readers: {exc}") from exc
    return AgentHandle(proc, readers, reaped=reaped, ready=ready, job=job)


def _console_backend() -> Backend:
    try:
        backend, skipped = resolve_backend()
    except StartError as exc:
        raise SystemExit(str(exc)) from exc
    if skipped:
        print(f"comfy-agent: {skipped}" + ("; using the agent bundled with comfy-agent." if backend.name == "bundled" else "."), file=sys.stderr)
    return backend


def _run() -> int:
    """Start the binary in standalone mode and hand it our stdio.

    The binary owns the whole run: it writes ~/.comfy-agent/agent.json, starts
    the doc host (or draft mode), connects to the local ComfyUI, and serves
    turns. The shim stays attached so `Ctrl-C` and supervisor signals reach the
    binary, and exits with the binary's code.
    """
    import signal
    import subprocess

    backend = _console_backend()
    binary = backend.binary

    env = dict(os.environ)
    # Standalone posture: loopback only, no key path. FORCE it — an inherited
    # AGENT_STANDALONE=false from the launcher's environment must not turn this
    # into a non-standalone launch. Nothing else is injected: the binary's other
    # knobs (AGENT_DATA_DIR, PORT, ...) are read straight from the environment,
    # and the version the binary reports to the proxy is compiled into the
    # release build, not passed as env — see the Go release variant.
    env["AGENT_STANDALONE"] = "true"
    # The bundled official Node, unless the user named their own.
    node = backend.node
    if node is not None and not env.get("AGENT_NODE_BIN"):
        env["AGENT_NODE_BIN"] = str(node)

    # Pass through the launcher's args verbatim (everything after `comfy-agent`).
    argv = [str(binary), *sys.argv[1:]]
    proc = subprocess.Popen(  # noqa: S603 (fixed, in-wheel binary)
        argv, env=env, stdout=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", bufsize=1
    )
    ready: list[int] = []
    relay = _catch_ready(ready, lambda line: print(line, flush=True))
    Thread(target=_relay_lines, args=(proc.stdout, relay, Lock()), daemon=True).start()

    # Relay termination to the child so a launcher's stop is graceful.
    def _forward(signum, _frame):
        try:
            proc.send_signal(signum)
        except (ProcessLookupError, ValueError, OSError):
            # ProcessLookupError: child already gone. ValueError: Windows cannot
            # deliver this signal to the child (send_signal raises it) — do not
            # let the handler raise inside the signal context.
            pass

    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            signal.signal(sig, _forward)
        except (ValueError, OSError):  # not on the main thread / unsupported
            pass

    try:
        _wait_healthy(ready, proc)
        return proc.wait()
    finally:
        # If we leave before the child does — a health-check timeout raises
        # SystemExit here — never orphan it holding its port and agent.json.
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()


# One-shot subcommands of the binary: they do their work and exit (the Windows
# sandbox setup, run once as administrator), so the shim runs them to
# completion and returns their exit code instead of waiting for an agent that
# is never going to answer /health.
_ONE_SHOT_COMMANDS = frozenset({"__sandbox-setup"})


def _run_one_shot(argv: list[str]) -> int:
    import subprocess

    return subprocess.call([str(_console_backend().binary), *argv])  # noqa: S603 (the backend the agent runs)


def main() -> int:
    argv = sys.argv[1:]
    if argv and argv[0] in _ONE_SHOT_COMMANDS:
        return _run_one_shot(argv)
    if argv and argv[0] in ("--version", "-V", "version"):
        # P0 contract: `comfy-agent --version` equals the release tag. The shim
        # answers from the wheel's own metadata so it can never disagree with
        # what pip installed.
        print(__version__)
        return 0
    if argv and argv[0] in ("--help", "-h") and len(argv) == 1:
        print(
            "comfy-agent: run the local Comfy agent.\n\n"
            "  comfy-agent [agent flags...]   start the agent (standalone)\n"
            "  comfy-agent --version          print the installed version\n\n"
            "Normally started by a launcher (comfy-cli, ComfyUI Core, Desktop) "
            "rather than directly."
        )
        return 0
    return _run()


if __name__ == "__main__":
    raise SystemExit(main())
