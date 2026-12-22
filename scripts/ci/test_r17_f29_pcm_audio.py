"""Optional local ONNX/Opus integration, no microphone or provider."""

import os
from pathlib import Path
import subprocess
import wave
import numpy as np
import opuslib
import pytest

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.r17_platform.db import R17Batch1Database, NotFoundError
from core.voice_multimodal.pcm_audio import (
    PinnedSileroVAD,
    encode_opus_packets,
    MAX_SAMPLES,
)
from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_service import (
    MultilingualVoiceService,
)


def vad():
    return PinnedSileroVAD(
        model_bytes=Path(os.environ["R17_F29_MODEL_PATH"]).read_bytes(),
        model_sha256=os.environ["R17_F29_MODEL_SHA256"],
    )


def speech(tmp_path):
    wav = tmp_path / "synthetic.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "flite=text='This is an isolated speech activity detection test. The words are synthesized locally.':voice=slt",
            "-ar",
            "16000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(wav),
            "-y",
        ],
        check=True,
        timeout=10,
    )
    with wave.open(str(wav), "rb") as source:
        assert (
            source.getframerate() == 16000
            and source.getnchannels() == 1
            and source.getsampwidth() == 2
        )
        audio = source.readframes(source.getnframes())
    return bytes(32000) + audio + bytes(32000)


def test_real_vad_silence_speech_state_reset_and_opus(tmp_path):
    model = vad()
    pcm = speech(tmp_path)
    silence = bytes(32000)
    first = model.analyze(silence)
    measured = model.analyze(pcm)
    again = model.analyze(silence)
    assert first["speech_segments"] == again["speech_segments"] == []
    assert first["frame_probabilities"] == again["frame_probabilities"]
    assert measured["speech_segments"]
    assert any(s > 0.5 for s in measured["frame_probabilities"])
    assert all(
        0 < r["end_sample"] <= len(pcm) // 2 and r["start_sample"] < r["end_sample"]
        for r in measured["speech_segments"]
    )
    packets = encode_opus_packets(pcm)
    decoder = opuslib.Decoder(16000, 1)
    decoded = b"".join(decoder.decode(packet, 320) for packet in packets)
    assert len(decoded) // 2 == len(packets) * 320 and len(decoded) >= len(pcm)
    assert np.max(np.abs(np.frombuffer(decoded, dtype="<i2").astype(np.int32))) > 100
    for invalid in (b"", b"x", bytes((MAX_SAMPLES + 1) * 2)):
        with pytest.raises(ValueError):
            model.analyze(invalid)


def test_authorized_service_and_denials(tmp_path):
    db = tmp_path / "audio.db"
    service = MultilingualVoiceService(
        R17Batch1Database.from_sqlite_path(db),
        signing_secret=b"disposable-test-fixture-signing-secret-12345",
    )
    rec, _ = service.create_or_replay(
        "a", "fixture", "k", {"transcript_text": "preview", "codec": "opus"}
    )
    model = vad()

    def p(tenant):
        return AuthenticatedPrincipal(
            tenant, "fixture", frozenset({"operator"}), "api_key", "fixture", "fixture"
        )

    def process(principal, version, policy):
        return service.process_authorized_audio(
            principal=principal,
            resource_id=rec["id"],
            expected_version=version,
            pcm=bytes(32000),
            vad=model,
            authorize=policy,
        )

    summary, packets = process(p("a"), 1, lambda *_: True)
    assert (
        summary["codec"] == "opus"
        and len(packets) == 50
        and summary["transport_verified"] is False
    )
    assert not summary["audio_generated"] and not summary["command_executed"]
    assert service.get("a", rec["id"])["status"] == "pending"
    with pytest.raises(NotFoundError):
        process(p("b"), 1, lambda *_: True)
    with pytest.raises(PermissionError):
        process(p("a"), 1, lambda *_: False)
    calls = iter([True, False])
    with pytest.raises(PermissionError):
        process(p("a"), 1, lambda *_: next(calls))
    service.update(
        "a", "fixture", rec["id"], {"expected_version": 1, "status": "archived"}
    )
    with pytest.raises(PermissionError):
        process(p("a"), 2, lambda *_: True)


def test_model_pin_and_partial_pcm_frame():
    path = Path(os.environ["R17_F29_MODEL_PATH"])
    with pytest.raises(ValueError, match="digest"):
        PinnedSileroVAD(model_bytes=path.read_bytes(), model_sha256="0" * 64)
    model = vad()
    result = model.analyze(bytes(2 * 513))
    assert len(result["frame_probabilities"]) == 2 and result["sample_count"] == 513
    with pytest.raises(ValueError):
        model.analyze(bytes(32000), threshold=float("nan"))
    packets = encode_opus_packets(bytes(2 * 513))
    assert len(packets) == 2
