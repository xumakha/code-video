from pathlib import Path
import re,json,subprocess
import numpy as np
from scipy.io import wavfile
p=Path('out/town')
lines=Path('town/narration.txt').read_text(encoding='utf8').splitlines()
lengths=[4.8,2.88,2.94,5.58,1.85,1.95,2.55,5,4.68,3.91,4.2,3.29,3.08,1.22,1.24,1.29,1.62,3.08,2.78,2.77,6.29]
shots=[int(n)/30 for n in np.r_[0,np.cumsum(np.rint(np.array(lengths)*30))]]
cuts=[shots[i] for i in [0,3,6,8,10,12,18,21]]
assert 65<=shots[-1]<=85
tracks={};events=[];subs=[]
def clip(i,actor,shot,offset,count,groups,lo=0,hi=None):
 w=json.loads((p/('start.json' if i==0 else f'{i}.json')).read_text(encoding='utf8'))
 hi=hi or len(w)
 assert len(w)==len(lines[i].split())
 file=p/('start.mp3' if i==0 else f'{i}.mp3' if i<7 else f'role{i}.mp3')
 a=0 if not lo else (w[lo-1]['end']+w[lo]['start'])/2
 b=50 if hi==len(w) else (w[hi-1]['end']+w[hi]['start'])/2
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-ac','1','-ar','48000','-f','f32le','-']),'<f4')[round(a*48000):round(b*48000)].copy()
 x*=min(.87/max(abs(x)),.103/np.sqrt(np.mean(x*x)))
 x[:240]*=np.linspace(0,1,240);x[-240:]*=np.linspace(1,0,240)
 st=shots[shot]+offset-a;n=round((st+a)*48000)
 voice=tracks.setdefault(actor,np.zeros(round(shots[-1]*48000)))
 voice[n:n+len(x)]+=x
 row={'who':actor,'start':st+w[lo]['start'],'end':st+w[hi-1]['end'],'initial':count,'ticks':[st+v['end'] for v in w[lo:hi]]}
 events.append(row)
 print(i,shot,round(row['start'],2),round(row['end'],2),actor,count-(hi-lo))
 for j,k in zip([lo]+groups,groups+[hi]):
  end=st+w[k-1]['end']+.15
  if k<hi:end=min(end,st+w[k]['start'])
  subs.append([st+w[j]['start'],end,' '.join(lines[i].split()[j:k])])
clip(7,'A',0,.02,100,[])
clip(0,'N',0,.74,0,[4,10],0,15)
clip(8,'B',1,.07,2,[])
clip(0,'N',1,.93,0,[22],15)
clip(9,'Minh',3,.93,100,[4])
clip(10,'Mom',3,3.46,100,[])
clip(1,'N',4,.48,0,[5])
clip(11,'Pal',6,.59,78,[])
clip(2,'N',7,.21,0,[6,12])
clip(3,'N',8,.36,0,[8,16,21])
clip(4,'N',10,.56,0,[6,13,16])
clip(5,'N',12,2.25,0,[6,12,16,20,25,29])
clip(12,'Mom',18,.52,4,[])
clip(13,'Minh',19,.56,91,[])
clip(6,'N',20,.63,0,[5,11])
assert all(s[0]<s[1] for s in subs)
assert all(b[0]>=a[1] for a,b in zip(subs,subs[1:]))
for actor,x in tracks.items():wavfile.write(p/(actor+'.wav'),48000,(x*32767).astype('int16'))
full=sum(tracks.values());assert max(abs(full))<1
wavfile.write(p/'narration.wav',48000,(full*32767).astype('int16'))
Path('town/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'100-tu-moi-ngay.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
print(shots)
