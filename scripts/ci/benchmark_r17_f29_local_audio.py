"""Local synthetic speech duration and whole-clip CPU cost, not TTS TTFA."""

import json
import os
from pathlib import Path
import statistics
import subprocess
import sys
import tempfile
import time
import wave

from core.voice_multimodal.pcm_audio import PinnedSileroVAD, encode_opus_packets


def main():
    engine = PinnedSileroVAD(
        model_bytes=Path(os.environ["R17_F29_MODEL_PATH"]).read_bytes(),
        model_sha256=os.environ["R17_F29_MODEL_SHA256"],
    )
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "speech.wav"
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                "flite=text='This is a local synthetic speech test for voice activity.':voice=slt",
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
        with wave.open(str(wav), "rb") as src:
            pcm = bytes(32000) + src.readframes(src.getnframes()) + bytes(32000)
    times = []
    for _ in range(10):
        start = time.perf_counter()
        vad = engine.analyze(pcm)
        packets = encode_opus_packets(pcm)
        times.append((time.perf_counter() - start) * 1000)
    assert vad["speech_segments"]
    sys.stdout.write(
        json.dumps(
            {
                "clip_seconds": len(pcm) / 32000,
                "vad_frames": len(vad["frame_probabilities"]),
                "opus_packets": len(packets),
                "whole_clip_cpu_median_ms": round(statistics.median(times), 3),
                "whole_clip_cpu_max_ms": round(max(times), 3),
                "speech_segments": vad["speech_segments"],
            }
        )
        + "\n"
    )


if __name__ == "__main__":
    main()
