import numpy as np,json,subprocess,sys,time,os,re,difflib
from pathlib import Path
from scipy.signal import butter,sosfilt
from faster_whisper import WhisperModel
import soundfile as sf
sys.path.insert(0,'core/audio')
from synth_audio import synth_sfx
from background import preferred_bed
p=Path('out/khoakeo');sr=48000
m=WhisperModel(str(next(Path('D:/VoiceStudio/Models/asr').rglob('model.bin')).parent),device='cpu',compute_type='int8',cpu_threads=4)
script=json.loads((p/'script.json').read_text(encoding='utf8'))
cuts=[0,9,18,29,39,51,61,74,84,95]
v=np.zeros(95*sr);cues=[]
for i,ls in enumerate(script):
 f=p/f'v{i}.wav'
 while not f.exists():time.sleep(2)
 time.sleep(.3)
 a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-af','atempo=1.15','-ar','48000','-ac','1','-f','f32le','-']),'<f4').copy()
 nz=np.flatnonzero(abs(a)>.004);a=a[max(0,nz[0]-2000):nz[-1]+3000];a*=min(.81/max(abs(a)),.115/np.sqrt(np.mean(a*a)))
 length=len(a)/sr;start=cuts[i]+min(.38,(cuts[i+1]-cuts[i]-length)*.5) if i!=8 else 94.96-length
 assert start>=cuts[i]-.08,(i,length)
 n=round(start*sr);v[n:n+len(a)]=a
 fn=p/f'words{i}.json'
 if not fn.exists():
  seg,_=m.transcribe(a[::3].copy(),language='vi',word_timestamps=True,beam_size=4)
  fn.write_text(json.dumps([(w.word,w.start) for s in seg for w in s.words]))
 words=json.loads(fn.read_text()); print(i,start,length,''.join(w[0] for w in words),flush=True)
 norm=lambda x:re.sub(r'[^\w]','',x.lower())
 raw=' '.join(ls).split();d=difflib.SequenceMatcher(None,list(map(norm,raw)),[norm(w[0]) for w in words])
 times={j+k:words[b+k][1] for j,b,l in d.get_matching_blocks() for k in range(l)}
 times[0]=0;times[len(raw)]=length
 ts=np.interp(range(len(raw)+1),sorted(times),[times[k] for k in sorted(times)])+start
 ix=0
 for line in ls:
  w=line.split();chunks=round(len(w)/7+.25) or 1
  if i==8 and 'Chúc' in line:chunks=1
  for j in range(chunks):
   count=round((len(w))/(chunks-j));cues.append([round(ts[ix],3),round(ts[ix+count],3),' '.join(w[:count])]);w=w[count:];ix+=count
(p/'cues.json').write_text(json.dumps(cues,ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'phu-de.srt').write_text(''.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n\n' for i,(a,b,s) in enumerate(cues)),encoding='utf8')
mix=np.column_stack([v,v]);music=preferred_bed(v,sr)
if music is not None:mix+=music
def add(t,a):
 n=round(t*sr);mix[n:n+len(a)]+=a
for j,t in enumerate([1,2,3,4,5,6,7,8,*np.arange(9,12.4,.13),13.1,18.4,20,24.6,27,34.2,37.6,40,42,44,46,48,51.6,52.5,53.4,54.3,55.2,60,65,68,70,78,84.8]):
 add(t,synth_sfx('click' if t not in [24.6,34.2,60,65] else 'pop',seed=j+42)*.11)
rng=np.random.default_rng(29)
for t,d in [(69,.0+3.4),(74.6,3.2),(80,1.3),(81.4,1.2),(82.7,1.1),(87.6,1),(90.25,.55),(90.91,.6)]:
 x=np.arange(round(d*sr))/sr;u=x/d
 noise=sosfilt(butter(3,[1200,8700],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(x)))
 a=noise*(.18+(.5+.5*np.cos(6.283*(38*u+12*u*u)))**4)*np.sin(np.pi*u)**.45*(.19 if t>=87 else .052)
 add(t,np.column_stack([a,a]))
sf.write(p/'raw.wav',mix,sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'raw.wav'),'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',str(p/'final.wav')],check=True)
