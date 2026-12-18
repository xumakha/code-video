"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/frost')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr)
if music is None:raise FileNotFoundError('Set CODE_VIDEO_MUSIC or install ~/.code-video/background.mp3')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('frost/timing.json').read_text())['shots']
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
def air(a,b,gain):
    d=at(b)-at(a);t=clock(d)
    w=noise(t,137,894)*(.661+.239*np.cos(3.11*t)+.1*np.cos(8*t))
    add(a,w*env(t,d,.39,.48),gain,.124)
air(0,2.13,.027)
air(5.36,5.98,.022)
air(8.26,8.95,.017)
air(9.41,10.5,.022)
for q,f in [(2.128,165),(2.38,126),(2.982,105),(4.25,412),(6.09,158),(6.245,202),(6.374,337),(6.457,363),(6.55,403),(6.648,530),(9.29,372),(9.73,419),(10.03,299)]:
    hit(q,f,.034,q>4)
chime(4.57,946);chime(4.599,1183)
chime(11.113,780);chime(11.185,990)
chime(12.035,784);chime(12.119,1175)
music*=np.interp(np.arange(len(v))/sr,[at(x) for x in [0,2.91,3.21,3.986,4.26,6.97,7.32,9.851,10.32,11.12,12.79,13]],[.96,1,.52,.52,1,1,.74,.74,.61,1,1,0])[:,None]
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
