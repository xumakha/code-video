from pathlib import Path
import re,os,json,sys,wave
from town.mac_audio import narrate
p=Path('out/goodjail')
lines=re.findall('“(.*?)”',(p/'brief.txt').read_text())
assert len(lines)==46
roles=['P' if i in (3,4,36,39,41,44) else 'F' if i in (11,13,15,16,21,23,24) else 'H' if i in (2,10,12,14,20,22,35,37,38,40,42,43,45) else 'V' for i in range(46)]
(p/'lines.json').write_text(json.dumps(list(zip(roles,lines)),ensure_ascii=False))
refs={'P':'out/promise/9','F':'out/promise/6'}
for i in list(map(int,sys.argv[1:])) or range(46):
 dest=p/(os.getenv('PREFIX','')+f'{i}.wav')
 if dest.exists():continue
 r=roles[i];ref=refs.get(r)
 line=lines[i].replace('…',',' if i in [0,9] else '.')
 length=len(line.split())*(.266 if i in [20,22,23,24,26,27,28,29,30,31] else .298)+.32+line.count(',')*.133+line[:-1].count('!')*.125
 if i in [3,6,16,21,39,41,42,44,45]:length+=.32
 print('Begin',i,flush=True)
 narrate(line,dest,seed=int(os.getenv('SEED',str(42 if r in ['V','H'] else 65+i%4))),steps=int(os.getenv('STEPS',14)),speed=1.15,duration=round(length,2),reference=(ref+'.wav',ref+'.txt') if ref else None)
 with wave.open(str(dest)) as f:print('Done',i,r,round(f.getnframes()/f.getframerate(),2),flush=True)
