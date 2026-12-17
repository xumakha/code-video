"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/crane')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr)
if music is None:raise FileNotFoundError('Set CODE_VIDEO_MUSIC or install ~/.code-video/background.mp3')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('crane/timing.json').read_text())['shots']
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
for q,f in [(.008,119),(.145,135),(.27,97)]: hit(q,f,.046,False,-.21)
for q in [.36,.71]:
    t=clock(.41)
    add(q,noise(t,580,1480)*env(t,.41,.09,.30),.013)
for q in [3.68,4.52]:
    t=clock(1.17)
    add(q,noise(t,840,2600)*env(t,1.17,.33,.45)*(.71+.29*np.cos(22*t)),.013,-.12)
motor(3.71,4.46,326,.008)
motor(4.55,4.99,293,.008)
hit(4.996,92,.046)
chime(6.24,880);chime(6.37,1320)
hit(6.43,101)
for i in range(10):hit(7.015+i*.092,326+i*29,.023,True,-.25)
motor(8.07,8.68,162)
motor(8.78,9,133)
for j in range(12):hit(9.08+.062*j,235+j*21,.028,True,-.35+.057*j)
hit(9.71,95,.043);hit(9.92,480,.03,True)
motor(11.04,11.93,143);motor(12.09,12.94,174,.024)
motor(13.015,13.875,131)
hit(13.91,530,.033,True)
motor(14.04,15.52,164,.018)
motor(15.56,15.982,198)
motor(16.07,16.77,140,.01)
hit(16.77,104,.049);hit(16.91,572,.024,True)
motor(16.945,17.38,147);motor(17.32,17.83,138)
hit(17.54,149);hit(17.78,172)
chime(19.6,784);chime(19.634,1174)
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
