"""Bounded, non-executing ComfyUI API prompt JSON/PNG metadata parser."""

from __future__ import annotations

import base64
import binascii
import json
import re
import struct
import zlib

MAX_JSON = 262144
MAX_PNG = 524288
KNOWN_CLASSES = frozenset(
    {
        "CheckpointLoaderSimple",
        "CLIPTextEncode",
        "KSampler",
        "EmptyLatentImage",
        "VAEDecode",
        "SaveImage",
        "PreviewImage",
        "LoadImage",
        "VAELoader",
    }
)


def _unique_pairs(pairs):
    out = {}
    for key, value in pairs:
        if key in out:
            raise ValueError("Duplicate JSON key.")
        out[key] = value
    return out


def _reject_constant(_value):
    raise ValueError("Nonfinite JSON value.")


def _json(raw):
    if len(raw) > MAX_JSON:
        raise ValueError("Workflow JSON exceeds size limit.")
    try:
        result = json.loads(
            raw, object_pairs_hook=_unique_pairs, parse_constant=_reject_constant
        )
    except (UnicodeError, RecursionError, ValueError) as exc:
        raise ValueError("Invalid workflow JSON.") from exc
    stack = [(result, 0)]
    seen = 0
    while stack:
        item, depth = stack.pop()
        seen += 1
        if depth > 24 or seen > 30000:
            raise ValueError("Workflow JSON is too deeply nested or too large.")
        if isinstance(item, dict):
            stack.extend((v, depth + 1) for v in item.values())
        elif isinstance(item, list):
            stack.extend((v, depth + 1) for v in item)
        elif isinstance(item, float) and not (-1e308 <= item <= 1e308):
            raise ValueError("Nonfinite JSON value.")
    return result


def _inflate(raw):
    d = zlib.decompressobj()
    try:
        output = d.decompress(raw, MAX_JSON + 1)
    except zlib.error as exc:
        raise ValueError("Invalid compressed metadata.") from exc
    if len(output) > MAX_JSON or d.unconsumed_tail or d.unused_data or not d.eof:
        raise ValueError("Oversized or invalid compressed metadata.")
    return output


def _png_prompt(encoded):
    try:
        raw = base64.b64decode(encoded, validate=True)
    except (ValueError, binascii.Error) as exc:
        raise ValueError("Invalid PNG encoding.") from exc
    if len(raw) > MAX_PNG or not raw.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("PNG too large or invalid signature.")
    pos = 8
    prompt = None
    chunks = 0
    while pos + 12 <= len(raw):
        length, kind = struct.unpack_from(">I4s", raw, pos)
        start = pos + 8
        end = start + length
        if end + 4 > len(raw):
            raise ValueError("Truncated PNG chunk.")
        data = raw[start:end]
        crc = struct.unpack_from(">I", raw, end)[0]
        if zlib.crc32(kind + data) & 0xFFFFFFFF != crc:
            raise ValueError("Invalid PNG CRC.")
        chunks += 1
        if chunks > 4096 or (chunks == 1 and (kind != b"IHDR" or length != 13)):
            raise ValueError("Invalid PNG chunk sequence.")
        pos = end + 4
        if kind in {b"tEXt", b"zTXt", b"iTXt"} and data.startswith(b"prompt\0"):
            if prompt is not None:
                raise ValueError("Duplicate prompt metadata.")
            body = data[7:]
            if kind == b"tEXt":
                prompt = body
            elif kind == b"zTXt":
                if not body.startswith(b"\0"):
                    raise ValueError("Unknown PNG compression.")
                prompt = _inflate(body[1:])
            else:
                if len(body) < 2 or body[:2] not in {b"\0\0", b"\1\0"}:
                    raise ValueError("Invalid international PNG metadata.")
                fields = body[2:].split(b"\0", 2)
                if len(fields) != 3:
                    raise ValueError("Invalid international PNG metadata.")
                prompt = _inflate(fields[2]) if body[0] else fields[2]
        if kind == b"IEND":
            if length != 0 or pos != len(raw) or prompt is None:
                raise ValueError("PNG must end with one prompt metadata value.")
            return _json(prompt)
    raise ValueError("PNG missing IEND or prompt metadata.")


def parse_comfyui_prompt(source_format, source_payload):
    if source_format == "comfyui_png":
        prompt = _png_prompt(source_payload)
    elif source_format == "comfyui_json":
        prompt = _json(source_payload.encode("utf-8"))
    else:
        raise ValueError(
            "Source parser supports ComfyUI API prompt JSON or PNG prompt metadata only."
        )
    if not isinstance(prompt, dict) or not 1 <= len(prompt) <= 128:
        raise ValueError("Expected a ComfyUI API prompt object with 1-128 nodes.")
    nodes = []
    for node_id, detail in prompt.items():
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", node_id) or not isinstance(
            detail, dict
        ):
            raise ValueError("Invalid prompt node ID or object.")
        cls = detail.get("class_type")
        inputs = detail.get("inputs")
        if (
            not isinstance(cls, str)
            or not re.fullmatch(r"[A-Za-z0-9_ .-]{1,128}", cls)
            or not isinstance(inputs, dict)
            or len(inputs) > 256
        ):
            raise ValueError("Invalid node class or inputs.")
        deps = set()
        for value in inputs.values():
            if (
                isinstance(value, list)
                and len(value) == 2
                and isinstance(value[0], str)
                and type(value[1]) is int
            ):
                if value[0] not in prompt or not 0 <= value[1] <= 65535:
                    raise ValueError("Invalid prompt link.")
                deps.add(value[0])
        nodes.append({"node_id": node_id, "node_type": cls, "depends_on": sorted(deps)})
    return nodes, prompt
