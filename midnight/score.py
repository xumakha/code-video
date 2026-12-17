import json,os
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy import signal
os.chdir('out/town')
S=24000
N=S*80
score=np.zeros(N)
fx=score.copy()
voice=score.copy()
track=[]
starts=[.45,10.32,14.45,16.82,21.5,34.42,42.22,44.69,53.63,56.45,68.59,73.28,77.74]
chunks=[
[(0,4),(1.1,10),(2.57,15),(4.26,21),(5.96,100)],
[(0,6),(1.95,100)],[(0,100)],[(0,4),(1.34,8),(2.22,100)],
[(0,5),(1.52,13),(4.43,16),(5.63,19),(6.39,100)],
[(0,4),(1.56,10),(3.63,14),(5.09,17),(5.92,100)],[(0,100)],
[(0,4),(1.32,8),(2.09,15),(4.44,19),(5.68,23),(6.41,100)],[(0,100)],
[(0,6),(2.03,14),(4.39,18),(5.58,22),(6.58,100)],
[(0,2),(1.46,100)],[(0,2),(1.29,100)],[(0,100)]]
def put(dst,t,x):
 a=round(t*S);b=min(N,a+len(x));dst[a:b]+=x[:b-a]
for i,(who,line) in enumerate(json.load(open('lines.json'))):
 f='alt9.wav' if i==9 and Path('alt9.wav').exists() else str(i)+'.wav'
 sr,x=wavfile.read(f)
 assert sr==S
 x=x.astype(float)/32768
 if i==0:x[int(3.62*S):int(4.27*S)]=0
 x=signal.sosfilt(signal.butter(2,83,fs=S,btype='highpass',output='sos'),x)
 x=x*.115/np.sqrt(np.mean(x*x))
 start=starts[i];dur=len(x)/S;put(voice,start,x)
 words=line.split()
 cues=[];a=0
 for j,(at,b) in enumerate(chunks[i]):
  w=words[a:b];a=b
  if not w:continue
  text=' '.join(w)
  if len(text)>26:
   split=min(range(1,len(w)),key=lambda k:abs(len(' '.join(w[:k]))-len(' '.join(w[k:]))))
   text=' '.join(w[:split])+'|'+' '.join(w[split:])
  end=chunks[i][j+1][0] if j+1<len(chunks[i]) else dur
  cues.append([round(start+at,3),round(start+end,3),text])
 assert ' '.join(c[-1].replace('|',' ') for c in cues)==line
 amp=[round(float(np.clip((np.sqrt(np.mean(x[max(0,j-290):j+820]**2))-.009)*5,0,1)),3) for j in range(0,len(x),800)]
 track.append(dict(who=who,start=start,amp=amp,cues=cues))
 print(i,round(start+dur,2),[c[-1] for c in cues])
Path('track.json').write_text(json.dumps(track,ensure_ascii=False))
def stamp(v):
 ms=round(v*1000);return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
Path('town.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{c.replace("|",chr(10))}\n\n' for i,(a,b,c) in enumerate(sum([l['cues'] for l in track],[]),1)))
rng=np.random.default_rng(504)
def tone(dst,t,f,d,vol,dec=3,atk=.006,bend=0,partial=.18):
 x=np.arange(int(S*d))/S
 phase=2*np.pi*(x*f+x*x*bend*.5)
 y=np.sin(phase)+partial*np.sin(2.004*phase)+partial*.3*np.sin(3.01*phase)
 env=np.minimum(1,x/atk)*np.minimum(1,(d-x)/.032)*np.exp(-dec*x/d)
 put(dst,t,y*env*vol)
def noise(t,d,vol,low,high,dec=4,atk=.01):
 x=np.arange(int(S*d))/S
 n=signal.sosfilt(signal.butter(3,[low,high],fs=S,btype='bandpass',output='sos'),rng.normal(size=len(x)))
 put(fx,t,n/np.std(n)*np.minimum(1,x/atk)*np.minimum(1,(d-x)/.03)*np.exp(-dec*x/d)*vol)
def chime(t,f,g=1):
 for ratio,v,l in [(1,.094,3),(2.02,.045,2.5),(2.99,.026,1.84),(4.18,.012,1.03),(.5,.052,3.4)]:
  tone(fx,t,f*ratio,l,g*v,5,.009)
def step(t,g=1):
 noise(t,.136,.057*g,130,1220);tone(fx,t,118,.18,.082*g,5,.003,-275);noise(t+.074,.145,.015*g,1800,4600)
def tick(t,f=1140,g=1):
 noise(t,.061,g*.041,1540,6000,6,.001);tone(fx,t,f,.093,.053*g,6,.002)
for a,b,dt in [(0,4,.326),(4.1,5.5,.37),(6,6.93,.359),(7.6,8.41,.341),(29.26,32,.326),(41.3,42,.43)]:
 for j,v in enumerate(np.arange(a,b,dt)):step(v,.53+.2*(j%2))
for a in [5.9,7.37,8.88,26.78]:
 tone(fx,a,346,.32,.03,4,.013,-189);noise(a,.35,.027,121,1300)
 if a<10:step(a+.048,1.3);tick(a+.08,2400,.6)
chime(5.99,721,.29)
for a in np.arange(20.37,33,1):tick(a,1340 if int(a)%2 else 984,.63)
noise(26.95,1.5,.034,250,1550,1.3,.77);tone(fx,26.82,388,1.16,.027,2,.32,-169)
noise(28.21,5.42,.017,120,652,.41,1.92)
chime(33.35,355,1.24)
for j,a in enumerate([36.37,36.9,37.2,37.49,38.83,39.55,40.18,40.72,41.03,41.48,41.88,42.33,43.9,44.4,44.6,44.98,45.4,46.2,46.9,47.4,47.79,48.35,48.9]):
 tick(a,1250+293*(j%4),.61)
 tone(fx,a,706-(j%4)*94,.194,.039,5,.006,-960)
 if j in (4,5,8,14,16,18,19,22):noise(a-.35,.57,.033,560,3426,1.25,.33);tone(fx,a,101,.452,.07,3,.006,-135)
for j,f in enumerate([440,660,880,987]):tone(fx,49.4+j*.097,f,1.12,.044,4,.017)
for a in [53.43,55.97,60.45,60.82,61.02,61.24,79.79]:tick(a,1670 if a>79 else 1200,1.25 if a>79 else .86)
noise(55.6,.78,.028,150,1700,1,.37)
for a in [63.97,65.99,72.73,76.9]:tone(fx,a,79,.94,.093,4,.025,-32)
# Sparse celesta and detuned strings. Silence around the bell and the final reply.
for i,chord in enumerate([[50,57,65,76],[46,53,62,69],[43,50,58,65],[45,52,60,67],[50,57,65,72],[46,53,62,69],[43,50,58,67],[45,52,61,70],[],[38,45,53,64],[39,46,55,62],[43,50,58,65],[46,53,60,69],[45,52,58,64],[38,45,53,65],[39,46,55,62],[43,50,58,64],[38,45,52,53],[34,41,50,57],[]]):
 for j,n in enumerate(chord):
  f=440*2**((n-69)/12)
  for h in [-.31,.31]:tone(score,i*4,f+h,5.02,.019 if j==0 else .010,1.48,.81,partial=.072)
 if chord and i not in [7,15,16,17,18]:
  for j,n in enumerate([chord[2]+12,chord[3],chord[1]+12,chord[2]+12]):
   tone(score,i*4+[.08,.82,1.56,3.12][j],440*2**((n-69)/12),2.23,.028,5,.009,partial=.43)
env=np.minimum(1,np.abs(voice)*10)
duck=signal.sosfilt(signal.butter(1,1.9,fs=S,output='sos'),env)
x=voice+score*(1-.75*duck)+fx
y=np.column_stack([x+.15*np.roll(score,471)+.055*np.roll(fx,920),x+.15*np.roll(score,785)+.055*np.roll(fx,1271)])
wavfile.write('sound.wav',S,(np.tanh(y*1.3)*32000).astype(np.int16))
