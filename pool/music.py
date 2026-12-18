from pathlib import Path
import numpy as np,sys,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/pool')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
data=json.loads(Path('pool/timing.json').read_text(encoding='utf8'))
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
def squeak(a):
 t=time(.197)
 hz=823+501*np.sin(14.7*t+.12)+130*np.sin(38*t)-1345*t
 phase=np.cumsum(hz)*2*np.pi/sr
 y=(np.sin(phase)+.346*np.sin(2*phase)+.176*np.sin(3*phase)+.098*noise(t,1840,3920))*np.sin(np.pi*t/.197)**1.47
 add(a,y,.092)
def splash(a,d,g):
 t=time(d)
 y=noise(t,310,5370)*np.sin(np.pi*t/d)**.51
 for k in range(round(40*d)):
  n=int(r.random()*(len(t)-3901));x=time(.074)
  y[n:n+len(x)]+=tone(x,r.uniform(361,1036)+x*1416)*np.sin(np.pi*x/.074)**2*.217
 add(a,y,g)
def dig(a):
 t=time(.305)
 add(a,(noise(t,84,988)*2.9+noise(t,768,5071)+tone(t,126-84*t))*np.exp(-14*t),.164)
 rustle(a+.036,.293,.084)
for j in [1,8,22]:squeak(at(j)+.021)
squeak(end(19)+.085)
for j in [4,5,6]:dig(at(j)+.014)
for j in [3.697,9.33,12.133,12.481,12.747,13.093,16.424,16.831,20.511]:click(at(j))
for j in [14.296,14.588,14.837]:splash(at(j),.267,.034)
splash(at(7),end(5)-cue(5)-.923,.034)
splash(at(13.291),at(13.691)-at(13.291),.036)
splash(at(21.877),.493,.047)
for j in [2.1,2.28,9.267,9.389,14.019,23.1,27.067]:chirp(at(j),1836+208*np.cos(j))
rustle(at(15.132),.647)
d=at(20)-at(17);t=time(d)
add(at(17),(.323*tone(t,96)+noise(t,199,1273))*np.sin(t*np.pi/d)**.5,.016)
clock=np.arange(len(v))/sr
bed*=np.interp(clock,[0,cue(12)+.64,cue(12)+.999,cue(12)+1.562,cue(12)+1.766],[.974,.974,.083,.083,.974])[:,None]
audio=v[:,None]+fx+bed
audio[-3144:]*=np.linspace(1,0,3144)[:,None]
assert np.isfinite(audio).all()
audio*=min(1,.96/np.max(abs(audio)))
wavfile.write(p/'mix.wav',sr,(audio*32767).astype('int16'))
print('Duration',len(audio)/sr)

