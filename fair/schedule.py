from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/fair')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('fair/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.13
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=1.0
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-af',f'atempo={speed}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 start=t-a/48000
 d=len(x)/48000
 print(i,round(t,2),round(d,2),[k['text'] for k in w if k.get('timing')=='estimated'])
 events.append(dict(start=t,end=t+d,words=[max(t,start+k['start']/speed) for k in w]))
 clips.append((round(t*48000),x*(.77 if i==16 else 1)*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 n=0
 while n<len(words):
  j=len(words)
  if j-n>6:
   j=min(range(n+3,min(n+7,j-1)),key=lambda k:abs(k-n-min(5,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([t if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{0:.39,1:.62,2:.42,3:1.05,4:.42,5:1.17,6:.49,7:1.17,8:1.07,9:.91,10:.41,11:.71,12:.49,13:4.26,14:.9,15:1.12,16:1.73,17:1.44,18:.54,19:1.06}[i]
def frame(t):return round(t*30)/30
for i,e in enumerate(events):print(i,round(e["start"],2),np.round(e["words"],2),round(e["end"],2))
print(t)
def at(i,j=0):return events[i]['words'][j]
def end(i):return events[i]['end']
def start(i):return events[i]['start']
shots=list(map(frame,[0,at(1,3),start(2)-.12,at(3,5)-.18,at(3,10),at(3,14),start(4)-.16,at(4,8),start(5)-.2,start(6)-.21,start(7)-.11,at(7,10),at(7,16),start(8)-.16,start(8)+1.19,at(8,12)-.19,start(9)-.21,at(9,5),start(10)-.14,start(11)-.24,start(12)-.28,at(12,7),start(13)-.17,end(13)+.21,start(14)-2.58,start(14)-1.23,start(14)+.73,start(15)-.39,start(16)-.22,at(16,2)+.03,start(17)-.24,at(17,4),at(17,9),start(18)-.29,at(18,10),at(18,16),start(19),t]))
cuts=[shots[k] for k in [0,2,6,9,13,18,20,23,30,37]]
hits=[]
for i,(a,b) in enumerate(zip(shots,shots[1:])):print(i,round(a,2),round(b-a,2))
print(hits,shots,np.diff(shots).round(2))
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('fair/timing.json').write_text(json.dumps(dict(hits=hits,shots=shots,cuts=cuts,subs=subs,events=events),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'vong-du-quay.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
