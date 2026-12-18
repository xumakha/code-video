from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/knock')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('knock/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.416
roles=json.loads(Path('knock/roles.json').read_text(encoding='utf8'))
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=1.055 if roles[i]=='Kể' else 1.01
 pitch={'Minh':1.063,'Linh':1.123,'Khải':.929,'Bà cụ':1.038}.get(roles[i],1)
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-af',f'aresample=48000,asetrate={round(48000*pitch)},aresample=48000,atempo={speed/pitch}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 start=t-a/48000
 d=len(x)/48000
 print(i,round(t,2),round(d,2),[k['text'] for k in w if k.get('timing')=='estimated'])
 events.append(dict(start=t,end=t+d,who=roles[i],words=[max(t,start+k['start']/speed) for k in w]))
 clips.append((round(t*48000),x*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 n=0
 while n<len(words):
  j=len(words)
  if j-n>9:
   j=min(range(n+3,min(n+10,j-1)),key=lambda k:abs(k-n-min(7,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([t if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{1:3.03,2:.81,4:2.16,5:.73,6:.67,7:.98,8:1.32,9:1.44,10:.73,11:.698,12:1.15,15:.63,16:2.153,19:1.81,21:1.56,22:3.96,23:1.741,25:.77,24:.72,26:1.24,27:1.54,28:2.28,29:1.52}.get(i,.475)
def frame(t):return round(t*30)/30
def at(i,r=0):
 e=events[i]
 return e['start']-.12 if r==0 else e['start']+r*(e['end']-e['start'])
def end(i):return events[i]['end']
hits=[[end(i)+gap+k for k in [0,.31,.772]] for i,gap in [(1,.087),(1,1.831),(22,.213),(28,.112)]]
shots=[frame(v) for v in [0,at(0,.45),at(1),at(3),at(4),at(5),at(6),at(7),at(8),at(9),at(9,.464),at(9,.741),at(10),at(10,.5),at(11),at(11,.412),at(12,.72),at(13),at(14),at(15),at(16),at(16,.686),end(16)+.093,at(17),at(18),at(19),at(19,.676),at(20),at(21),at(22),end(22)-.163,end(22)+1.61,at(23),at(23,.33),at(23,.643),at(24),at(25),at(27),at(27,.47),at(28),at(29),t]]
cuts=[shots[n] for n in [0,3,5,9,14,17,23,27,32,37,41]]
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.65 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('knock/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events,hits=hits),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'ba-tieng-go.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
