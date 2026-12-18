"""Score the ten scenes using this workstation's saved music."""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,str(Path('core/audio').resolve()))
from background import preferred_bed

p=Path('out/echoes')
sr,v=wavfile.read(p/'narration.wav')
assert sr==48000
v=v.astype('float32')/32768
music=preferred_bed(v,sr,path=Path.home()/".code-video/nubmers.mp3")
if music is None:raise FileNotFoundError('Install ~/.code-video/nubmers.mp3 for this series')
fx=np.zeros_like(music)
rng=np.random.default_rng(73027)
shots=json.loads(Path('echoes/timing.json').read_text())['shots']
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


info=json.loads(Path('echoes/timing.json').read_text('utf8'))
time=np.arange(len(v))/sr
def sec(t):return np.interp(t,shots,np.arange(len(shots)))
music*=np.interp(time,[0,at(5),at(13.9),at(14),at(17),at(25),at(27),at(30),at(33),at(40),at(41),at(45),at(46),at(49)],[.91,.83,.49,.06,.46,.26,.03,.21,0,0,.83,.79,.17,.04])[:,None]
for k,group in enumerate(info['hits']):
 for j,start in enumerate(group):
  q=sec(start)
  hit(q,(315 if k%2 else 503)+j*4,.139 if k%2 else .253,True, .35 if k%2 else -.25)
  hit(sec(start+.073),185,.029 if k%2 else .046)
for q in [1.28,1.69,14.74,14.81,14.92]:
 hit(q,1440,.056,True);chime(q,2490)
for q in [1.31,1.72]:
 hit(q,115,.16);hit(q+.022,227,.09,True)
for start,end,step in [(15.39,16,.272),(17,20.33,.299),(29,29.74,.224),(44,44.91,.25),(45.56,46.25,.353)]:
 for j,a in enumerate(np.arange(at(start),at(end),step)):
  hit(sec(a),124+j%3*9,.043,False,.21*(-1)**j)
for q,rate in [(15,1680),(25,3000),(27,95),(42,136),(44,210),(23,433)]:
 dt=at(q+1)-at(q)
 y=clock(dt)
 add(q,noise(y,rate*.39,rate*2.9)*env(y,dt,.11,.57),.047 if q!=27 else .115)
for q in [27,42]:
 for j in range(16):hit(q+.023*j,randfreq:=rng.uniform(93,328),.092,False,rng.uniform(-.6,.6))
for q in [12.1,12.46,12.82]:hit(q,815,.042)
for q in [5,20.69,26.77,32.68]:
 x=clock(1.13);add(q,np.sin(2*np.pi*(97*x-27*x*x))*np.exp(-3*x)*env(x,1.13),.087)
for k in [16,28,48]:
 e=info['events'][k];a,b=round(e['start']*sr),round(e['end']*sr)
 for j in range(1,5):
  p0=a+round(.106*sr*j)
  fx[p0:p0+b-a]+=v[a:b,None]*(.37 if k!=16 else .18)*.65**j*np.array([1,.88] if j%2 else [.88,1])
for q in [46.42,48.23]:
 x=clock(1.79);w=noise(x,320,1750)*1.4
 for j in range(22):
  f=rng.uniform(165,512);a=rng.uniform(0,.61)
  phase=2*np.pi*np.cumsum(f*(1+.17*np.sin(x*4+a)+.01*np.sin(x*39+j)))/sr
  w+=np.sin(phase)*env(x-a,1.08,.22,.56)
 add(q,w*env(x,1.79,.35,.49),.062)


def rms(y):return np.sqrt((y*y).mean())
def db(x):return round(20*np.log10(x),2)
speech=np.repeat(np.sqrt(np.mean(v.reshape(-1,1600)**2,axis=1))>.032,1600)
print('dB RMS during speech, music relative to voice:',db(rms(music[speech])/rms(v[speech])),'FX:',db(rms(fx[speech])/rms(v[speech])))
mix=v[:,None]+fx+music
assert np.isfinite(mix).all()
wavfile.write(p/'score.wav',sr,mix.astype('float32'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'score.wav'),'-af','loudnorm=I=-14:TP=-1.8:LRA=9','-ar',str(sr),'-ac','2','-c:a','pcm_s24le',str(p/'mix.wav')],check=True)
