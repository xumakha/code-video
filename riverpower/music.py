"""Score the riverpower using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/riverpower')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/background.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/background.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('riverpower/timing.json').read_text())['shots']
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



music*=.73
for q in [13.13,32.21,32.6,34.23,34.37]:chime(q,725 if q<14 else 926)
for q in [2.28,10.38,12.41,12.9,14.38,14.57,14.79,23.32,23.53,23.76,27.19,28.26,30.45]:hit(q,226,.033,True)
for j in range(13):hit(10.59+j*.12,164,.021)
for a,b,l,h,amp in [(0,1.02,150,815,.019),(5,10.51,135,1750,.032),(10.58,15.6,99,1178,.024),(20,24,220,1320,.021),(28.9,30.35,121,1760,.034)]:
 dt=at(b)-at(a)-.02;x=clock(dt)
 add(a,noise(x,l,h)*env(x,dt,.36,.51)*(.81+.16*np.sin(x*3)),amp)
for a in [16,17]:
 x=clock(1.87);add(a+.25,noise(x,340,2530)*env(x,1.87,.13,.34),.029)
for a,b in [(12.15,15.86),(29.36,31.14)]:
 dt=at(b)-at(a)-.06;x=clock(dt)
 add(a,(np.sin(2*np.pi*95*x)+.28*np.sin(2*np.pi*190*x))*env(x,dt,.42,.54),.007)
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
