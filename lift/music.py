"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/lift')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr)
if music is None:raise FileNotFoundError('Set CODE_VIDEO_MUSIC or install ~/.code-video/background.mp3')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('lift/timing.json').read_text())['shots']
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
def motor(a,b,f,volume=.014,pan=.0):
    d=at(b)-at(a);t=clock(d)
    pace=np.sin(np.pi*t/d)**.55
    turn=2*np.pi*np.cumsum((.61+.49*pace)*f)/sr
    w=(np.sin(turn)+.54*np.sin(2*turn)+.16*np.sin(4*turn))*(1+.2*np.cos(turn/14))
    w+=.12*noise(t,310,1340)
    add(a,w*env(t,d,min(.15,d/3),min(.22,d/3)),volume,pan)
motor(0,.94,84,.027)
motor(1,1.92,132,.012)
for q in [.07,3.01,16.04]:
    t=clock(2.48)
    add(q,noise(t,340,2110)*env(t,2.48,.32,.81)*(.82+.18*np.cos(9*t)),.018,-.11)
chime(2.15,660);chime(2.22,797)
hit(4.32,540,.029,True);chime(6.124,990)
chime(7.52,880);chime(7.58,1320)
hit(8.49,135)
for i in range(6):hit(8.64+i*.18,335+i*42,.031,True)
hit(9.785,142,.042,True)
motor(11.4,13.97,187,.013)
chime(14.24,723);chime(14.39,723)
motor(14.6,14.94,222,.014);hit(14.94,119)
motor(15.03,15.95,163,.023)
motor(16.04,16.98,84,.028)
motor(17.036,17.46,153,.02);hit(17.46,111,.045)
motor(17.484,17.647,220,.013);chime(17.65,909)
motor(17.92,19.42,135,.015)
chime(19.061,782);chime(19.15,1174)
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
