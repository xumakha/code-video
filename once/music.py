"""Score the seven narrated sequences using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/once')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/nubmers.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/nubmers.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('once/timing.json').read_text())['shots']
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
events=json.loads(Path('once/timing.json').read_text(encoding='utf8'))['events']
def qtime(t):return np.interp(t,shots,np.arange(len(shots)))
for q in [.42,.914,15.81,16.934]:
    d=at(q+.145)-at(q)
    t=clock(d)
    add(q,(noise(t,135,940)+np.sin(788*t))*(1+.37*np.sin(t*120))*env(t,d),.031)
    hit(q+.142,194,.028,True)
for q in [.67,16.58]:
    t=clock(.87)
    add(q,(np.sin(2*np.pi*t*(86+19*t))+np.sin(2*np.pi*t*(172+38*t)))*env(t,.87,.115,.185),.013)
for q in [1.04,17.074]:
    chime(q,1175);chime(q+.027,1568)
for q in [3.4,14.28,16.231,16.576,17.395,20.51,21.219,21.382,21.88,23.769]:
    hit(q,446,.022,True)
for a,b in [(4.56,4.96),(22.02,22.3)]:
    for q in np.linspace(a,b,9):hit(q,680,.014)
t=clock(.41)
add(7.23,np.sin(2*np.pi*(407*t+43*t*t+2*np.sin(t*24)))*noise(t,40,147)*env(t,.41,.067,.101),.021)
for q in np.arange(24.08,24.94,.121):hit(q,127,.012)
start=events[32]['end']+.055
for origin,vol in [(start,.074),(events[35]['start'],.015),(events[37]['end']-.99,.019)]:
    for k,(offset,hz) in enumerate(zip([0,.34,.73,1.14,1.62],[784,1174.66,987.77,1318.51,1046.5])):
        d=1.05 if k==4 else .88
        if origin+offset+d>shots[-1]:d=shots[-1]-origin-offset-.03
        t=clock(d)
        w=sum(c*np.sin(2*np.pi*t*hz*h)*np.exp(-t*r) for c,h,r in [(1,1,4.1),(.22,2.006,7),(.19,3.02,10),(.072,5.11,17)])
        add(qtime(origin+offset),w*env(t,d,.004,.164),vol,(-1)**k*.163)
music*=np.interp(np.arange(len(v))/sr,[0,at(13.66),at(14.38),at(14.98),at(15.45),at(21.58),start-.12,start+2.68,at(24.2),at(25),at(25.78),shots[-1]],[.92,.91,.18,.19,.85,.78,0,0,.85,.41,.26,0])[:,None]
def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
