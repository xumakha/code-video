"""Score and Foley in final picture time. Run with python -m skyfly.score."""
from town.mac_audio import music_bed
import os,json,numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/skyfly')
S=24000
voice=np.load('voice.npy')
plan=json.load(open('plan.json'))
assert not plan['draft']
bg=music_bed(voice,S)
f=np.arange(len(voice))/S
bg*=np.interp(f,[0,18,25,38,48,56,58.9,66.64,68.2,77,80,87,94,99,104,111,113,118,126,131,136,141,147.5,149.99,150.8,154.9,159,166,175,176.89,177],[1,.92,.83,.89,.92,.81,0,0,.67,.57,.44,.49,.16,.29,.24,.48,.61,.64,.73,.59,.39,.28,.16,0,0,.33,.67,.94,.86,.76,.035])[:,None]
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
 if value==-100:
  if t<73.78:damage(t)
  continue
 damage(t)
 if id=='H' and value==-1:continue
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
def buzz(t,d,v):
 x=np.arange(round(d*S))/S
 phi=2*np.pi*np.cumsum(518+37*np.sin(18*x)+19*np.sin(42*x)+72*np.sin(x/d*np.pi))/S
 add(fx,t,v*(np.sin(phi)+.47*np.sin(2*phi)+.29*np.sin(3*phi))*np.sin(np.pi*x/d)**.72)
buzz(15.88,1.96,.014)
air(17.12,.46,.019,207,1817,.14,1.6)
tap(34.376)
steps(53.023,5,.221)
tap(58.705,1.3)
air(58.212,9.01,.012,164,874,.86,1.4)
air(59.017,7.91,.013,84,290,1.158,1.21)
for j in range(14):
 t=59.897+(j//2)*1.047+(j%2)*.223
 v=(.55+.053*j)*(1-.25*(j%2))
 tone(t,81-j%2*11,.368,v*.194,5,.021,-133)
 tone(t,161-j%2*22,.259,v*.071,6,.009,-218)
 air(t,.33,v*.045,47,168,.013)
 tap(t+.124,v*.38)
steps(67.311,12,.231)
# Recess the machine in the distance and bring it forward for the matched detail shots.
air(69.717,2.64,.029,87,1103,.493,1.4)
for h in [62,127,248,497]:tone(69.915,h,2.666,.023,1.36,.372,h*.199)
for t,id,value in plan['events']:
 if value!=-100:continue
 gain=np.interp(t,[71.6,76,78,85,90,101,106,108,109.5,112,113,118.9,119.3,120.55,122,126,130,133,134.2],[1,.82,.64,.39,.2,.29,.41,.47,.87,.66,.068,.063,.75,.092,.21,.073,.64,.91,.94])
 for k in range(4):
  a=t+.08*k
  air(a,.079,.019*gain,221,2047,.002,3)
  tone(a,144,.097,.049*gain,4,.003,-360)
 shock(t,gain*.509)
for j in range(4):tone(74.28+.119*j,1544,.132,.013,bend=3167)
for j in range(12):air(75.974+j*.124,.158,.028,122,4311)
shock(76.196,.87)
# Tremor, skidding tyres, rolling bin, furniture and quarry workers.
air(77.659,12.71,.031,40,191,.311,1.8)
for j in range(8):
 tone(78.497+.247*j,303+j*37,.283,.019,3,.027,651)
 tap(78.718+.206*j,.617)
air(78.191,2.17,.021,137,1318,.42,.753)
for j in range(7):
 air(80.761+j*.175,.59,.017,203,727,.033,2)
 tone(80.823+j*.168,382,.186,.014,3,.036,-614)
steps(82.128,8,.201)
steps(82.237,7,.207,.72)
tap(83.752);air(84.435,5.724,.011,86,701,.726,1.483)
for h in [49,73,98,148]:tone(86.731,h,17.146,.013,.68,3.162,-.371,score)
air(89.286,12.11,.034,37,166,1.412,.977)
for j in range(46):
 t=89.916+rng.uniform(0,10.17)
 air(t,.362,.015,127,782)
 tap(t,.344)
for t in [91.648,93.441,95.031,97.764,100.18]:shock(t,.88)
roar(94.553,2.698,.064)
tone(95.087,466,.796,.024,4,.057);tone(95.214,698,.681,.024,4,.017)
roar(101.593,1.76,.068)
air(103.342,2.564,.048,46,328,1.245,.93)
shock(105.67,1.45)
for j in range(32):
 t=105.673+rng.uniform(0,1.516)
 air(t,.289,.037,154,2344,.001)
 tap(t,.86)
 if j%3==0:tone(t,rng.uniform(2176,3867),.243,.019)
steps(107.483,6,.22)
roar(109.713,1.275,.051)
air(110.785,2.334,.026,87,452,.964)
buzz(112.973,1.36,.015)
air(114.838,.552,.021,165,1284,.116)
buzz(117.947,1.25,.011)
damage(120.692);damage(121.66)
air(123.581,2.301,.025,66,521,.543)
steps(130.115,11,.176)
steps(130.26,10,.173,.73)
for j in range(4):
 tap(132.174+j*.266)
 tone(132.181+j*.269,779,.184,.016)
tap(134.264,1.326);tone(134.289,991,.112,.032);tone(134.412,622,.225,.036)
for j in [1,2,3]:tone(134.27,282*j,.688,.034/j,3,.018,-359*j)
air(134.266,.7,.021,79,624)
air(136.611,6.31,.014,53,262,.41,.34)
for j in [1,2,3]:tone(136.832,54*j,13.417,.016/j,.25,2.93,1.361*j,score)
tap(142.667,1.2);tap(143.282,1.6)
# Hydraulic release, falling chips, air displaced by the palm.
air(143.231,6.961,.029,207,1978,.172,1.27)
for j in [1,2,3,5]:
 tone(143.296,103*j,6.984,.023/j**.5,.847,.308,5.769*j)
for j in range(14):
 tap(147.975+j*.123,.566)
 air(148.229+j*.112,.192,.013,164,2147)
air(145.053,5.61,.07,39,526,4.832,.46)
tone(149.697,147,1.172,.068,1.37,.341,-94)
air(150.861,3.84,.012,46,392,.864,.58)
air(155.23,3.951,.023,71,544,.336,1.738)
# Low, voiced yawn, then a long exhalation as the landscape settles.
for j in range(1,8):
 x=np.arange(round(S*3.365))/S
 ph=np.cumsum(2*np.pi*(64+43*np.sin(x/3.365*np.pi))/S)
 add(fx,156.61,.043*np.sin(j*ph)*np.sin(x/3.365*np.pi)**1.13/j)
air(158.483,4.716,.023,57,392,.492,1.131)
shock(162.695,.462)
air(164.251,1.244,.012,268,976,.185,2.168)
for j in range(6):tone(166.359+j*.214,1511+(j%2)*367,.204,.009,3,.026,1869)
for i in range(4):air(169.059+i*.042,.126,.021,612,5187)
buzz(169.827,1.316,.013)
air(174.533,.706,.022,442,2473,.146,2.84)
buzz(174.932,1.846,.014)
out=bg+(voice+fx+score)[:,None]
out*=np.interp(f,[0,150.157,150.181,150.781,150.839,176.976,177],[1,1,.04,.04,1,1,0])[:,None]
wavfile.write('rough.wav',S,(np.tanh(out*1.31)*32765).astype('int16'))
