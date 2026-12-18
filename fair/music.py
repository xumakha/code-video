from pathlib import Path
import sys,json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/fair')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
bed=preferred_bed(v,sr)
assert bed is not None
fx=np.zeros_like(bed)
t=json.loads(Path('fair/timing.json').read_text(encoding='utf8'))
s=t['shots']
rng=np.random.default_rng(491)
def at(k):return np.interp(k,np.arange(len(s)),s)
def tm(d):return np.arange(round(sr*d))/sr
def noise(t,a,b):return sosfilt(butter(3,[a,b],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
def put(q,x,g,pan=0):
 n=round(sr*q);fx[n:n+len(x)]+=x[:,None]*g*np.sqrt([1-pan,1+pan])/max(abs(x))
def pop(q,f,g):
 t=tm(.134)
 put(q,(np.sin(2*np.pi*t*(f+62*np.exp(-30*t)))+.41*noise(t,530,5300))*np.exp(-36*t),g)
for i in [3,35]:
 for j in range(3):pop(at(i+(j+.74)/3),132+13*j,.179)
for i in [11.48,20.41,21.51,32.96]:
 pop(at(i),497,.104);pop(at(i)+.034,816,.088)
for i in [0.786,16.38]:
 t0=tm(.209);phase=2*np.pi*np.cumsum(1073+542*np.sin(17*t0))/sr
 put(at(i),(np.sin(phase)+.25*np.sin(phase*2))*np.sin(np.pi*t0/.209)**2,.081)
for i in [1.88,29.76]:
 t0=tm(.204);phase=2*np.pi*np.cumsum(284+171*np.sin(23*t0+.1))/sr
 x=sum(np.sin(phase*j)/np.sqrt(j) for j in range(1,9))+.88*noise(t0,571,2900)
 put(at(i),np.tanh(1.3*x)*np.minimum(1,t0*130)*np.exp(-16*t0),.152)
for q,d in [(s[14]+.468+.173,.236),(at(29.332),at(29.524)-at(29.332))]:
 pop(q,269,.218);pop(q+d,231,.144)
a=t['events'][15]['end']
x=tm(.71);put(a,noise(x,133,781)*np.sin(x*4.42),.021)
gain=np.interp(tm(len(v)/sr),[0,at(27.3),a-.04,at(28.39),at(29.54),s[-1]],[.88,.88,0,0,.97,.92])
bed*=gain[:,None]
mix=bed+fx+v[:,None]
print(s[-1],max(abs(mix.flatten())),a,at(28.39))
wavfile.write(p/'mix.wav',sr,(mix*31000/max(1,np.abs(mix).max())).astype('int16'))
