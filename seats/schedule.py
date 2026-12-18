from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/seats')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('seats/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.13
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=.955
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-af',f'atempo={speed}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 start=t-a/48000
 d=len(x)/48000
 print(i,round(t,2),round(d,2),[k['text'] for k in w if k.get('timing')=='estimated'])
 events.append(dict(start=t,end=t+d,words=[max(t,start+k['start']/speed) for k in w]))
 clips.append((round(t*48000),x*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 n=0
 while n<len(words):
  j=len(words)
  if j-n>9:
   j=min(range(n+3,min(n+10,j-1)),key=lambda k:abs(k-n-min(7,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([t if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{0:2.42,1:1.12,2:1.07,3:1.18,4:.81,5:.63,6:1.52,7:1.51,8:.96,9:1.65,10:1.43,11:3.18,12:.69,13:.72,14:1.05}.get(i,.45)
def frame(t):return round(t*30)/30
for i,e in enumerate(events):print(i,round(e["start"],2),np.round(e["words"],2),round(e["end"],2))
print(t)
def at(i,j=0):return events[i]['words'][j]
def end(i):return events[i]['end']
hits=[frame(end(0)+.05),frame(end(11)+.37)]
shots=list(map(frame,[0,hits[0]-.18,at(1,8),at(2)-.3,end(2)-.34,at(4)-1,at(4,3)-.24,at(5)-.16,at(5,15),at(6)-.44,at(6,6),end(6)+.35,at(7,4)-.08,at(7,9)-.34,at(8)-.36,at(10)-.52,at(10,3),at(10,9)-.12,at(10,16),at(10,20),at(11)-.43,at(11,13)-.36,hits[1]-.18,at(13)-.45,at(14)-.1,t]))
cuts=[shots[k] for k in [0,3,5,9,14,15,20,25]]
print(hits,shots,np.diff(shots).round(2))
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('seats/timing.json').write_text(json.dumps(dict(hits=hits,shots=shots,cuts=cuts,subs=subs,events=events),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'khan-dai-bac-thang.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
