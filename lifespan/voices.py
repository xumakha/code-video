"""Run with out/venv/bin/python -m lifespan.voices from repository root."""
from pathlib import Path
import re,os,json,sys,wave
from town.mac_audio import narrate
p=Path('out/lifespan')
doc=(p/'brief.txt').read_text()
lines=re.findall('“(.*?)”',doc)
assert len(lines)==40 and lines[-1]==lines[7]
roles=['M' if i in (6,7,39) else 'O' if i in (24,25,29,30,32,33,34,35) else 'K' if i in (5,22,23,31,36,37) else 'V' for i in range(40)]
(p/'lines.json').write_text(json.dumps(list(zip(roles,lines)),ensure_ascii=False))
refs={'M':'out/town/3','O':'out/promise/9'}
for i in list(map(int,sys.argv[1:])) or range(39):
 alt=i in (0,27,31)
 dest=p/(f'alt{i}.wav' if alt else f'{i}.wav')
 if dest.exists():continue
 r=roles[i];ref=refs.get(r)
 line=lines[i]
 if alt:line=line.replace('…',',')
 length=len(line.split())*.287+.31+line.count(',')*.165+line.count('…')*.26+line[:-1].count('.')*.25
 if alt:length+=.21
 if i in (24,34,35,36,37):length+=.31
 print('Begin',i,flush=True)
 narrate(line,dest,seed=int(os.getenv('SEED',str(42 if alt else 65+i%5))),steps=int(os.getenv('STEPS',16)),speed=1.15,duration=round(length,2),reference=(ref+'.wav',ref+'.txt') if ref else None)
 with wave.open(str(dest)) as f:print('Done',i,r,round(f.getnframes()/f.getframerate(),2),flush=True)
