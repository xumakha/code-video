"""Opt-in local transfer for two Apple Silicon Macs. No network or credentials."""
import json
import shutil
import sys
from pathlib import Path
from town.mac_audio import voice_assets

def export(destination):
    folder = Path(destination).expanduser().resolve()
    if folder.is_relative_to(Path(__file__).resolve().parents[1]):
        raise ValueError("Chọn thư mục riêng bên ngoài repo")
    engine, model, codec, language, audio, transcript = voice_assets()
    music = Path.home() / ".code-video/temporex-numbers.mp3"
    required = [engine, model, codec, audio, transcript, music]
    if not all(p.is_file() for p in required):
        raise FileNotFoundError("Thiếu dữ liệu gốc. Chạy npm run studio:check -- lang")
    folder.mkdir(mode=0o700, exist_ok=False)
    kit = folder / "anh-duy"
    (kit / "bin").mkdir(parents=True)
    for p in [engine, *engine.parent.glob("*.dylib")]:
        shutil.copy2(p, kit / "bin" / p.name)
    for p in [model, codec]:
        shutil.copy2(p, kit / p.name)
    shutil.copy2(audio, kit / "ref.wav")
    shutil.copy2(transcript, kit / "ref.txt")
    (kit / "profile.json").write_text(json.dumps(
        {"language": language, "reference": "ref.wav"}), encoding="utf-8")
    shutil.copy2(music, folder / music.name)
    print("Giữ riêng tư. Chuyển nội dung thư mục này vào ~/.code-video trên Mac Apple Silicon đích.", folder)

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("python -m series.mac_kit <thư-mục-mới-ngoài-repo>")
    export(sys.argv[1])
