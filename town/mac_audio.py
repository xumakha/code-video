"""Audio defaults for new episodes of Ở thị trấn này on the Apple Silicon Mac."""
import json
import math
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from core.audio.background import preferred_bed


def anh_duy_reference():
    """Prefer an installed profile, then use the reference shipped with the repo."""
    home = Path.home()
    for profile in (home / ".code-video/anh-duy", home / "Documents/Anh Duy Voice"):
        config_path = profile / "profile.json"
        if config_path.is_file():
            config = json.loads(config_path.read_text(encoding="utf-8"))
            audio = profile / Path(config["reference"]).expanduser()
            if audio.is_file() and (profile / "ref.txt").is_file():
                return config["language"], audio, profile / "ref.txt"
    bundled = Path(__file__).resolve().parents[1] / "series/anh-duy"
    return "vi", bundled / "ref.wav", bundled / "ref.txt"


def voice_assets():
    """Find the local OmniVoice installation independently of the sample."""
    home = Path.home()
    kit = home / ".code-video/anh-duy"
    portable = (kit / "profile.json").is_file()
    folder = kit / "bin" if portable else home / "Library/Application Support/OmniVoice/anh-duy-bin"
    engine = folder / "omnivoice-tts-darwin-arm64"
    snapshots = home / ".cache/huggingface/hub/models--Serveurperso--OmniVoice-GGUF/snapshots"
    models = [kit / "omnivoice-base-Q8_0.gguf"] if portable else sorted(snapshots.glob("*/omnivoice-base-Q8_0.gguf"))
    for model in models:
        codec = model.with_name("omnivoice-tokenizer-Q8_0.gguf")
        if model.is_file() and codec.is_file():
            return engine, model, codec, *anh_duy_reference()
    raise FileNotFoundError("OmniVoice Q8 model + tokenizer")


def narrate(text, output, *, seed=42, steps=32, speed=1.5, duration=None, reference=None):
    """Return the final Anh Duy WAV at the requested tempo for timing and mixing."""
    if not math.isfinite(speed) or not 0.5 <= speed <= 2:
        raise ValueError("Use a speech tempo from 0.5 to 2.0")
    engine, model, codec, language, audio, transcript = voice_assets()
    if reference:
        audio, transcript = reference
    output = Path(output)
    if output.suffix.lower() != ".wav" or not text.strip():
        raise ValueError("Provide nonempty speech and a WAV output path")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as scratch:
        raw = Path(scratch) / "raw.wav"
        subprocess.run([
            engine, "--model", model, "--codec", codec,
            "--lang", language, "--ref-wav", audio,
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
