from pathlib import Path
import sys,os,subprocess
sys.path.insert(0,str(Path.home()/'Documents/codex-blender'))
from codex_blender.voice_clones import records
loc=records()[0]['local']
p=Path('out/town').resolve()
lines=Path('town/narration.txt').read_text(encoding='utf8').splitlines()
for j in (10,12,9,13,7,8,11):
 name=f'd{j}'
 wav=p/(name+'.wav')
 if wav.exists():continue
 voice='female, middle-aged' if j in (10,12) else 'male, teenager' if j!=11 else 'female, teenager'
 r=subprocess.run([loc['executable'],'--model',loc['model'],'--codec',loc['codec'],'--lang','Vietnamese','--instruct',voice,'--steps','20','--seed','83','--duration',str({10:1.22,12:1.68,9:2.83,13:1.44,7:1,8:1,11:1.58}[j]),'-o',str(wav)],cwd=Path(loc['executable']).parent,env=dict(os.environ,GGML_BACKEND=loc['backend']),input=lines[j].encode(),capture_output=True)
 print(j,r.returncode,r.stderr[-130:],flush=True)
