"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/town')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/nubmers.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/nubmers.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('town/timing.json').read_text())['shots']
def at(q):return np.interp(q,np.arange(len(shots)),shots)
def env(t,d,a=.03,b=.03):return np.sin(np.pi/2*np.minimum(1,np.maximum(0,np.minimum(t/a,(d-t)/b))))**2
def add(q,w,amp,pan=0):
    n=round(at(q)*sr)
    w=w*(amp/np.maximum(.001,np.abs(w).max()))
    fx[n:n+len(w)]+=w[:,None]*np.sqrt([1-pan,1+pan])
def clock(d): return np.arange(round(sr*d))/sr
def noise(t,lo,hi):
    a=sosfilt(butter(2,[lo,hi],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(len(t)))
    return a/np.std(a)
def hit(q,f=140,gain=.036,metal=False,pan=0):
    t=clock(.42)
    w=.48*noise(t,460,4200)*np.exp(-t*96)
    for h,k in [(1,1),(2.17,.49),(2.78,.25),(5.1,.17)]:
        w+=k*np.sin(2*np.pi*f*h*t)*np.exp(-t*(13 if metal else 27)*h**.35)
    add(q,w*env(t,.42,.002,.036),gain,pan)
def chime(q,f=960):
    t=clock(.68)
    w=np.sin(2*np.pi*f*t)+.29*np.sin(2*np.pi*f*2.003*t)
    add(q,w*env(t,.68,.008,.05)*np.exp(-6*t),.012)
for event in json.loads(Path('town/timing.json').read_text())['events']:
    if event['who']=='N':continue
    for k,t0 in enumerate(event['ticks']):
        hit(np.interp(t0,shots,np.arange(len(shots))),870-k*46,.006 if t0<55 else .004)
for q in [.49,.562,2.785,6.06,6.15,9.33,11.56]:
    t=clock(.193)
    add(q,np.sin(2*np.pi*t*(1760+1140*t+360*np.sin(t*16)))*env(t,.193,.041,.11),.004,-.32)
for q in [4.27,4.47,4.67,6.16,6.36,6.54,11.58,11.72,11.88,12.18,12.31,12.43,12.57,12.73]:hit(q,117,.015)
hit(3.147,548,.019,True)
hit(4.12,190,.014)
chime(8.03,1152);chime(10.05,914)
for q in [7.05,10.29,10.39,10.55,10.803,14.64,17.83]:
    t=clock(.253);add(q,noise(t,1250,4600)*env(t,.253,.062,.119),.013)
hit(12.95,117,.023)
# Crossfade the saved theme into an original, quieter felt piano ending.
times=np.arange(len(v))/sr
music*=np.interp(times,[0,41,45,50,55,59,62,66.94],[1,1,.34,.15,0,0,0,0])[:,None]
for j,keys in enumerate([[50,57,62,66],[47,54,62,69],[43,55,62,71],[45,52,61,64],[50,57,62,66],[43,55,59,62],[45,52,57,64],[50,57,62,66,74]]):
    for k,n in enumerate(keys):
        onset=42.7+2.89*j+[0,.41,.79,1.49,2.01][k]
        t=clock(min(4.47,len(v)/sr-onset-.02))
        freq=440*2**((n-69)/12)
        w=sum(np.sin(2*np.pi*t*freq*m)*np.exp(-t*(.79+.37*m))/m**2 for m in [1,2.003,3.01])
        w*=env(t,len(t)/sr,.016,.5)
        i=round(onset*sr)
        music[i:i+len(t)]+=w[:,None]*(.009 if 55<onset<60 else .016)
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
