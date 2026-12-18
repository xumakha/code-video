from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/dad')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('dad/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.08
roles=json.loads(Path('dad/roles.json').read_text(encoding='utf8'))
for i,line in enumerate(lines):
 import sys
 words=line.split()
 speed=1
 src=p/'take0.mp3' if i==30 else p/f'{i}.mp3'
 if i in [12,16,21]:src=p/f'mom{i}.mp3'
 pitch={'Kể':1.055,'Minh':1.055,'Mẹ':1.194,'Mẹ trẻ':1.204,'Bố':.915}.get(roles[i],1)
 if src.stem.startswith('mom'):pitch=1.025 if i==21 else .987
 x=np.ones(round(max(.55,len(words)*.275)*48000))*.11 if '--draft' in sys.argv and not src.exists() else np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-af',f'aresample=48000,asetrate={round(48000*pitch)},aresample=48000,atempo={speed/pitch}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 d=len(x)/48000
 weights=np.array([1+.066*(len(v)-4)+.9*v.endswith(('.','…','?'))+.42*v.endswith(',') for v in words])
 ticks=(np.cumsum(weights)-weights)/weights.sum()*d
 power=np.mean(abs(x[:len(x)//480*480].reshape(-1,480)),axis=1)
 for j in range(1,len(words)):
  a,b=round((ticks[j]-.103)*100),round((ticks[j]+.103)*100)
  a=max(a,round(100*ticks[j-1])+8)
  if a<b and b<len(power):ticks[j]=(a+np.argmin(power[a:b]+.001*abs(np.arange(a,b)-100*ticks[j])))/100
 print(i,round(t,2),round(d,2))
 events.append(dict(start=t,end=t+d,who=roles[i],words=list(t+ticks)))
 x[:200]*=np.linspace(0,1,200);x[-440:]*=np.linspace(1,0,440)
 clips.append((round(t*48000),x*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 chunks=[[4,5,6,4],[5],[6,6],[4,3,5,4],[5,4,5,3],[3,5],[3,4,5,4],[3,3],[5],[2,5,4],[5,5],[2,4],[3,4,2],[6,4,5],[6],[5,4,6],[5],[4,6,3,3,3],[2,3],[1],[1],[5,4],[4],[5],[3,2],[2],[3,5,4],[2,5],[4,6,4],[5,4],[2,3],[3]]
 n=0
 for length in chunks[i]+[len(words)]:
  if n>=len(words):break
  j=min(n+length,len(words))
  subs.append([0,0,' '.join(words[n:j])])
  n=j
 t+=d+{0:.79,1:.96,2:.68,3:1.12,4:1.03,5:1.25,6:1.04,7:.64,8:.99,9:.82,10:.87,11:.69,12:.82,13:1.04,14:1.28,15:.51,16:.93,17:1.44,18:1.62,19:.9,20:2.2,21:.68,22:1.78,23:.86,24:1.21,25:2.33,26:.75,27:1.07,28:1.94,29:1.33,30:1.18,31:4.32}[i]
# Extend shot holds in proportion to the spaces available
extra=(158-t)/27 if t<158 else 0
for i,e in enumerate(events):
 dt=extra*(i-int(i>15)-int(i>18)-int(i>19)-int(i>20))
 for k in ['start','end']:e[k]+=dt
 e['words']=[v+dt for v in e['words']]
 clips[i]=(round(e['start']*48000),clips[i][1]*(.79 if i==31 else .93 if i>5 and i!=7 else 1))
t=events[-1]['end']+4.32
n=0
for e,line in zip(events,lines):
 j=0
 while j<len(line.split()):
  sub=subs[n];sub[0]=e['words'][j];j+=len(sub[2].split());sub[1]=e['end'] if j==len(line.split()) else e['words'][j];n+=1
def frame(t):return round(t*30)/30
def at(i,r=0):
 e=events[i]
 return e['start']-.12 if r==0 else e['start']+r*(e['end']-e['start'])
def end(i):return events[i]['end']
def w(i,k):return events[i]['words'][k]
groups=[
[0,at(1)],
[at(2),at(2,.48),at(3)],
[at(4),at(4,.44),at(5)-.52],
[at(6)-.45,at(6,.23),at(7)-.41,at(8)],
[at(9),at(9,.49),at(10,.29),at(11)],
[at(12),at(13,.45),at(14)-.58],
[at(15),at(15,.73),at(17),at(17,.42)],
[at(18),at(18,.54),at(21)-.55],
[at(23),at(24),at(25)+.21,end(25)+.13],
[at(26)-.54,at(26,.51),at(27),at(28),at(28,.47)],
[at(29)-.59]]
hits=[]
shots=list(map(frame,sum(groups,[])+[t]))
cuts=list(map(frame,[a[0] for a in groups]+[t]))
for n,(a,b) in enumerate(zip(shots,shots[1:])):print(n,round(a,2),round(b-a,2))
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.65 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('dad/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events,hits=hits),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'buc-tuong-cua-bo.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
