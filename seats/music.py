import numpy as np,sys,json
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
p=Path('out/seats')
sr,v=wavfile.read(p/'narration.wav')
v=v.astype(float)/32768
data=json.loads(Path('seats/timing.json').read_text(encoding='utf8'))
shots=data['shots']
bed=preferred_bed(v,sr)*.86
fx=np.zeros_like(bed)
rng=np.random.default_rng(327)
def tm(d):return np.arange(int(sr*d))/sr
def noise(t,a,b):return sosfilt(butter(3,[a,b],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
def add(at,x,level,pan=0):
 n=round(at*sr)
 x=x/np.sqrt(np.mean(x*x))*level
 fx[n:n+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])
def knock(at,f,level):
 t=tm(.205)
 add(at,(np.sin(6.283*t*(f+63*np.exp(-42*t)))+.7*noise(t,400,3000))*np.exp(-30*t),level)
for i,start in enumerate(data['hits']):
 knock(start,89,.057)
 t=tm(.29)
 add(start+.2,noise(t,500,2300)*np.sin(t/.29*np.pi),.008)
 add(start+1.026,noise(t,300,6800)*np.exp(-14*t),.023,.34)
 for s in (-1,1):
  t=tm(1.72 if i else 1.28)
  a=1-np.exp(-t*19)
  a*=np.minimum(1,(t[-1]-t)/.82)**1.45
  y=noise(t,390,2600)*2.8
  for k in range(57):
   f=rng.uniform(187,470)
   phase=6.283*np.cumsum(f*(1+.19*np.sin(t*3.5+k*.05)+.018*np.sin(t*37+k)))/sr
   y+=(np.sin(phase)+.65*np.sin(2*phase)+.33*np.sin(3*phase))*np.minimum(1,np.maximum(0,(t-rng.uniform(0,.23))*12))*.21
  add(start+1.045,a*y,.036,.8*s)
  for k in range(29):
   u=tm(.063)
   add(start+1.18+rng.uniform(0,.85),noise(u,690,6400)*np.exp(-66*u),.005,s*.68)
for j in [10,16,17,18]:knock(shots[j],162,.019)
for i in range(3):knock(shots[14]+(.33+i*.107)*(shots[15]-shots[14]),390+120*i,.014)
for d in [.65,1.01]:knock(shots[13]+d,219,.012)
t=tm(.39)
add(shots[4]+.03,noise(t,180,1800)*np.sin(t/.39*np.pi),.012)
for a,b in [(shots[8]+.53,shots[9]),*( (s-.11,s+2.36) for s in data['hits'])]:
 bed*=np.clip(np.maximum(a-np.arange(len(v))/sr,np.arange(len(v))/sr-b)/.17,0,1)[:,None]
mix=bed+fx+v[:,None]
print(abs(mix).max())
wavfile.write(p/'mix.wav',sr,(mix*31000/max(1,abs(mix).max())).astype('int16'))
