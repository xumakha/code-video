from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/pool')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('pool/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.026
roles=['Kể']*20
for i,line in enumerate(lines):
 import sys
 words=line.split()
 speed=1.15
 src=p/f'{i}.mp3'
 if (p/f'new{i}.mp3').exists():src=p/f'new{i}.mp3'
 pitch=1
 x=np.ones(round(max(.55,len(words)*.218)*48000))*.11 if '--draft' in sys.argv and not src.exists() else np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-af',f'aresample=48000,asetrate={round(48000*pitch)},aresample=48000,atempo={speed/pitch}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')

 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-1000);b=min(len(x),nz[-1]+1180)
 x=x[a:b].copy()
 # Shorten only silence between spoken phrases.
 quiet=np.max(abs(x[:len(x)//480*480].reshape(-1,480)),axis=1)<.0024
 spans=np.where(np.diff(np.r_[0,quiet,0]))[0].reshape(-1,2)
 for l,h in spans[::-1]:
  if h-l>21:
   x=np.r_[x[:(l+8)*480],x[(h-9)*480:]]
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
 chunks=[[5,5],[5],[4,4],[3],[3],[5,4],[5,3],[5,3,5],[5,4],[5,4,5],[6],[3,6,3],[5,5],[4,4],[4,3,4,6,4],[6,6,3],[4],[6],[5],[5]]
 n=0
 for length in chunks[i]+[len(words)]:
  if n>=len(words):break
  j=min(n+length,len(words))
  subs.append([events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+(.35 if i==19 else .131)
def frame(t):return round(t*30)/30
def at(i,r=0):
 e=events[i]
 return e['start']-.028 if r==0 else e['start']+r*(e['end']-e['start'])
def end(i):return events[i]['end']
def w(i,k):return events[i]['words'][k]
groups=[
[0,w(0,10),at(1)],
[at(2),at(2,.437),at(3),at(4)],
[at(5),at(6)],
[at(7),at(7,.44),at(8)],
[at(9),at(10)],
[at(11),at(12)],
[at(13),at(14),w(14,9),w(14,20)],
[at(15),at(16),at(16,.61)],
[at(17),w(17,6),at(18),at(18,.503),events[19]['start']]]
hits=[]
shots=list(map(frame,sum(groups,[])+[t]))
cuts=list(map(frame,[a[0] for a in groups]+[t]))
for n,(a,b) in enumerate(zip(shots,shots[1:])):print(n,round(a,2),round(b-a,2))
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.38 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('pool/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events,hits=hits),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'vi-khach-den-truoc.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
