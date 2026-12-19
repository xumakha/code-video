from pathlib import Path
import sys,subprocess as sp,json,re
import numpy as np
from scipy.io import wavfile
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/pizza36')
sr=48000
v=np.zeros(sr*85)
cuts=[0,8,17,27,36,48,59,71,85]
subs=[]
for i,ls in enumerate(json.loads((p/'script.json').read_text(encoding='utf8'))):
 raw=sp.check_output(['ffmpeg','-loglevel','error','-i',str(p/f'v{i}.wav'),'-af','atempo=1.15','-ar','48000','-f','f32le','-'])
 a=np.frombuffer(raw,'<f4')
 a=a*.11/max(.001,np.std(a))
 n=len(a)//480
 vol=np.std(a[:n*480].reshape(-1,480),axis=1)
 phrases=[]
 for l in ls:
  for s in re.split(r'(?<=[.,!?]) ',l):
   w=s.split()
   k=(len(w)+8)//9
   for j in range(k):phrases.append(' '.join(w[round(len(w)*j/k):round(len(w)*(j+1)/k)]))
 weights=[len(s.split())+.8*int(s[-1] in '.!?…') for s in phrases]
 bounds=[0]
 for j in range(1,len(weights)):
  x=n*sum(weights[:j])/sum(weights)
  candidates=np.arange(max(bounds[-1]+22,int(x-32)),min(n-10,int(x+32)))
  bounds.append(int(candidates[np.argmin(np.convolve(vol,np.ones(6)/6,'same')[candidates]+.022*((candidates-x)/32)**2)]))
 bounds.append(n)
 start=cuts[i]*sr+3600
 extra=max(0,int((cuts[i+1]-cuts[i]-.19)*sr)-len(a))
 gaps=sum(s[-1] in '.!?…' for s in phrases[:-1])
 for j,s in enumerate(phrases):
  b=a[bounds[j]*480:bounds[j+1]*480].copy()
  b[:160]*=np.linspace(0,1,160);b[-160:]*=np.linspace(1,0,160)
  v[start:start+len(b)]=b
  subs.append([start/sr,(start+len(b))/sr,s])
  start+=len(b)
  if s[-1] in '.!?…':start+=extra//max(1,gaps)
 print(i,subs[-1],flush=True)
def stamp(t):
 m=round(t*1000)
 return f'00:{m//60000:02}:{m//1000%60:02},{m%1000:03}'
(p/'subs.json').write_text(json.dumps(subs))
(p/'cua-tu-dong.srt').write_text(''.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
(p/'post.txt').write_text('Hai tay ôm tám hộp pizza, bạn mở cửa kiểu gì? 🍕\n\nMột tấm ván, vài chiếc ròng rọc và những vị khách bốn chân ở tiệm pizza số 36.\n\n#BanDaPhatMinhRa #Pizza #Shorts',encoding='utf8')
fx=np.zeros_like(v)
rng=np.random.default_rng(36)
def note(arr,t,f,d,g,slide=0,noise=0):
 i=round(t*sr)
 a=arr[i:i+round(d*sr)]
 u=np.arange(len(a))/sr
 phi=2*np.pi*(f*u+slide*u*u/2)
 a+=g*(np.sin(phi)+.29*np.sin(2*phi)+noise*rng.normal(size=len(u)))*np.exp(-5*u/d)*np.minimum(1,u*380)
# Preserve the original Foley sequence after removing the synthesized music.
rng.standard_normal(85*(round(.53*sr)+6*round(.22*sr))+128*round(.38*sr)+round(.83*sr))
track=Path.home()/'.code-video/monkeys-spinning-monkeys.mp3'
bg=preferred_bed(v,sr,path=track)
if bg is None: raise FileNotFoundError(track)

for t in [*np.arange(.16,4,.32),*np.arange(20,23.6,.32),*np.arange(71,74,.32),*np.arange(77.5,81.4,.32),11.16,19.39,34,40.25,53,74.19,80.6]:
 note(fx,t,124,.22,.066,-195,.25)
for t in [*np.arange(12.86,13.86,.12),14.12,18.41,29.95,35.1,41.5,54.44,61,66.6,70.6,77.19,81.96,84.88]:
 note(fx,t,rng.uniform(170,420),.32,.097,-510,.4)
for t in [11.3,17.12,28.69,53.3,60.22,65.18,68.58,75.58,80.5,82.3,84]:
 note(fx,t,210,.89,.024,350,1)
for t in [5.26,12.58,22.42,23.2,24,59.8,82]:
 note(fx,t,580,.45,.045,-1000 if t<20 else 930)
wavfile.write(str(p/'mix.wav'),sr,(np.tanh((v+fx)[:,None]*1.36+bg*1.1)*31400).astype('int16'))
