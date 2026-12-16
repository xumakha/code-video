import sys,json,subprocess
from pathlib import Path
sys.path.insert(0,'core/audio')
p=Path('out/valley-ta')
import numpy as np
from scipy.io import wavfile
from scipy import signal
from synth_audio import synth_sfx
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
N=len(v);dur=N/sr
track=np.zeros((N,2),'float32')
rng=np.random.default_rng(491)
def put(at,x,gain,pan=0):
 a=round(at*sr);n=min(len(x),N-a)
 if n<=0:return
 x=x[:n]
 if x.ndim==1:x=x[:,None]
 track[a:a+n]+=x*gain*np.array([1-pan,1+pan])
def note(at,midi,amp,length,pan):
 t=np.arange(int(sr*length))/sr
 phase=2*np.pi*440*2**((midi-69)/12)*t
 u=(np.sin(phase)+.32*np.sin(phase*2.002)*np.exp(-9*t)+.12*np.sin(phase*3.99)*np.exp(-14*t))
 put(at,u*(1-np.exp(-t*170))*np.exp(-5*t/length),amp,pan)
chords=[[50,57,62,66,69,76],[45,52,61,64,69,73],[47,54,62,66,71,74],[43,50,59,62,69,71]]
original=json.loads(Path('valley/timing.json').read_text(encoding='utf8'))['shots']
shots=json.loads(Path('valley-ta/timing.json').read_text(encoding='utf8'))['shots']
def sync(t):return float(np.interp(t,original,shots))
for j in range(int((dur-1.5)/2.08)+1):
 a=j*2.08
 c=chords[j%4];gain=.75 if 9<=j<14 else (1.17 if j>31 else .96)
 for n,k in enumerate([0,3,2,4,1,3,5,4]):
  if n==6 and j%2 or n in [3,7] and j%3==0:continue
  note(a+n*.26,c[k],gain*(.043 if k<2 else .023),1.25 if k<2 else .6,(-1)**n*.21)
 if j>3:
  for q in [.52,1.56]:
   t=np.arange(4800)/sr
   put(a+q,np.sin(2*np.pi*704*t)*np.exp(-88*t)+.45*rng.normal(size=len(t))*np.exp(-75*t),.014,.1)
for n,key in enumerate([50,57,62,66,69,74]):note(dur-1.61+.095*n,key,.033,1.5,.14)
for a in [.15,.38,3.62,3.94,30.1,65,65.32,70.6]:
 t=np.arange(9500)/sr
 put(sync(a),signal.chirp(t,2440,.2,3380)*np.sin(np.pi*t/.198)**3,.013,.36)
for a,d in [(6.88,3.03),(53.76,11.11)]:
 d=sync(a+d)-sync(a);a=sync(a)
 t=np.arange(int(sr*d))/sr
 phase=2*np.pi*(66*t+10*t*t/d+1.2*np.sin(3*t))
 wind=signal.sosfilt(signal.butter(2,850,fs=sr,output='sos'),rng.normal(size=len(t)))
 put(a,(np.sin(phase)+.47*np.sin(2*phase)+.28*np.sin(4*phase)+2*wind)*np.minimum(1,np.minimum(t,d-t)*3),.031)
for t in [9.85,19.77,29.76,38.56,42.48,53.63,68.6]:put(sync(t),synth_sfx('whoosh'),.092)
for t in [14.16,28.05,52.89,72.04]:put(sync(t),synth_sfx('chime'),.124)
for t in [30.4+.51*i for i in range(5)]+[37.1+.21*i for i in range(5)]+[42.65+.414*i for i in range(6)]+[45.41+.35*i for i in range(6)]+[50+.47*i for i in range(6)]:
 put(sync(t),synth_sfx('click',seed=int(t*10)),.16);note(sync(t),47,.066,.23,0)
t=np.arange(round(1.55*sr))/sr
put(sync(24.18),signal.chirp(t,380,1.55,139)*np.sin(28*t)**4*np.sin(np.pi*t/1.55),.026)
env=signal.fftconvolve(abs(v),np.ones(9000)/9000,mode='same')
track*=1-.52*np.minimum(1,env[:,None]*38)
track+=v[:,None]*.93
track[-24000:]*=np.linspace(1,0,24000)[:,None]
wavfile.write(p/'score.wav',sr,track)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar','48000',str(p/'mix.wav')],check=True)
