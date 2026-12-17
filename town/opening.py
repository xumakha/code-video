from pathlib import Path
import re,sys,time
sys.path.insert(0,str(Path.home()/'Documents/codex-blender'))
from codex_blender.local_voice import synthesize
from codex_blender.voice_clones import records
from fontTools.ttLib import TTFont
voice=next(v for v in records() if v['voice_id']=='local:tuan-anh' and v['state']=='ready')
print(voice['name'],voice['provider'],flush=True)
p=Path('out/town')
p.mkdir(parents=True,exist_ok=True)
lines=Path('town/narration.txt').read_text(encoding='utf8').splitlines()
assert len(lines)==14
font=TTFont('valley-ta/Montserrat-Black.ttf')
missing=set(map(ord,''.join(lines)+'BÊ GẠCH LÊN TẬN TRỜI?!'))-font.getBestCmap().keys()
print('Missing glyphs',missing,flush=True)

from codex_blender.caption_alignment import ensure_words
import json,subprocess
for j,line in enumerate(lines[0].split('. ')[:1]+[lines[0].split('. ')[1]]):
 synthesize(line+('.' if j==0 else ''),voice['voice_id'],0,p/f'open{j}.mp3')
f=p/'start.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'open0.mp3'),'-i',str(p/'open1.mp3'),'-filter_complex','[0:a][1:a]concat=n=2:v=0:a=1','-b:a','160k',str(f)],check=True)
(p/'start.json').write_text(json.dumps(ensure_words(f,lines[0])),encoding='utf8')
