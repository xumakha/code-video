from pathlib import Path
import numpy as np,sys,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/dad')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype('float32')/32768
data=json.loads(Path('dad/timing.json').read_text(encoding='utf8'))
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
def laugh(t0,h=466):
 for j,(f,d) in enumerate([(h,.152),(h*1.073,.187),(h*.895,.237)]):
  t=time(d);x=t/d
  ph=np.cumsum(f*(1+.227*np.sin(x*np.pi)-.216*x+.015*np.sin(58*t)))*np.pi*2/sr
  wave=sum((.92/k+.461*np.exp(-((k*f-913)/316)**2)+.25*np.exp(-((k*f-1547)/490)**2))*np.sin(k*ph) for k in range(1,8))
  add(t0+[0,.135,.307][j],(wave*np.exp(-2.69*x)+noise(t,416,3745)*.472)*np.sin(np.pi*x)**1.434,.039*(1-.199*j))
# Only light music before the tape
clock=np.arange(len(v),dtype='float32')/sr
bed*=np.interp(clock,[0,at(7),at(8),cue(7)-.28,cue(7)-.09,end(8),at(12),at(18),at(19),cue(16)-.34,cue(16)],[.91,.88,.51,.48,0,0,.47,.54,.031,0,0])[:,None]
for i in [.067,.146,1.28,7.231,8.054,30.07,30.179,35.028,35.121]:chirp(at(i),2270+522*np.cos(i*5))
for i in [8.32,8.65,17.023,17.125,17.222,30.22,30.455,32.775,34.098,34.665]:step(at(i),.074)
for x in [at(10)+.235,at(35)-.39]:shutter(x)
for i in [11.21,11.331,11.391,11.701,18.672,18.778,19.01,27.013]:click(at(i))
for i in [13.21,13.54,15.16,28.04,28.42]:rustle(at(i),.77)
bell(at(19.251),632,.132,1.21)
d=at(20)-at(19.291);t=time(d)
crowd=noise(t,407,1942)+.15*noise(t,129,3988)
for j in range(25):crowd+=.022*tone(t,234+13*j+3.05*np.sin(6*t+j))
add(at(19.291),crowd*np.sin(np.pi*t/d)**.7,.091)
rustle(at(22)-.107,.188,.116)
for i in range(18,23):
 a,b=round(cue(i)*sr),round(end(i)*sr)
 y=sosfilt(butter(2,[113,7060],fs=sr,btype='band',output='sos'),v[a:b])
 v[a:b]=.91*y
 fx[a+2664:b+2664]+=.079*y[:,None]
for k in np.arange(at(22),at(26)-.96,.95):
 t=time(.97);add(k,noise(t,230,6312),.0037)
laugh(end(18)+.269,486)
for j in [19,20]:step(cue(j)+.105,.083,1.991)
rustle(cue(20)+.665,1.017,.015)
laugh(cue(21)-.574,269)
laugh(end(22)+.386,489)
t=time(1.029);add(at(27),(.233*tone(t,597-311*t)+noise(t,344,2152))*np.sin(np.pi*t/1.029)**.55,.051)
step(end(31)+1.016,.239,.952)
rustle(end(31)+.444,.427,.012)
rustle(end(31)+1.241,1.021,.009)
rustle(end(31)+2.011,.31,.008)
for j in range(0,len(v)-sr,sr):
 fx[j:j+sr]+=.0027*noise(time(1),119,883)[:,None]
audio=v[:,None]+fx+bed
audio[-sr//2:]*=np.linspace(1,0,sr//2)[:,None]
assert np.isfinite(audio).all()
audio*=min(1,.961/np.max(abs(audio)))
wavfile.write(p/'mix.wav',sr,(audio*32767).astype('int16'))
print('Duration',len(audio)/sr)

