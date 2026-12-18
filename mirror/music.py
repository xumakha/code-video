"""Score the ten scenes using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/mirror')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/nubmers.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/nubmers.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('mirror/timing.json').read_text())['shots']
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

time=np.arange(len(v))/sr
music*=np.interp(time,[0,at(3.65),at(4),at(17),at(21),at(25),at(29),at(30)],[.89,.76,.23,.15,.01,.36,.35,0])[:,None]
for q in [1.1,1.3,1.5,1.7,1.9,2.08,2.19,2.29,2.38,2.46,15.1,15.45,15.82,16.18,16.54,16.9,23.08,23.22,23.38,23.52,23.66,23.8]:
 hit(q,1220,.026,True,.24)
chime(2.48,1070)
for q in [6.37,11.12,17.42,20.52,21.05,24.22,28.08,32.76]:
 t=clock(1.36)
 add(q,(np.sin(2*np.pi*(88*t-22*t*t))+.23*noise(t,56,215))*np.exp(-3*t)*env(t,1.36,.015,.1),.166)
for q in [6.42,6.58,6.74,11.81,14.1,14.32,14.54,14.76,17.05,17.28,17.51,17.74,20.29,20.76,22.19,22.34,22.49,22.64,22.79]:
 hit(q,93,.078,False,np.sin(q*11)*.49)
for q in [11.83,22.14,25.37]:hit(q,182,.109)
for j in range(6):hit(32.05+j*.099,322,.09,True,(-1)**j*.29)
for freq in [55,55.6,82.4,110.3,165.5]:
 fx+=((.006*np.sin(2*np.pi*freq*time+.32*np.sin(time*2)))*np.interp(time,[0,at(3.75),at(4.22),at(17),at(24.93),at(25),at(29.6),at(32.6),at(32.975)],[0,0,.75,1.32,1.21,0,0,1.66,0]))[:,None]
fx[round(at(32.974)*sr):]=0
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
