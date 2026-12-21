from pathlib import Path
import re,os,json,sys,wave
from town.mac_audio import narrate
p=Path('out/skyfly')
lines=re.findall('“(.*?)”',(p/'brief.txt').read_text())
assert len(lines)==55
roles=['F' if i in (8,20,27,45) else 'H' if i in (9,14,24,46,47,48) else 'V' for i in range(55)]
(p/'lines.json').write_text(json.dumps(list(zip(roles,lines)),ensure_ascii=False))
refs={'F':'out/promise/6'}
for i in list(map(int,sys.argv[1:])) or range(55):
 dest=p/(os.getenv('PREFIX','')+f'{i}.wav')
 if dest.exists():continue
 r=roles[i];ref=refs.get(r)
 line=lines[i].replace('…',',' if i in [0,54] else '.')
 rate=.219 if 38<=i<=44 else .231 if i in (53,54) else .265 if i in (3,4,5,13,17,19,25,26,32,33,34,35,36,37) else .311
 length=len(line.split())*rate+(.159 if 38<=i<=44 or i>=53 else .34)+line.count(',')*.09+line[:-1].count('!')*.16
 if i in [17,27,47,48]:length+=.22
 length*=float(os.getenv('LENGTH','1'))
 print('Begin',i,flush=True)
 narrate(line,dest,seed=int(os.getenv('SEED',str(42 if r in ['V','H'] else 65+i%4))),steps=int(os.getenv('STEPS',13)),speed=1.15,duration=round(length,2),reference=(ref+'.wav',ref+'.txt') if ref else None)
 with wave.open(str(dest)) as f:print('Done',i,r,round(f.getnframes()/f.getframerate(),2),flush=True)
