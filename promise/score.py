"""A short original score for piano, plucked notes and a soft string bed."""
import os,json,sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/promise')
plan=json.load(open('plan.json'))
assert not plan['draft']
voice=np.load('voice.npy')
S=24000
music=np.zeros_like(voice);fx=np.zeros_like(voice)
rng=np.random.default_rng(431)
def put(channel,at,part):
 a=round(at*S);n=min(len(part),len(channel)-a)
 if n>0:channel[a:a+n]+=part[:n]
def tone(c,at,f,d,v,rate=4,rise=.005,bend=0,over=.12):
 t=np.arange(int(S*d))/S;phase=np.pi*(2*f*t+bend*t*t)
 env=np.exp(-rate*t/d)*np.minimum(1,t/rise)*np.minimum(1,(d-t)/min(d/4,.147))
 put(c,at,env*v*(np.sin(phase)+over*np.sin(2.002*phase)+over*.29*np.sin(3.015*phase)))
def air(at,d,v,f1,f2,rise=.022,decay=4):
 t=np.arange(int(S*d))/S
 n=signal.sosfilt(signal.butter(2,[f1,f2],fs=S,btype='bandpass',output='sos'),rng.normal(size=len(t)))
 put(fx,at,v*n/n.std()*np.exp(-decay*t/d)*np.minimum(1,t/rise)*np.minimum(1,(d-t)/min(.382,d*.22)))
def hz(n):return 440*2**((n-69)/12)
def pluck(at,n,v):
 tone(music,at,hz(n),1.92,v,5,.007,over=.317)
 tone(music,at,hz(n)*2.005,.58,v*.17,6,.006)
 tone(music,at,hz(n)*.9985,2.1,v*.44,3,.01)
def step(at,v=1):
 air(at,.142,.037*v,110,1268)
 tone(fx,at,136,.157,.068*v,6,.004,-357)
 air(at+.052,.12,.012*v,1260,3871)
def rock(at,n):
 air(at-.087,.3,.029,330,2164,.073,3)
 tone(fx,at,248-n*14,.34,.115,5,.002,-89,.4)
 tone(fx,at+.025,600-n*17,.154,.064,6,.003)
 tone(fx,at+.01,95,.47,.052,5,.013,-69)
 tone(fx,at+.117,925,.33,.018,5,.005)
def ease(at,n):
 air(at,.53,.021,710,5214,.125,3)
 for j in [0,1]:
  tone(fx,at+.072*j,hz([84,83,81,79,76,74,72][n]+j*7),1.12,.048/(j+1),4,.009)
def start(i):return next(o['start'] for o in plan['shots'] if o['id']==i)
def end(i):return plan['track'][i]['end']
def walk(at,dt,n):
 for j in range(n):step(at+dt*j,.69+.18*(j%2))
rock(end(1),1)
ease(plan['track'][50]['start']+.77*(end(50)-plan['track'][50]['start']),6)
for o in plan['events']:
 (rock if o['kind']=='pending' else ease)(o['time'],o['count'])
duration=len(voice)/S
for at in np.arange(0,duration,4.8):
 air(at,6.4,.006,139,905,1.7,.37)
for i in [0,4,9,13,28,37,44,48]:
 for k in [0,.22,.61]:tone(fx,start(i)+k+.08,2094+163*k,.139,.012,3,.032,4971)
walk(.28,.421,7);walk(end(50)+.42,.398,4)
air(start(8)+2.57,.51,.043,473,3472,.143)
walk(start(17)+3.61,.591,4)
for i in [18,35,37,39,41]:
 for j in [0,1]:tone(fx,start(i)+.227+j,1200+j*308,.053,.029,6,.001)
walk(end(18)+.35,.62,5)
air(start(19)+.53,.81,.057,130,818,.28,2)
tone(fx,start(19)+1.34,117,.239,.074)
air(end(20)+.18,.52,.026,615,2334,.161,3)
air(end(27)+1.73,.724,.033,251,2567,.27,2)
walk(start(35)+.04,.39,5)
air(start(35)+2.78,.418,.047,970,3317,.125,2)
step(start(35)+4.754,.91)
walk(end(36)-1.03,.365,4)
for a in np.arange(1.23,5.1,.323):air(start(37)+a,.244,.023,1470,4833,.08,2.9)
step(start(37)+6.53,.81)
for j in range(3):
 at=start(38)+j*2.52
 air(at+.34,1.52,.026,855,3754,.61,1.22)
 tone(fx,at+1.871,710+165*j,.172,.047,5,.003)
walk(end(40)+.729,.437,11)
air(start(40)+.19,.501,.04,431,1856,.097)
step(start(41)+2.215,.93);air(start(41)+2.52,.865,.031,668,4702,.22,1.4)
walk(start(48)+.09,.469,24)
# For the condensed edit, move effects and dialogue first, then perform the score continuously.
if '--shorts' in sys.argv:
 from shorts import recut
 voice,fx,plan=recut(voice,fx,plan)
 music=np.zeros_like(voice)
 duration=len(voice)/S
 os.chdir('shorts')
# Four melodic sections. Let Tuấn's pause and Nam's silence play without a new note.
sections=[(0,start(18),3.035,[[48,55,64,71],[43,55,62,69],[45,52,60,67],[41,53,60,69],[50,57,65,72],[43,55,62,71]]),
(start(18),start(24),3.24,[[45,52,60,71],[40,52,59,67],[41,53,60,69],[43,50,59,62]]),
(start(24),end(31),4.14,[[41,48,57,64],[40,52,59,67],[38,50,57,65],[40,52,59,67]]),
(end(31),start(37),3.54,[[45,52,60,67],[41,53,60,69],[48,55,64,71],[43,50,59,67]]),
(start(37),start(44),2.76,[[48,55,64,72],[47,55,62,71],[45,52,60,69],[41,53,60,67],[50,57,65,72],[43,55,62,71]]),
(start(44),duration-3,3.59,[[41,53,60,69],[43,50,59,67],[48,55,64,71],[45,52,60,67]])]
for k,(lo,hi,bar,chords) in enumerate(sections):
 for j,at in enumerate(np.arange(lo,hi-.74,bar)):
  chord=chords[j%len(chords)]
  v=.72 if k in [1,2] else 1
  for i,n in enumerate(chord):
   for det in [-.31,.33]:tone(music,at,hz(n)+det,min(hi-at+.42,bar*1.35),(.014 if i==0 else .007)*v,1.53,.64,over=.088)
  if k==2 and j%2:continue
  seq=[(0,1,0),(.25,2,0),(.5,3,0),(.75,2,0)] if j%3 else [(0,3,0),(.375,1,12),(.5,2,0),(.875,1,0)]
  if k==4:seq+=[(.125,1,12),(.625,2,0)]
  for frac,idx,octave in seq:
   a=at+bar*frac
   if a>=hi-.28 or any(end(i)-.12<a<end(i)+1.57 for i in [24,29]):continue
   pluck(a,chord[idx]+octave,.026*v*(1-.17*frac))
for k,n in enumerate([48,55,64,72,79]):pluck(duration-2.79+.224*k,n,.029)
duck=np.clip(signal.sosfilt(signal.butter(1,2.4,fs=S,output='sos'),abs(voice)*12),0,1)
mix=voice+fx+music*(1-.66*duck)
y=np.column_stack([mix+.23*np.roll(music,611)+.07*np.roll(fx,623),mix+.23*np.roll(music,894)+.07*np.roll(fx,934)])
y[-3600:]*=np.linspace(1,0,3600)[:,None]
wavfile.write('music.wav',S,(np.tanh(y*1.42)*32762).astype(np.int16))
