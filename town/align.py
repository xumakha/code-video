import sys,json,time,re
from pathlib import Path
sys.path.insert(0,str(Path.home()/'Documents/codex-blender'))
from codex_blender.caption_alignment import ensure_words
p=Path('out/town')
lines=Path('town/narration.txt').read_text(encoding='utf8').splitlines()
for i,line in enumerate(lines):
 f=p/(f'{i}.mp3' if i<7 else f'role{i}.mp3')
 for n in range(240):
  if f.exists():break
  time.sleep(1)
 w=ensure_words(f,line)
 print(i,len(w),len(line.split()),w[0],w[-1],set(a.get('timing') for a in w),flush=True)
 (p/f'{i}.json').write_text(json.dumps(w,ensure_ascii=False),encoding='utf8')

