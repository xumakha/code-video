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
for i,line in enumerate(lines):
 if i in (10,12):continue
 path=p/f'{i}.mp3'
 if path.exists():continue
 t=time.monotonic()
 synthesize(line,voice['voice_id'],0,path)
 print(i,path.stat().st_size,round(time.monotonic()-t,1),flush=True)

