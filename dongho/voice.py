import json,re,sys,pathlib,subprocess,os
from pathlib import Path
sys.path.insert(0,'D:/codex-blender')
from codex_blender.voice_clones import records
loc=records()[0]['local']
source=next(Path('C:/Users/Admin/.codex/attachments/e619d89c-3f6f-485c-9541-2ba74adabf20').glob('*.txt')).read_text(encoding='utf8')
texts=re.findall('“([^”]+)”',source)
for i,t in enumerate(texts):print(i,t,flush=True)
p=Path('out/dongho').resolve()
(p/'script.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
import wave
times=[(0.1, 7.7), (8.15, 8.02), (17.04, 7.17), (24.48, 1.32), (26.35, 4.14), (31.25, 2.95), (35.58, 1.75), (37.85, 3.45), (41.85, 2.9), (46.67, 5.64), (54.09, 4.08), (58.3, 3.26), (61.69, 1.24), (63.46, 4.22), (68.13, 1.42), (69.96, 2.77), (73.33, 4.45), (78.34, 4.18), (83.62, 3.69), (88.75, 2.68), (93.56, 2.46), (102.08, 2.12), (104.65, 1.85), (106.83, 1.62), (108.82, 2.96), (112.39, 1.64), (114.63, 2.89), (117.97, 3.66), (129.32, 2.52)]
(p/'times.json').write_text(json.dumps(times))
for i,(start,length) in enumerate(times):
 wav=p/f'v{i}.wav'
 if wav.exists() and wav.stat().st_size>5000:continue
 cmd=[loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--ref-wav',loc['reference_audio'],'--ref-text',loc['reference_text'],'--lang','Vietnamese','--steps','22','--seed','42','--duration',str(round(length*1.15,3)),'-o',str(wav)]
 r=subprocess.run(cmd,cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input=texts[i].replace('…',',').replace(',,',',').rstrip(',').encode(),capture_output=True)
 if r.returncode:raise RuntimeError(r.stderr[-400:])
 with wave.open(str(wav)) as w: print(i,w.getnframes()/w.getframerate(),flush=True)
