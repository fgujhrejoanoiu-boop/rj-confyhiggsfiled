"""Opt-in local audio processing with pinned Silero v5.1 and real Opus packets."""

from __future__ import annotations

import hashlib
import math

SAMPLE_RATE = 16000
VAD_FRAME = 512
OPUS_FRAME = 320
MAX_SAMPLES = SAMPLE_RATE * 30


def _pcm_check(pcm):
    if type(pcm) is not bytes or not 2 <= len(pcm) <= MAX_SAMPLES * 2 or len(pcm) % 2:
        raise ValueError("Expected bounded 16kHz mono signed little-endian PCM16")


class PinnedSileroVAD:
    """One trusted configured CPU model; state/context fresh for each clip."""

    def __init__(self, *, model_bytes: bytes, model_sha256: str):
        import onnxruntime as ort

        if (
            type(model_bytes) is not bytes
            or not 0 < len(model_bytes) <= 8 * 1024 * 1024
            or hashlib.sha256(model_bytes).hexdigest() != model_sha256
        ):
            raise ValueError("Configured ONNX model digest mismatch")
        options = ort.SessionOptions()
        options.intra_op_num_threads = 1
        options.inter_op_num_threads = 1
        self.session = ort.InferenceSession(
            model_bytes, sess_options=options, providers=["CPUExecutionProvider"]
        )
        if [x.name for x in self.session.get_inputs()] != ["input", "state", "sr"] or [
            x.name for x in self.session.get_outputs()
        ] != ["output", "stateN"]:
            raise ValueError("Unsupported Silero model interface")
        self.model_sha256 = model_sha256

    def analyze(self, pcm: bytes, *, threshold: float = 0.5):
        import numpy as np

        _pcm_check(pcm)
        if (
            type(threshold) not in (int, float)
            or not math.isfinite(threshold)
            or not 0.1 <= threshold <= 0.95
        ):
            raise ValueError("Invalid VAD threshold")
        samples = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768
        state = np.zeros((2, 1, 128), dtype=np.float32)
        context = np.zeros((1, 64), dtype=np.float32)
        scores = []
        for offset in range(0, len(samples), VAD_FRAME):
            block = samples[offset : offset + VAD_FRAME]
            if len(block) < VAD_FRAME:
                block = np.pad(block, (0, VAD_FRAME - len(block)))
            model_input = np.concatenate([context, block.reshape(1, VAD_FRAME)], axis=1)
            result, state = self.session.run(
                None,
                {
                    "input": model_input,
                    "state": state,
                    "sr": np.array(SAMPLE_RATE, dtype=np.int64),
                },
            )
            score = float(result[0, 0])
            if not math.isfinite(score) or not 0 <= score <= 1:
                raise RuntimeError("Invalid model probability")
            scores.append(score)
            context = model_input[:, -64:].copy()
        # Require two consecutive voiced frames, close on four silent frames.
        segments = []
        start = None
        voiced = 0
        silent = 0
        for i, score in enumerate(scores):
            if score >= threshold:
                silent = 0
                voiced += 1
                if start is None and voiced >= 2:
                    start = (i - 1) * VAD_FRAME
            else:
                voiced = 0
                if start is not None:
                    silent += 1
                    if silent >= 4:
                        end = min(len(samples), (i - 3) * VAD_FRAME)
                        if end > start:
                            segments.append({"start_sample": start, "end_sample": end})
                        start = None
                        silent = 0
        if start is not None:
            segments.append({"start_sample": start, "end_sample": len(samples)})
        return {
            "vad_engine": "silero-v5.1-onnx-cpu",
            "model_sha256": self.model_sha256,
            "sample_rate": SAMPLE_RATE,
            "sample_count": len(samples),
            "frame_samples": VAD_FRAME,
            "frame_probabilities": scores,
            "speech_segments": segments,
            "threshold": threshold,
            "audio_generated": False,
            "command_executed": False,
        }


def encode_opus_packets(pcm: bytes):
    """20ms raw Opus packets, no Ogg/WebRTC container or network transport."""
    import opuslib

    _pcm_check(pcm)
    encoder = opuslib.Encoder(SAMPLE_RATE, 1, opuslib.APPLICATION_VOIP)
    encoder.bitrate = 24000
    packets = []
    for offset in range(0, len(pcm), OPUS_FRAME * 2):
        frame = pcm[offset : offset + OPUS_FRAME * 2]
        frame = frame.ljust(OPUS_FRAME * 2, b"\0")
        packet = encoder.encode(frame, OPUS_FRAME)
        if not packet or len(packet) > 1275:
            raise RuntimeError("Invalid Opus packet")
        packets.append(packet)
    return tuple(packets)
