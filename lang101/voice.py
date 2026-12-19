import json,re,sys,pathlib,subprocess,os
from pathlib import Path
sys.path.insert(0,'D:/codex-blender')
from codex_blender.voice_clones import records
loc=records()[0]['local']
source=next(Path('C:/Users/Admin/.codex/attachments/09e2f93b-77ad-4a16-93de-46246504bb0c').glob('*.txt')).read_text(encoding='utf8')
texts=re.findall('“([^”]+)”',source)
for i,t in enumerate(texts):print(i,t,flush=True)
p=Path('out/lang101').resolve()
(p/'script.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
import wave
times=[(.12,7.65),(8.27,3.9),(12.78,3.78),(17.3,2.55),(20.48,1.67),(22.55,3.22),(26.4,8.92),(36.14,2.39),(38.87,2.01),(41.21,2.32),(43.98,1.74),(46.36,8.95),(56.23,6.08),(62.83,2.81),(66.25,3.38),(70.14,5.32),(76.38,1.25),(78.44,3.53),(82.88,1.84),(86.23,1.63),(89.36,4.07),(95.43,1.14),(97.76,2.27),(101.03,2.39),(104.47,1.45),(106.42,2.42),(109.29,2.02),(111.48,2.46),(117.28,1.06),(118.94,2.94)]
(p/'times.json').write_text(json.dumps(times))
for i,(start,length) in enumerate(times):
 wav=p/f'v{i}.wav'
 if wav.exists() and wav.stat().st_size>5000:continue
 cmd=[loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--ref-wav',loc['reference_audio'],'--ref-text',loc['reference_text'],'--lang','Vietnamese','--steps','16','--seed','42','--duration',str(round(length*1.15,3)),'-o',str(wav)]
 r=subprocess.run(cmd,cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input=texts[i].replace('…',',').replace(',,',',').rstrip(',').encode(),capture_output=True)
 if r.returncode:print(r.stderr[-400:]);break
 with wave.open(str(wav)) as w: print(i,w.getnframes()/w.getframerate(),flush=True)
