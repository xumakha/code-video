"""Score and Foley in final picture time. Run with python -m lifespan.score."""
from town.mac_audio import music_bed
import os,json,numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/lifespan')
S=24000
voice=np.load('voice.npy')
plan=json.load(open('plan.json'))
assert not plan['draft']
bg=music_bed(voice,S,path='~/.code-video/lifespan-numbers.mp3')
f=np.arange(len(voice))/S
# The store's playful music gradually recedes, then gives way to room tone.
bg*=np.interp(f,[0,45,52,61,63,79,90,100,105,105.5,138],[.96,.96,.82,.45,.31,.41,.26,.18,0,0,0])[:,None]
fx=np.zeros_like(voice);score=fx.copy()
rng=np.random.default_rng(36)
def add(dest,at,x):
 n=round(at*S);m=min(len(dest)-n,len(x));dest[n:n+m]+=x[:m]
def tone(t,hz,d,v=.045,rate=5,rise=.005,bend=0,channel=fx):
 x=np.arange(int(d*S))/S
 add(channel,t,v*np.sin(2*np.pi*(hz*x+bend*x*x*.5))*np.minimum(1,x/rise)*np.exp(-rate*x/d)*np.minimum(1,(d-x)/.02))
def air(t,d,v,l,h,rise=.005,decay=4):
 x=np.arange(int(S*d))/S
 n=signal.sosfilt(signal.butter(2,[l,h],fs=S,btype='bandpass',output='sos'),rng.normal(size=len(x)))
 add(fx,t,n/np.std(n)*v*np.minimum(1,x/rise)*np.exp(-decay*x/d)*np.minimum(1,(d-x)/.04))
def tap(t,v=1):
 tone(t,154,.162,.062*v,bend=-336);air(t,.152,.019*v,110,1721)
def steps(t,n,dt,lvl=.87):
 for j in range(n):tap(t+j*dt,lvl*(1-.13*(j%2)))
def bell(t):
 for h,j in [(1245,0),(1661,.143)]:tone(t+j,h,.844,.033);tone(t+j,h*2.08,.402,.013)
for k,(at,r,prev,new) in enumerate(plan['events']):
 tap(at-.42,.56)
 for i in [0,1]:tone(at+.061*i,1150+290*i,.158,.083 if k<5 else .053,3)
 tone(at+.069,376,.316,.043)
 air(at,.232,.012,1694,5700)
for t in [85.56,91.13]:
 tone(t,932,.291,.051);tone(t+.062,1244,.456,.036)
for t in [29.62,73.24,119.788]:bell(t)
for t in [2.26,6.27,14.25,18.39,20.274,24.29,27.31,39.03,58.01,59.28,61.14,75.17,77.34,84.11,96.42,97.14,98.02,99.88,111.3,112.72,118.19,122.14,129.34,131.4,134.51,136.38]:
 air(t,.474,.013,814,4954,.075,2.6)
for t in [21.98,31.89,74.56,77.18,109.78,129.01,135.74]:
 tap(t,.735);tone(t,773,.117,.022)
for t,n,dt in [(6.18,5,.381),(8.12,7,.519),(29.17,4,.427),(38.71,6,.242),(55.12,4,.531),(63.14,5,.386),(73.1,4,.247),(119.49,23,.224),(124.75,6,.289),(127.05,3,.397)]:
 steps(t,n,dt,1.259 if t>117 else .75)
for t in [64.41,94.11,96.36,126.15]:
 air(t,.676,.041,78,413,.098,2.94);tone(t,276,.533,.016,2,.127,-236)
 tap(t+.523)
# Two short, breathy coughs
for t in [65.35,65.88]:
 air(t,.316,.073,235,1586,.018,3.14);air(t+.087,.281,.022,932,3851,.043)
 for j in [1,2,3,4,6]:tone(t+.024,214*j,.173,.043/j**.4,2,.019,-454*j)
for j in range(10):
 tone(113.866+.2934*(j+1),[493.88,587.33,659.25,740,830,988,1109,1244,1318,1479][j],.54,.016,4,.015)
for at in [131.022,132.325,133.635]:
 for j,hz in enumerate([740,988,1175,988]):
  tone(at+.118*j,hz,.386,.054 if at<133 else .017)
  tone(at+.118*j,hz*2,.208,.012)
for at in np.arange(0,138,4.51):air(at,6.43,.0038,130,620,1.57,.35)
def note(at,n,vol,d=4.15):
 h=440*2**((n-69)/12)
 for k,v in [(1,1),(2.003,.29),(3.004,.09)]:
  tone(at,h*k,d,vol*v,3.19,.019,channel=score)
 tone(at,h-.46,d,.467*vol,2.96,.063,channel=score)
for j,at in enumerate([56,60,63,67,71,75,79,83,87,91,95,99,102,106.1,110.5,114.44,118,121,124,127.8,131.1,135.23]):
 n=[50,47,55,54,52,50,49,47,55,52,50,49,47,47,43,50,47,45,43,42,43,47][j]
 v=.017 if j<13 else .024
 note(at,n,v);note(at+.113,n+7,v*.61)
 if j in (2,5,8,11,13,14,15,19,21):note(at+.237,n+24,.012)
for a in np.arange(118.1,126.3,.514):
 tone(a,81,.337,.051,4,.022,-65);tone(a+.156,62,.241,.027)
mix=voice+fx+score
out=bg+np.stack([mix+.068*np.roll(score,426),mix+.082*np.roll(score,787)],axis=1)
out[-6000:]*=np.linspace(1,0,6000)[:,None]
wavfile.write('rough.wav',S,(np.tanh(out*1.31)*32765).astype('int16'))
