"""Score and Foley in final picture time. Run with python -m skyhp.score."""
from town.mac_audio import music_bed
import os,json,numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/skyhp')
S=24000
voice=np.load('voice.npy')
plan=json.load(open('plan.json'))
assert not plan['draft']
bg=music_bed(voice,S)
f=np.arange(len(voice))/S
bg*=np.interp(f,[0,18,25,38,48,57,59,60,69,70.4,78,80.1,82,92,99.7,101,103,110,117,122,123.52],[1,.92,.83,.89,.92,.87,.35,0,0,.71,.57,.14,.53,.68,.5,.31,.17,.12,.22,.19,0])[:,None]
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
def shock(t,v):
 tone(t,97,.66,.14*v,5,.004,-106)
 tone(t,158,.41,.047*v,4,.012,-186)
 air(t,.32,.041*v,73,482)
def roar(t,d,level):
 x=np.arange(round(d*S))/S
 progress=x/d
 hz=np.interp(progress,[0,.13,.37,.81,1],[41,72,63,40,29])
 phase=2*np.pi*np.cumsum(hz*(1+.034*np.sin(54*x)+.033*np.sin(81*x)))/S
 sound=sum(np.sin(phase*k+.3*k)/k**.65 for k in range(1,20))
 breath=signal.sosfilt(signal.butter(3,[166,1240],fs=S,btype='bandpass',output='sos'),rng.normal(size=len(x)))
 env=np.interp(progress,[0,.089,.23,.79,1],[0,.89,1,.6,0])
 # Two resonant bands over a rasping, irregular glottal pulse.
 throat=np.tanh(.82*sound+.55*breath)+.31*np.sin(phase*.493)
 def resonate(h,q):
  a=signal.lfilter(*signal.iirpeak(h,q,fs=S),throat)
  return a/(np.std(a)+1e-8)
 growl=resonate(233,3.8)*.46+resonate(475,4.6)*.24+resonate(1004,4.9)*.074
 snarl=np.interp(progress,[0,.15,.62,1],[0,.51,.28,.04])*resonate(733,4.7)
 y=(.36*throat+.57*growl+snarl*.37+.28*np.sin(phase))*(.85+.15*np.cos(36*x))
 rasp=(.76+.24*np.cos(36*x))*np.tanh(.67*sound+1.42*breath)
 add(fx,t,level*env*(.62*rasp+.46*y))
def damage(t):
 tone(t,989,.119,.039,2,.002,-4086)
 tone(t+.073,552,.201,.046,4,.002,-1461)
 tone(t+.106,293,.156,.038,4,.002,-911)
steps(.08,11,.236,.77)
air(2.591,.48,.022,254,1633,.103,2)
for t,id,value in plan['events']:
 if value>0:
  for j,h in enumerate([660,831,987,1320]):
   tone(t+.075*j,h,.345,.036)
  continue
 damage(t)
 if id=='H':
  shock(t,.89);air(t,.29,.061,235,1131)
 elif value==-1:
  air(t-.192,.188,.029,143,1980,.16,.03)
  shock(t,.95)
  for h in [1680,2667,4124]:tone(t,h,.32,.034,5,.001)
  for j in range(7):air(t+.034*j,.121,.025,370,4231)
 else:shock(t,.68)
air(8.294,.39,.026,721,3095,.024)
for i in range(5):air(10.032+i*.044,.127,.032,612,6187)
for i in range(3):tone(12.429+i*.13,601,.12,.026,3,.01,1644)
tone(14.614,162,.826,.026,2,.165,-43)
steps(18.09,8,.362,.72)
air(19.031,1.97,.033,49,563,.641,1.84)
for j in range(1,5):tone(19.1,72*j,1.645,.034/j,1.357,.51,j*-13)
shock(21.212,.768)
for h in [233,293,349]:tone(21.221,h,1.9,.018,4,.008,-17)
tap(29.131,.84);tone(30.746,796,.111,.028,bend=1417)
air(32.808,.192,.024,568,1933)
steps(48.014,7,.224)
tap(50.078);tone(50.126,1305,.337,.026)
air(59.018,10.416,.012,164,874,.86,1.4)
air(60.228,8.733,.015,84,290,1.158,1.21)
for j,t in enumerate([61.216,61.441,62.269,62.493,63.32,63.544,64.372,64.596,65.424,65.648,66.476,66.70,67.528,67.752,68.58,68.804]):
 v=(.44+.051*j)*(1-.25*(j%2))
 tone(t,81-j%2*11,.368,v*.194,5,.021,-133)
 tone(t,161-j%2*22,.259,v*.071,6,.009,-218)
 air(t,.33,v*.045,47,168,.013)
 tap(t+.124,v*.38)
steps(69.331,14,.222)
air(72.216,6.81,.033,81,1247,.68,1.42)
for h in [62,127,248,497]:tone(72.115,h,5.366,.025,1.31,.94,h*.082)
for j in range(54):
 t=73.64+.078*j
 air(t,.075,.024,263,2499,.004,3)
 tone(t,128,.131,.045,5,.005,-247)
for j in range(4):tone(76.52+.119*j,1544,.132,.013,bend=3167)
for j in range(12):air(77.986+j*.113,.158,.028,122,4311)
shock(78.157,.945)
roar(79.83,2.48,.132)
steps(80.35,27,.213,.93)
steps(86.461,21,.213,.91)
air(85.875,.39,.045,626,5299)
for j in range(12):tap(86+j*.075,.97)
shock(86.113,1.31);air(86.164,1.527,.077,81,619,.062)
air(91.421,11.316,.013,116,443,1.611,1.54)
for t,h in [(95.28,349),(96.021,523),(96.127,698),(100.512,185),(101.142,185),(101.74,185)]:
 tone(t,h,.73,.039,4,.012);tone(t,h*2,.38,.019)
for j,h in enumerate([36,55,73,108,145]):
 tone(100.822,h,17,.016,1.5,1.918,.14*j,score)
air(103.224,12.79,.046,40,116,1.423,.74)
for j in range(55):
 t=103.623+rng.uniform(0,10.17)
 air(t,.362,.014,127,782)
 tap(t,.356)
for t in [104.338,106.712,109.273,111.162,113.682,115.37]:shock(t,.935)
roar(110.885,2.124,.092)
roar(115.466,1.711,.112)
tone(117.33,436,.851,.021,3,.072,172)
for j in range(9):shock(118.353+.58*j,1.24-j*.084)
air(plan['shadowAt'],5.621,.043,43,316,1.952,.36)
for j in [1,2,3,5]:
 tone(124.238,j*41,5.656,.022,1.021,1.752,1.669*j,score)
air(127.21,1.661,.044,59,1421,1.198,.44)
shock(128.284,1.651)
roar(128.735,1.821,.337)
shock(129.3,1.152)
mix=voice+fx+score
out=bg+mix[:,None]
cut=round(129.863*S)
out[cut-72:cut]*=np.linspace(1,0,72)[:,None]
out[cut:]=0
wavfile.write('rough.wav',S,(np.tanh(out*1.31)*32765).astype('int16'))
