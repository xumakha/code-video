"""Mốc từng chữ và lời máy nghe được: uvx --from mlx-whisper python series/film-kit/words.py episodes/<slug> [mã...]
Đọc lại dòng in ra, chữ nào sai nghĩa thì xóa raw/<mã>.wav và thu lại bằng --seed khác."""
import json, sys
from pathlib import Path
import mlx_whisper
d = Path('out') / Path(sys.argv[1]).name; (d / 'words').mkdir(exist_ok=True)
for p in sorted((d / 'raw').glob('*.wav')):
    if sys.argv[2:] and p.stem not in sys.argv[2:]: continue
    r = mlx_whisper.transcribe(str(p), path_or_hf_repo='mlx-community/whisper-small-mlx', language='vi', word_timestamps=True)
    (d / 'words' / f'{p.stem}.json').write_text(json.dumps(r, ensure_ascii=False), encoding='utf-8'); print(p.stem, '|', r['text'].strip(), flush=True)
