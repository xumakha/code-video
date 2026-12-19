from pathlib import Path
import json,numpy as np,sys,subprocess,os
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
sys.path.insert(0,'core/audio')
from synth_audio import synth_sfx
from background import preferred_bed
p=Path('out/milo');dest=Path(os.environ.get('CODE_VIDEO_DIR') or 'D:/Downloads/video 30/milo')
dest.mkdir(parents=True,exist_ok=True)
sr=48000;N=113*sr;time=np.arange(N)/sr
voice=np.zeros(N)
script=json.loads((p/'script.json').read_text(encoding='utf8'))
starts=[a for a,b in json.loads((p/'times.json').read_text())]
starts[0]=.73;starts[9]=44.02;starts[27]=106.82
lines=[];cues=[];est=[]
def read(file,filter):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-af',filter,'-ar','48000','-ac','1','-f','f32le','-']),'<f4').copy()
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n//1000%60:02}'.rsplit(',',1)[0]+f',{n%1000:03}'
for i,start in enumerate(starts):
 tag={0:'d',7:'d',15:'d',23:'e',24:'e',27:'e',28:'d'}.get(i,'v')
 shift=.895 if i in [9,10,13,16,17] else 1.164 if i in [14,24,27,28] else 1.062 if i in [15,23] else 1
 data=read(p/f'{tag}{i}.wav',f'aresample=48000,asetrate={round(sr*shift)},aresample=48000,atempo={1.15/shift}')
 nz=np.flatnonzero(abs(data)>.005);a=max(0,nz[0]-1000);z=min(len(data),nz[-1]+1750)
 data=data[a:z];data*=min(.874/np.max(abs(data)),.134/np.sqrt(np.mean(data**2)))
 data[:240]*=np.linspace(0,1,240);data[-300:]*=np.linspace(1,0,300)
 if i in [16,17]:data=sosfilt(butter(2,[170,7800],fs=sr,btype='bandpass',output='sos'),data)
 if i==28:start=111.628-len(data)/sr
 n=round(start*sr);end=start+len(data)/sr
 assert not lines or lines[-1][1]<start,(lines[-1],start)
 voice[n:n+len(data)]=data;lines.append([start,end])
 words=script[i].split()
 asr=json.loads((p/f'{"asr" if tag=="v" else tag}{i}.json').read_text(encoding='utf8'))
 entries=[]
 for word,u,v in asr:
  if entries and word.strip('.,!?').lower()=='lô' and len(asr)>len(words):entries[-1][1]=v
  else:entries.append([u,v])
 def adjust(t):return min(end,max(start,start+t/1.15-a/sr))
 aligned=[[w,adjust(u),adjust(v)] for w,(u,v) in zip(words,entries)]
 if len(entries)!=len(words) or any(j[2]-j[1]<.02 for j in aligned):
  est.append(i);aligned=[[w,start+k*(end-start)/len(words),start+(k+1)*(end-start)/len(words)] for k,w in enumerate(words)]
 aligned[0][1]=start;aligned[-1][2]=end
 group=[]
 for j,w in enumerate(aligned):
  group.append(w)
  if len(group)>=4 or w[0][-1] in '.,?!…' or j==len(words)-1 or aligned[j+1][1]-w[2]>.35 or (len(group)==3 and len(words)-j==3):
   cues.append([group[0][1],group[-1][2],group]);group=[]
 print(i,round(start,2),round(end,2),flush=True)
(dest/'Milo.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+ ' '.join(w[0] for w in words)+'\n' for i,(a,b,words) in enumerate(cues)),encoding='utf8')
(dest/'post.txt').write_text('CON CHÓ KHÔNG BAO GIỜ NHẬN NHẦM CHỦ\n\nNgày nào bố về, Milo cũng chạy ra cổng đón. Tối nay, nó lại đứng chắn trước cửa và sủa đến khản giọng.\n\n#Milo #ChuyenKe #HoatHinh3D #Shorts',encoding='utf8')
track=np.zeros((N,2))
rng=np.random.default_rng(714)
milo=np.zeros(N)
def put(t,s,g=1,pan=0,woof=False):
 a=round(t*sr);s=s[:N-a]
 if s.ndim==2:s=s.mean(axis=1)
 if woof:milo[a:a+len(s)]+=s*g
 track[a:a+len(s),0]+=s*g*(1-pan);track[a:a+len(s),1]+=s*g*(1+pan)
def dog(t,id,level,length=9,skip=0,pitch=1,pan=0,near=True):
 x=read(p/f'fx{id}.mp3',f'aresample=48000,asetrate={round(sr*pitch)},aresample=48000,highpass=f=80')
 x=x[round(skip*sr):round((skip+length)*sr)]
 x/=np.max(abs(x))+.00001
 x[:430]*=np.linspace(0,1,430);x[-1800:]*=np.linspace(1,0,1800)
 put(t,x,level,pan,near)
 if t<103:put(t+.085,x,.071*level,-pan)
for t,s,d,k in [(.01,.366,1.62,1),(3.43,.225,1.41,.932),(7.43,.18,1.94,1.085),(35.32,.256,1.67,.97),(37.83,.167,.92,1.035),(40.18,.156,1.86,1.05),(42.79,.152,.95,.96),(50.64,.134,.97,1.11),(56.08,.115,1.31,1),(63.89,.123,1.58,1.026),(78.9,.135,.96,.948),(83.1,.183,1.58,1.03),(111.782,.329,1.018,1.023)]:
 dog(t,54,s,d,.105,k)
dog(20.16,52,.067,2.5,.1,1.093)
dog(33.02,56,.149,2.36,.12,1.02)
dog(44.77,53,.091,2.48,.25,.953)
dog(51.54,56,.158,3.83,.27,1.034)
dog(92.64,52,.055,2.1,.17,.95)
for j,t in enumerate([39.68,58.11,76.89,84.24]):
 dog(t,60,[.108,.05,.084,.05][j],[9.45,6.5,7.1,2.1][j],.15,.925+j*.04,-.39,False)
dog(41.76,51,.062,2.6,.04,.833,.52,False)
dog(104.02,56,.226,5.69,.098,.94)
dog(108.65,53,.177,3.12,.081,.987)
vox=maximum_filter1d(np.abs(voice).reshape(-1,1600).max(1),size=7)
duck=np.interp(time,np.arange(len(vox))/30,gaussian_filter1d(1-.37*(vox>.03),1.4))
track*=duck[:,None]
env=np.clip((np.abs(milo).reshape(-1,1600).max(1)/.167)**.785,0,1)
env=gaussian_filter1d(maximum_filter1d(env,size=2),.8)
(p/'cues.json').write_text(json.dumps(dict(cues=cues,lines=lines,barks=np.round(env,3).tolist(),estimated_or_split_lines=est,timing='Whisper word timestamps with interpolated unmatched phrases'),ensure_ascii=False),encoding='utf8')
def tone(t,hz,dur,vol,dec=5,bend=0):
 a=np.arange(round(sr*dur))/sr
 put(t,np.sin(2*np.pi*(hz*a+bend*a*a))*np.minimum(1,a*310)*np.exp(-dec*a/dur)*np.minimum(1,(dur-a)*58),vol)
def sfx(t,kind,vol):
 put(t,synth_sfx(kind,seed=round(t*50)),vol)
for t in [5.31,5.41,21.99,30.88,46.97,54.34,57.45,57.78,74.54,75.55,76.29,76.68,77.22,81.96,92.24,99.01]:
 sfx(t,'stamp',.42 if t in [5.31,92.24] else .219)
 tone(t,115,.236,.073,4.4,-95)
for t in [6.73,6.82,17.44,31.36,57.48,57.79,58.81,58.93,62.42,89.39,92.55]:
 sfx(t,'click',.57);tone(t,1698,.141,.066)
for t in [17.42,31.27,83.41,89.87]:
 x=np.arange(27800)/sr
 put(t,np.sin(np.cumsum(465+117*np.sin(8*x)+11*np.sin(66*x))*2*np.pi/sr)*np.sin(np.pi*x/x[-1])**2,.044)
for t in [13.15,66.03,66.5]:
 for j,hz in enumerate([660,831,988]):tone(t+.111*j,hz,.401,.062)
for start,stop,dt in [(2.93,4.07,.17),(9.66,13.23,.35),(17.27,20.29,.168),(27.7,29.82,.29),(36.03,37.51,.19),(55.93,57.66,.33),(58,58.7,.202),(60.15,61.35,.27),(66.1,67.18,.21),(81.71,85.79,.324),(87.4,89.5,.212),(90.27,91.84,.17),(95.26,97.71,.312)]:
 for x in np.arange(start,stop,dt):sfx(x,'stamp',.065)
room=sosfilt(butter(3,[126,1030],fs=sr,btype='bandpass',output='sos'),rng.normal(size=N))
room*=np.interp(time,[0,17,26,28,33,44,77,91,94,103,104,113],[.034,.025,.038,.012,.024,.022,.028,.015,.012,.011,0,0])
track+=room[:,None]
for x in [1.55,12.36,17.13,17.38,19.77,22.6,23.76,26.4]:tone(x,1780,.189,.016,2,1866)
for x in np.arange(31.14,103.27,1.78):
 for k in range(3):tone(x+.086*k,3712,.057,.0042,1.6,301)
music=preferred_bed(voice,sr,path='D:/Downloads/TEMPOREX - Numbers (Instrumental Perfect intro loop).mp3')
music*=np.interp(time,[0,8,15,17,27,35,46,56,66,75,80,86,93,99,103,103.86,113],[.27,.39,.53,.98,.85,.45,.39,.25,.42,.29,.17,.48,.75,.56,.21,0,0])[:,None]
mix=track+voice[:,None]
for suffix,x in [('final',mix+music),('clean',mix)]:
 x[round(112.8*sr):]=0
 raw=p/(suffix+'-input.wav')
 wavfile.write(raw,sr,(x*(.93*32767/np.max(abs(x)))).astype('int16'))
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','loudnorm=I=-14:TP=-1.5:LRA=10','-ar','48000',str(p/(suffix+'.wav'))],check=True)
