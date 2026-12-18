"""Score the escalator using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/escalator')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/background.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/background.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('escalator/timing.json').read_text())['shots']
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



music*=.88
def sec(t):return np.interp(t,shots,np.arange(len(shots)))
for k in [0,3,18,24,33,34]:
 chime(k+.14,782);chime(k+.21,1046)
for k in [1,32]:
 for j,t in enumerate(np.arange(at(k)+.075,at(k+1)-.12,.175)):hit(sec(t),136+j%2*44,.044)
for q in [4.4,5.56,8.06,9.26,9.57,10.31,13.1,14.1,14.59,20.24,23.46,24.29,25.16,26.26,27.83,29.25,30.16,33.12]:
 hit(q,355,.055,True)
for a,b in [(4.4,7),(10.6,12.91),(15.2,19),(22,29.8),(30.2,32),(33,35)]:
 dt=at(b)-at(a)-.01
 x=clock(dt)
 add(a,(noise(x,136,540)*.16+np.sin(2*np.pi*93*x)+.41*np.sin(2*np.pi*187*x))*env(x,dt,.32,.33),.012)
 for j in np.arange(at(a)+.12,at(b)-.5,.387):hit(sec(j),177,.017,True)
x=clock(.73);add(6.46,np.sin(2*np.pi*(690*x-393*x*x))*env(x,.73,.018,.13),.051)
hit(7.14,125,.098);hit(32.57,120,.084)
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
