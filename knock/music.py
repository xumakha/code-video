"""Score the ten scenes using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/knock')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/nubmers.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/nubmers.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('knock/timing.json').read_text())['shots']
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
events=json.loads(Path('knock/timing.json').read_text(encoding='utf8'))['events']
def qtime(t):return np.interp(t,shots,np.arange(len(shots)))
data=json.loads(Path('knock/timing.json').read_text(encoding='utf8'))
hits=data['hits']
def tap(seconds,hz,volume,ring=False,muted=False):
    d=.69 if ring else .28
    t=clock(d)
    w=noise(t,150,950 if muted else 5200)*np.exp(-t*76)*.64
    for n,k in [(1,1),(1.52,.34),(2.63,.21),(4.67,.08)]:
        w+=np.sin(2*np.pi*hz*n*t)*k*np.exp(-(7 if ring else 26)*t*n**.36)
    add(qtime(seconds),w*env(t,d,.002,.043),volume)
tap(.008,672,.127,True)
for j,(notes,freq,amp) in enumerate(zip(hits,[607,223,97,342],[.109,.089,.125,.064])):
    for i,tm in enumerate(notes):
        tap(tm,freq,amp,i==2,j in [1,3])
        if j==2:
            tap(tm+.065,62,.089,i==2)
            tap(tm+1.55,457,.033,i==2)
        if j==1:tap(tm+.11,137,.025)
def sweep(a,b,hz,vol):
    d=at(b)-at(a);t=clock(d)
    w=noise(t,97,567)+.88*np.sin(2*np.pi*hz*t)
    add(a,w*env(t,d,.074,.1)*(.64+.36*np.sin(35*t)),vol)
sweep(3,3.46,158,.019);sweep(7.22,7.79,87,.021);sweep(9.03,9.96,117,.018)
for i in range(3):hit(7.31+i*.181,141-i*12,.043)
hit(5.4,548,.043);hit(10.63,1344,.067,True);chime(10.86,990)
hit(14.191,228,.03);hit(23.177,361,.068)
t=clock(.54)
add(23.214,(np.sin(t*2600)+np.sin(t*2850))*env(t,.54,.01,.07),.015)
sweep(27.24,27.66,93,.024)
for tm in np.arange(at(32),at(36.49),.29):hit(qtime(tm),129,.028,True)
sweep(34.05,36.5,72,.04);sweep(38.08,38.67,108,.032)
chime(4.52,523);chime(4.61,784)
time=np.arange(len(v))/sr
music*=.892
for a,b in [(0,.29),(hits[0][0]-.12,events[3]['start']-.22),(at(7.23),at(9)),(hits[2][0]-.28,at(32)),(at(34),events[27]['start']),(hits[3][0]-.28,shots[-1])]:
    music*=np.interp(time,[a-.29,a,b,b+.37],[1,0,0,1])[:,None]
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
