from pathlib import Path
import json,time,subprocess
from faster_whisper import WhisperModel
p=Path('out/lang101')
m=WhisperModel(str(next(Path('D:/VoiceStudio/Models/asr').rglob('model.bin')).parent),device='cpu',compute_type='int8',cpu_threads=4)
for i in range(30):
 a=p/f'v{i}.wav'
 for _ in range(180):
  if a.exists() and a.stat().st_size>10000:break
  time.sleep(1)
 file=p/f'asr{i}.json'
 if file.exists():continue
 words=[(w.word.strip(),round(w.start,3),round(w.end,3)) for s in m.transcribe(str(a),language='vi',beam_size=4,word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words]
 print(i,' '.join(w[0] for w in words),flush=True)
 file.write_text(json.dumps(words,ensure_ascii=False),encoding='utf8')
