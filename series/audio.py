"""Series audio adapters. Run from the repository root with python -m series.audio."""
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from town.mac_audio import music_bed, narrate, voice_assets

HOME = Path.home()
MUSIC = {"lang": "temporex-numbers.mp3", "phat-minh": "monkeys-spinning-monkeys.mp3"}
STUDIO = HOME / "Documents/codex-blender"
TTS = STUDIO / (".venv/Scripts/python.exe" if os.name == "nt" else ".venv/bin/python")
# The local voice provider runs in its own environment. No Blender rendering.
PROVIDER = """
from pathlib import Path
import sys
sys.path.insert(0, sys.argv[1])
from codex_blender.voice_clones import records
from codex_blender.local_voice import synthesize
if not any(v['voice_id']=='local:tuan-anh' and v['state']=='ready' for v in records()):
    raise SystemExit('Thiếu local:tuan-anh')
if len(sys.argv) > 2:
    synthesize(sys.stdin.buffer.read().decode('utf-8'), 'local:tuan-anh', 0, Path(sys.argv[2]))
"""


def mac_voice(series):
    if series not in MUSIC:
        raise ValueError(series)
    return series == "lang" and sys.platform == "darwin" and platform.machine() == "arm64"


def music(series):
    return HOME / ".code-video" / MUSIC[series]


def bed(series, voice, sr=48000):
    return music_bed(voice, sr, path=music(series))


def speak(series, text, output):
    """Produce one narrator take. Time subtitles from the resulting WAV."""
    if mac_voice(series):
        return narrate(text, output, speed=1.5)
    output = Path(output)
    if output.suffix.lower() != ".wav" or not text.strip():
        raise ValueError("Provide nonempty speech and a WAV output path")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as tmp:
        raw = Path(tmp) / "take.mp3"
        subprocess.run([TTS, "-c", PROVIDER, STUDIO, raw], input=text.encode("utf-8"), check=True)
        tempo = 1.0 if series == "phat-minh" else 1.075
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"atempo={tempo}",
                        "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", output], check=True)
    return output


def check(series):
    ok = True
    path = music(series)
    if path.is_file() and shutil.which("ffprobe") and subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
             "stream=codec_name", "-of", "csv=p=0", path], stdout=subprocess.PIPE).stdout.strip():
        print("[OK]", path.name)
    else:
        print("[THIẾU] Nhạc", path)
        ok = False
    try:
        if mac_voice(series):
            engine, _, _, _, audio, transcript = voice_assets()
            for item in [engine, audio, transcript]:
                if not item.is_file():
                    raise FileNotFoundError(item)
            if not os.access(engine, os.X_OK):
                raise PermissionError(engine)
            print("[OK] Tệp Anh Duy + OmniVoice Q8 (Mac Apple Silicon)")
        else:
            subprocess.run([TTS, "-c", PROVIDER, STUDIO], check=True)
            print("[OK] local:tuan-anh")
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        print("[THIẾU]", "Anh Duy" if mac_voice(series) else "Tuấn Anh", exc)
        ok = False
    return ok


if __name__ == "__main__":
    sys.exit(0 if check(sys.argv[1]) else 1)
