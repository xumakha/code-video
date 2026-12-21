from pathlib import Path
import re,os,json,sys,wave
from town.mac_audio import narrate
p=Path('out/skyhp')
lines=re.findall('“(.*?)”',(p/'brief.txt').read_text())
assert len(lines)==40
roles=['F' if i in (8,19,28,38,39) else 'H' if i in (9,14,23) else 'V' for i in range(40)]
(p/'lines.json').write_text(json.dumps(list(zip(roles,lines)),ensure_ascii=False))
refs={'F':'out/promise/6'}
for i in list(map(int,sys.argv[1:])) or range(40):
 dest=p/(os.getenv('PREFIX','')+f'{i}.wav')
 if dest.exists():continue
 r=roles[i];ref=refs.get(r)
 line=lines[i].replace('…',',' if i in [0,28] else '.')
 length=len(line.split())*(.267 if i in [0,1,5,6,7,26,27] else .308)+.32+line.count(',')*.133+line[:-1].count('!')*.125
 if i in [16,18,19,21,22,23,28,30,31,33,36,37,38,39]:length+=.32
 print('Begin',i,flush=True)
 narrate(line,dest,seed=int(os.getenv('SEED',str(42 if r in ['V','H'] else 65+i%4))),steps=int(os.getenv('STEPS',13)),speed=1.15,duration=round(length,2),reference=(ref+'.wav',ref+'.txt') if ref else None)
 with wave.open(str(dest)) as f:print('Done',i,r,round(f.getnframes()/f.getframerate(),2),flush=True)
