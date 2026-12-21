"""Score and Foley in final picture time. Run with python -m goodjail.score."""
from town.mac_audio import music_bed
import os,json,numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/goodjail')
S=24000
voice=np.load('voice.npy')
plan=json.load(open('plan.json'))
assert not plan['draft']
bg=music_bed(voice,S,path='~/.code-video/background.mp3')
f=np.arange(len(voice))/S
bg*=np.interp(f,[0,18,27,33,46,49,65,70,80,91,96,103,115,118,123,125.8,126.5,132,132.6,133.41,135.58,135.91],[.89,.72,.64,.98,.93,.71,.75,.51,.75,.54,.48,.77,.6,.37,.16,.1,.72,.49,.17,.24,.99,0])[:,None]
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
def rattle(t,lvl=1):
 for i,(hz,dt) in enumerate([(2170,0),(2891,.034),(1457,.071),(3736,.09)]):
  tone(t+dt,hz,.189,.043*lvl,4,.002);air(t+dt,.07,.031*lvl,1400,8331,.001)
def gate(t,d):
 air(t,d,.034,90,651,.119,.79)
 for j in range(1,5):tone(t,72*j,d,.018/j**.47,1.34,.13,j*7)
 for j in range(round(d/.146)):tap(t+.146*j,.56)
 tap(t+d,1.698);rattle(t+d,.67)
for at in [5.611,132.464]:
 rattle(at-.436,.57);rattle(at);tap(at+.012,1.193)
for at,n,dt in [(0,6,.406),(3.16,4,.391),(8.41,10,.227),(28.21,11,.467),(50.46,4,.394),(54.37,5,.411),(69.12,5,.37),(81.41,7,.422),(83.27,9,.213),(92.75,10,.32),(100.91,17,.236),(115.21,10,.222),(133.47,4,.421)]:steps(at,n,dt,1.13 if at>100 else .687)
for at in [1.62,85.32]:
 air(at,1.38,.067,95,1210,.428,1)
 tone(at,147,1.174,.036,1.93,.311,-74)
 tone(at+.494,1622,.652,.018,2.54,.061,-1023)
 air(at+.524,.651,.021,681,2013,.104,1.74)
for at in [9.43,13.62,15.29,19.96,25.04,39.13,52.34,59.54,66.94,81.36,84.19,93.76,95.78,118.18,127.14,129.55,134.37]:
 air(at,.421,.021,726,4115,.071,2.47)
tap(21.286,1.84);air(21.29,.166,.036,98,894)
gate(27.789,3.144)
for j in range(3):
 t=32.627+j*1.065
 tone(t,129,.316,.056,4,.005,-207);tap(t,.67)
air(42.366,1.658,.008,978,4215,.11,.713)
for i in range(11):tone(42.497+i*.101,627+351*rng.random(),.08,.014,4,.01,1041)
tap(51.728);rattle(53.152,.493);tone(53.478,455,.886,.009,1.664,.112,-198)
for i in range(5):air(60.067+.212*i,.152,.016,3256,6721,.028)
for i in range(9):
 t=71.166+.411*i
 tap(t,.858);tone(t,698+i%3*96,.229,.018)
tap(81.09,1.37)
for i in range(3):
 at=86.023+.173*i
 tap(at,1.144);tone(at,266,.281,.034,2.3,.004,-365)
for t in [87.2,87.773]:
 air(t,.479,.043,1060,8762)
 for i in range(12):tone(t+rng.random()*.433,1259+3170*rng.random(),.183,.013)
air(89,3.19,.018,179,1244,.25,.38)
for t in [95.37,96.62,97.711]:rattle(t,.641)
for i in range(4):
 at=104.69+i*.188
 tap(at,1.413);tone(at,322,.341,.04)
gate(105.97,.414);gate(115.014,.672);gate(116.823,.63)
rattle(129.871,.57)
for a in np.arange(0,136,4.38):air(a,5.994,.0031,182,752,1.13,.32)
mix=voice+fx
out=bg+mix[:,None]
out[-6000:]*=np.linspace(1,0,6000)[:,None]
wavfile.write('rough.wav',S,(np.tanh(out*1.31)*32765).astype('int16'))
