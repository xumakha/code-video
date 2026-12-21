"""Audio defaults for new episodes of Ở thị trấn này on the Apple Silicon Mac."""
import json
import math
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from core.audio.background import preferred_bed


def narrate(text, output, *, seed=42, steps=32, speed=1.5, duration=None, reference=None):
    """Return the final Anh Duy WAV at the requested tempo for timing and mixing."""
    if not math.isfinite(speed) or not 0.5 <= speed <= 2:
        raise ValueError("Use a speech tempo from 0.5 to 2.0")
    home = Path.home()
    profile = home / "Documents/Anh Duy Voice"
    config = json.loads((profile / "profile.json").read_text(encoding="utf-8"))
    audio, transcript = reference or (config["reference"], profile / "ref.txt")
    engine = home / "Library/Application Support/OmniVoice/anh-duy-bin/omnivoice-tts-darwin-arm64"
    snapshots = home / ".cache/huggingface/hub/models--Serveurperso--OmniVoice-GGUF/snapshots"
    model = next((p for p in sorted(snapshots.glob("*/omnivoice-base-Q8_0.gguf"))
                  if p.is_file() and p.with_name("omnivoice-tokenizer-Q8_0.gguf").is_file()), None)
    if model is None:
        raise FileNotFoundError(f"Missing OmniVoice Q8 model or tokenizer in {snapshots}")
    output = Path(output)
    if output.suffix.lower() != ".wav" or not text.strip():
        raise ValueError("Provide nonempty speech and a WAV output path")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as scratch:
        raw = Path(scratch) / "raw.wav"
        subprocess.run([
            engine, "--model", model, "--codec", model.with_name("omnivoice-tokenizer-Q8_0.gguf"),
            "--lang", config["language"], "--ref-wav", audio,
            "--ref-text", transcript, "--steps", str(steps), "--seed", str(seed),
            *(["--duration", str(duration)] if duration else []),
            "-o", raw,
        ], input=text.strip().encode("utf-8"), check=True)
        final = raw
        if speed != 1:
            final = Path(scratch) / "speech.wav"
            subprocess.run([
                "ffmpeg", "-v", "error", "-i", raw, "-af", f"atempo={speed}",
                "-c:a", "pcm_s16le", final,
            ], check=True)
        final.replace(output)
    return output


def music_bed(voice, sr=48000, *, path=None):
    """Return stereo background music ducked against the final mono speech."""
    source = Path(path).expanduser() if path is not None else Path.home() / ".code-video/temporex-numbers.mp3"
    bed = preferred_bed(voice, sr, path=source)
    if bed is None:
        raise FileNotFoundError(source)
    return bed
