"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/wind')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr)
if music is None:raise FileNotFoundError('Set CODE_VIDEO_MUSIC or install ~/.code-video/background.mp3')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('wind/timing.json').read_text())['shots']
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
def wind(a,b,rate,volume,low=160):
    d=at(b)-at(a);t=clock(d)
    w=noise(t,low,low*4)*(.62+.38*np.cos(rate*t*2*np.pi))
    add(a,w*env(t,d,min(.32,d*.2),min(.49,d*.3)),volume,.11)
wind(0,.99,.43,.039)
wind(.27,.82,6,.025,670)
hit(1.36,550,.032)
wind(3.3,5.93,3.86,.021,340)
wind(6.14,9.98,2.57,.016,280)
hit(6.253,230,.024,True)
hit(8.47,437,.033)
chime(8.54,990)
wind(10,12.91,.37,.024)
for q,f in zip([13,13.448,14,14.215,14.54,14.711,14.882],[90,133,168,222,275,309,357]):
    hit(q,f,.041,True)
wind(15,17.95,.59,.031)
hit(20.37,493,.032)
chime(20.45,659)
wind(21,23.99,.6,.024)
congrats=np.interp(json.loads(Path("wind/timing.json").read_text(encoding="utf8"))["subs"][-3][0],shots,np.arange(len(shots)))
chime(congrats,784)
chime(congrats+.05,1175)
music*=np.interp(np.arange(len(v))/sr,[at(x) for x in [0,5.9,6,8.42,8.7,17.9,18,19.8,20,23.88,24]],[1,1,.69,.69,1,1,.69,.69,1,1,0])[:,None]
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
