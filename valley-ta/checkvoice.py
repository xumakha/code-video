from pathlib import Path
import time,json,subprocess,numpy as np
from faster_whisper import WhisperModel
model=WhisperModel(str(next((Path.home()/'Documents/codex-blender/studio-data/models/caption-alignment').rglob('model.bin')).parent),device='cpu',compute_type='int8',cpu_threads=4)
for i in range(7):
 f=Path('out/valley-ta')/f'{i}.mp3'
 for _ in range(130):
  if f.exists():break
  time.sleep(1)
 print(i,' '.join(s.text for s in model.transcribe(np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ar','16000','-ac','1','-f','f32le','-']),dtype='<f4').copy(),language='vi',beam_size=4)[0]),flush=True)
