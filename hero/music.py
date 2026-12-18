from pathlib import Path
import numpy as np,sys,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/hero')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
data=json.loads(Path('hero/timing.json').read_text(encoding='utf8'))
shots=data['shots'];events=data['events']
def at(i):return np.interp(i,range(len(shots)),shots)
bed=preferred_bed(v,sr,path=Path.home()/'.code-video/nubmers.mp3')
assert bed is not None
fx=np.zeros_like(bed)
r=np.random.default_rng(426)
def time(d):return np.arange(round(sr*d))/sr
def tone(t,h):return np.sin(t*(2*np.pi*h))
def noise(t,a,b):return sosfilt(butter(3,[a,b],fs=sr,btype='band',output='sos'),r.normal(size=len(t)))
def add(t,x,gain,pan=0):
 n=round(t*sr)
 fx[n:n+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])*gain/max(.0001,np.max(abs(x)))
def bell(t0,f,amp,d=.71):
 t=time(d)
 x=(tone(t,f)+.47*tone(t,2.63*f)+.26*tone(t,3.91*f)+.19*tone(t,1.008*f))*np.exp(-6.1*t/d)*np.minimum(t*1100,1)
 add(t0,x,amp)
def alarm(t0):
 for k in [0,.322]:bell(t0+k,855,.175,.58)
for i in [11.034,25.59,35.002,36.657,37.657]:alarm(at(i))
for i in [1.676,30.61]:
 bell(at(i),1583,.092,.94);bell(at(i)+.061,2212,.056)
for j,f in enumerate([1861,2345,2791,1861]):bell(at(55)+.139*j,f,.073,.97)
def tap(t0,g=.092):
 t=time(.14)
 add(t0,(tone(t,244)+.79*tone(t,489)+noise(t,1400,3700))*np.exp(-38*t),g)
for i in [8.875,57.835]:
 tap(at(i));tap(at(i)+.041,.157)
for i in [16.57,18.44,20.72,24.57,33.43,39.237,39.49,39.724,39.997,40.899,43.817,58.391]:tap(at(i),.064)
bell(at(25.152),1044,.07,.322)
for a,b in [(12,13),(13,14),(34,35),(36,36.65),(37,37.65)]:
 t=time(at(b)-at(a));k=t/t[-1]
 add(at(a),(tone(t,49+24*k)+tone(t,107+14*k)+noise(t,78,640))*np.sin(k*np.pi)**.6,.093)
for i,d in [(26,4.1),(28,4.13),(33.43,2.7),(44,1.03)]:
 t=time(d);add(at(i),noise(t,84,1173)*np.sin(np.pi*t/d),.039)
for start,stop in [(31.623,32),(41.056,43.68)]:
 for j in range(round((at(stop)-at(start))*32)):
  t=time(.097);u=r.uniform(0,1)
  add(at(start)+u*(at(stop)-at(start)),noise(t,570,5900)*np.exp(-58*t),r.uniform(.053,.119)*min(1,u*6,(1-u)*3.8),r.uniform(-.81,.81))
t=time(.65)
add(at(44.21),tone(t,824-t*446)*np.sin(t*4.83),.037)
t=time(at(53)-at(41));add(at(41),noise(t,216,1143)+.077*tone(t,93),.009)
for j in range(10):
 t=time(.132)
 add(at(47)+j*.335,noise(t,120,785)*np.exp(-t*32),.044,j*.13-.61)
gain=np.interp(np.arange(len(v))/sr,[at(i) for i in [0,9,18.39,18.46,24.87,25.55,25.99,30.5,31,32,33.31,33.43,55,55.6,57,57.8]],[.83,.77,.48,1,.86,.05,.05,.09,.59,.33,.33,0,0,.46,.3,0])
bed*=gain[:,None]
mix=bed+fx+v[:,None]
print('peak',abs(mix).max(),len(v)/sr)
assert not np.any(bed[round(sr*at(34)):round(sr*at(55))])
wavfile.write(p/'mix.wav',sr,(mix*31900/max(1,np.max(abs(mix)))).astype('int16'))
