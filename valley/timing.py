from voice import *
import numpy as np
from scipy.io import wavfile
cuts=[0];shots=[];subs=[];clips=[]
def tc(s):
 n=round(s*1000)
 return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
split=[[0,3,7,10],[0,4,10],[0,4,10],[0,4,9,13],[0,5,8,11],[0,4,8,11],[0,4,11]]
for i,line in enumerate(lines):
 start=cuts[-1]
 j=p/f'{i}.json'
 if j.exists():
  w=json.loads(j.read_text(encoding='utf8'))
  words=line.split()
  assert len(w)==len(words),(i,len(w),len(words))
  end=w[-1]['end']
  dur=round(max(end+.87,min(end+1.5,split[i][-1]))*30)/30
  lead=(dur-end)*.38
  a=0
  while a<len(w):
   b=min(a+8,len(w))
   for n in range(a,b):
    if words[n][-1] in '.?!:,' and (n+1-a>=4 or words[n][-1] in '.?!'):b=n+1;break
   if len(w)-b<=2 and words[b-1][-1] not in '.?!':b=len(w)
   if b<len(w) and words[b-1][-1] not in '.?!:,' and len(w)-b<4:b-=2
   t=start+lead+w[a]['start'];until=start+lead+min(w[b-1]['end']+.19,w[b]['start'] if b<len(w) else dur-lead)
   subs.append([t,until,' '.join(words[a:b])]);a=b
  if i<2:x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
  else:x=wavfile.read(p/f'{i}.wav')[1]
  clips.append((round((start+lead)*48000),x))
 else:dur=split[i][-1]
 shots.extend([round((start+dur*v/split[i][-1])*30)/30 for v in split[i][:-1]])
 cuts.append(round((start+dur)*30)/30)
shots.append(cuts[-1])
print(cuts,len(clips),shots)
Path('valley/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs),ensure_ascii=False),encoding='utf8')
if len(clips)==7:
 assert ' '.join(s[2] for s in subs)==' '.join(lines)
 assert all('cầu cạn' not in a[2].lower() for a in subs[:-1])
 (p/'duong-deo.srt').write_text('\n'.join(f'{i+1}\n{tc(a)} --> {tc(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
 track=np.zeros(round(cuts[-1]*48000))
 for a,x in clips:track[a:a+len(x)]=x*.8/max(abs(x))
 wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
