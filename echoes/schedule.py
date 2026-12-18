from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/echoes')
lines=Path('echoes/narration.txt').read_text('utf-8-sig').splitlines()
roles=['Kể']*len(lines)
events=[];subs=[];clips=[];t=.12
for i,line in enumerate(lines):
 words=line.split()
 speed=1.235 if i not in (28,36,41,48) else 1.11
 src=p/f'{i}.mp3'
 pitch={28:1.22,16:1.14,41:1.14,48:.965}.get(i,1.018)
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-af',f'aresample=48000,asetrate={round(48000*pitch)},aresample=48000,atempo={speed/pitch}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 # Shorten only long silent intervals between clauses.
 levels=abs(x[:len(x)//480*480].reshape(-1,480)).max(axis=1)
 edges=np.diff(np.r_[0,(levels<.004).astype(int),0])
 for a,b in reversed(list(zip(np.where(edges==1)[0],np.where(edges==-1)[0]))):
  if b-a>22:x=np.r_[x[:(a+9)*480],x[(b-8)*480:]]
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
 n=0
 while n<len(words):
  j=len(words)
  if j-n>9:
   j=min(range(n+3,min(n+10,j-1)),key=lambda k:abs(k-n-min(7,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([t if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{1:.39,14:.46,20:.46,26:.35,28:.55,33:.58,35:1.23,36:.39,37:1.04,38:1.57,39:1.45,41:.43,48:1.59}.get(i,.15)
shots=[0]+[round((e['start']-.09)*30)/30 for e in events[1:]]+[round(t*30)/30]
cuts=shots;hits=[[events[i]['end']+.13+j*step for j in range(n)] for i,n,step in [(35,3,.31),(37,2,.36),(38,5,.245),(39,4,.275)]]
assert all(g[-1]+.2<shots[k+1] for g,k in zip(hits,[35,37,38,39]))
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.48 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('echoes/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events,hits=hits),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'tieng-keu-cuu.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
