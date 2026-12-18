from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/frost')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('frost/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.13
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=1.075 if i in (0,1,2,3,15,16) else .93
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
 t+=d+{2:.5,3:1.16,4:.87,6:1.12,7:1.18,8:1.34,9:.71,11:.8,12:1.27,13:.87,14:.89,16:1.065}.get(i,.45)
def frame(t):return round(t*30)/30
shots=[0]+[frame(events[i]['start']-.14) for i in [1,3,4,5,6,7,9,10,12,13,14,15]]+[frame(t)]
shots[3]=frame(events[4]['words'][5])
cuts=[shots[n] for n in [0,2,4,6,7,9,11,13]]
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.65 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('frost/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'nha-kinh.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
