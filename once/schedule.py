from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/once')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('once/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.13
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=.94 if i<3 else .82 if i in [15,16,17,18,19,37] else .86
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-af',f'atempo={speed}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 start=t-a/48000
 d=len(x)/48000
 print(i,round(t,2),round(d,2),[k['text'] for k in w if k.get('timing')=='estimated'])
 events.append(dict(start=t,end=t+d,who='Nam' if i in [11,19] else 'Hoa' if i==27 else '',words=[max(t,start+k['start']/speed) for k in w]))
 clips.append((round(t*48000),x*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 n=0
 while n<len(words):
  j=len(words)
  if j-n>9:
   j=min(range(n+3,min(n+10,j-1)),key=lambda k:abs(k-n-min(7,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([t if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{12:.5,16:.5,17:.53,18:.47,19:.48,21:.66,27:.58,32:2.86,33:.46,37:1.19}.get(i,.478)
def frame(t):return round(t*30)/30
shots=[0]+[frame(events[i]['start']-.12) for i in [1,2,3,5,7,7,8,9,10,12,13,15,16,18,20,21,22,25,27,28,29,31,33,34,35]]+[frame(t)]
shots[5]=frame(events[6]['words'][-4]-.18)
shots[23]=frame(events[33]['start']-.32)
cuts=[shots[n] for n in [0,3,6,9,12,15,18,21,24,26]]
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.65 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('once/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'co-may-mot-lan.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
