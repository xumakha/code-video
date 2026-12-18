from pathlib import Path
import numpy as np,sys,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/deer')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
data=json.loads(Path('deer/timing.json').read_text(encoding='utf8'))
shots=data['shots'];events=data['events']
def at(i):return np.interp(i,range(len(shots)),shots)
bed=preferred_bed(v,sr)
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
def cue(i):return events[i]['start']
def end(i):return events[i]['end']
def env(t,d):return np.minimum(1,t*210)*np.maximum(0,1-t/d)**2
def step(t0,g=.083,s=1):
 t=time(.248)
 add(t0,(.48*tone(t,83*s)+tone(t,127*s)+noise(t,90,1070)*2.3)*env(t,.231)*np.exp(-16*t),g)
 add(t0+.018,noise(t,800,2100)*env(t,.16),g*.34)
def click(t0,g=.082):
 t=time(.118)
 add(t0,(.25*tone(t,497)+noise(t,710,5900))*env(t,.101)*np.exp(-37*t),g)
def shutter(t0):
 click(t0,.174);click(t0+.084,.104)
 t=time(.142);add(t0,noise(t,190,880)*env(t,.142),.12)
def rustle(t0,d,g=.041):
 t=time(d);add(t0,noise(t,189,3207)*np.sin(np.pi*t/d)**2,g)
def chirp(t0,h=2500):
 t=time(.2);add(t0,tone(t,h+1300*t+169*np.sin(24*t))*np.sin(5*np.pi*t)**2,.022)
def car(t0,d,g):
 t=time(d);x=t/d
 a=(noise(t,245,2541)+.63*tone(t,138-24*x)+.24*tone(t,288-63*x))*np.sin(np.pi*x)**1.64
 add(t0,a,g,-.257)
def chew(t0):
 for j in range(3):
  t=time(.136)
  add(t0+j*.177,(noise(t,1100,5530)+.74*noise(t,250,1560))*np.exp(-19*t),.067,.242)
def knock(t0):
 t=time(.184)
 add(t0,(tone(t,344)+tone(t,522)*.646+noise(t,689,2600))*np.exp(-27*t),.128)
car(.012,at(1),.103)
car(end(3)-1.002,1.168,.086)
car(at(14),at(15)-at(14),.062)
car(at(20),at(21)-at(20)+.22,.094)
car(at(22),1.733,.077)
rustle(at(1.44),.277,.058);rustle(at(1.552),.169,.046)
rustle(at(3),.76);rustle(at(5),.422)
chew(end(5)-.639);chew(cue(15)+.052)
for i in [6.05,9.28,9.776,13.21,13.48,13.71]:click(at(i),.071)
for i in [10.04,10.24]:rustle(at(i),.441,.048)
knock(cue(9)+.697*(end(9)-cue(9)))
for i in [.894,4.115,4.158,7.37,7.404,15.221,15.277,17.147,17.199,22.451,22.503]:chirp(at(i),1834+509*np.sin(i*4))
for i in [17.05,17.261,17.517,17.731,19.049,19.467,21.125,21.348,21.56,21.797]:step(at(i),.047,1.782)
bed*=.941
audio=v[:,None]+fx+bed
audio[-10560:]*=np.linspace(1,0,10560)[:,None]
assert np.isfinite(audio).all()
audio*=min(1,.96/np.max(abs(audio)))
wavfile.write(p/'mix.wav',sr,(audio*32767).astype('int16'))
print('Duration',len(audio)/sr)

