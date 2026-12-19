from pathlib import Path
import os,sys,subprocess,json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
from synth_audio import synth_sfx
p=Path('out/lang101')
dest=Path(os.environ.get('CODE_VIDEO_DIR') or 'D:/Downloads/video 30/lang-101')
dest.mkdir(parents=True,exist_ok=True)
sr=48000
rate=1.1
nframes=3355
data=json.loads((p/'cues.json').read_text(encoding='utf8'))
voice=np.zeros(nframes*1600)
def sample(t):
 return round(t*sr/rate)
for i,(start,end) in enumerate(data['lines']):
 tag={2:'b',7:'c',9:'b',13:'c',16:'b',19:'d',23:'c',29:'v'}.get(i,'v')
 shift=1.045 if i in [3,7,9,13,14,18,28,29] else .939 if i in [2,4,21,22,23] else 1.074 if i in [8,10] else 1
 raw=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(p/f'{tag}{i}.wav'),'-af',f'aresample=48000,asetrate={round(sr*shift)},aresample=48000,atempo={rate*1.15/shift}','-ar','48000','-ac','1','-f','f32le','-']),'<f4').copy()
 nz=np.flatnonzero(abs(raw)>.005)
 a=max(0,nz[0]-round(1000/rate))
 x=raw[a:nz[-1]+round(1800/rate)]
 x*=min(.84/np.max(abs(x)),.133/np.sqrt(np.mean(x**2)))
 x[:240]*=np.linspace(0,1,240);x[-300:]*=np.linspace(1,0,300)
 if i==6:
  split=sample(2.98/1.15)-a
  x=np.r_[x[:split],np.zeros(sample(1.62)),x[split:]]
 n=sample(start) if i<28 else sample(end)-len(x)
 assert not voice[n:n+len(x)].any()
 voice[n:n+len(x)]=x
 print(i,round((n-sample(start))/48),round((n+len(x)-sample(end))/48))
def stamp(t):
 n=round(t*1000/rate);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(dest/'Nguoi-thu-101-110.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+ ' '.join(w[0] for w in words)+'\n' for i,(a,b,words) in enumerate(data['cues'])),encoding='utf8')
music=preferred_bed(voice,sr,path='D:/Downloads/TEMPOREX - Numbers (Instrumental Perfect intro loop).mp3')
assert music is not None
t=np.arange(len(voice))*rate/sr
music*=np.interp(t,[0,1,44,67,80,87.84,88.04,93,102,111,116,117,123],[.34,1.03,1.03,1.16,.86,.65,0,0,.34,.23,.16,0,0])[:,None]
mix=np.repeat(voice[:,None],2,axis=1)
random=np.random.default_rng(101)
wind=sosfilt(butter(3,[140,950],fs=sr,btype='bandpass',output='sos'),random.normal(size=len(t)))
mix+=(.022*wind*np.interp(t,[0,7.92,8,26,26.4,45,72,88,88.04,123],[1,1,.12,.12,.64,.7,1,1,0,0]))[:,None]
for at in [1.2,1.48,3.8,6.5,26.55,32.6,47.03,47.24,54.05,58.82,65,77.4,82.07,87.65]:
 r=np.arange(11800)/sr
 chirp=.012*np.sin(2*np.pi*(random.uniform(1900,2500)*r+1650*r*r+1.5*np.sin(r*33)))*np.sin(r*12.76)**3
 mix[sample(at):sample(at)+len(r)]+=chirp[:,None]
for j,(at,kind,gain) in enumerate([(9.33,'paper_flip',.26),(28.93,'stamp',.17),(33,'click',.08),(36.59,'paper_flip',.19),(39.51,'click',.06),(57.1,'click',.13),(69.94,'marker',.23),(71.1,'marker',.2),(76.2,'paper_flip',.17),(85.27,'marker',.18),(86.13,'marker',.14),(87.36,'marker',.13),(121.91,'shutter',.64)]):
 x=synth_sfx(kind,seed=j+156)*gain;n=sample(at);mix[n:n+len(x)]+=x[:len(mix)-n]
for slug,track in [('110',mix+music),('110-clean',mix)]:
 raw=p/(slug+'-raw.wav')
 wavfile.write(raw,sr,(track*(.93*32767/np.max(abs(track)))).astype('int16'))
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','loudnorm=I=-14:TP=-1.5:LRA=10','-ar','48000',str(p/(slug+'.wav'))],check=True)
