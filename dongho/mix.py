from pathlib import Path
import json,numpy as np,sys,re,os,subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
from synth_audio import synth_sfx
p=Path('out/dongho')
dest=Path(os.environ.get('CODE_VIDEO_DIR') or 'D:/Downloads/video 30/dong-ho-dem-nguoc')
dest.mkdir(exist_ok=True,parents=True)
edits=[(0,0),(3.39,3.39),(8,7.63),(17,15.06),(26,23.95),(29.57,27.68),(32.14,30.25),(35,31.84),(45,40.09),(48.3,42.77),(54,48.47),(63.17,57.64),(73,65.93),(83,74.74),(93,81.89),(96,84.71),(102,89.06),(112,98.45),(122,108.45),(129.32,114.99),(132,117.7)]
def new(t):return np.interp(t,*zip(*edits))
duration=117.7
sr=48000
nframes=round(duration*30)
N=nframes*1600
voice=np.zeros(N)
lines=[];cues=[];est=[]
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
script=json.loads((p/'script.json').read_text(encoding='utf8'))
starts=[.09,7.74,15.09,22.42,24.02,28.64,32.08,33.71,37.37,41.92,48.51,52.69,56.13,57.84,61.97,63.48,66.12,70.13,75.0,78.73,82.2,89.15,91.24,93.48,95.23,98.71,100.87,104.48,114.99]
for i,start in enumerate(starts):
 tag={14:'d',19:'d',21:'d',12:'e',18:'d',26:'e'}.get(i,'v')
 shift=1.167 if i in [3,6,7] else .927 if i in [19,20,28] else 1
 data=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(p/f'{tag}{i}.wav'),'-af',f'aresample=48000,asetrate={round(sr*shift)},aresample=48000,atempo={1.15/shift}','-ar','48000','-ac','1','-f','f32le','-']),'<f4').copy()
 nz=np.flatnonzero(abs(data)>.005);a=max(0,nz[0]-1000);z=min(len(data),nz[-1]+1800)
 data=data[a:z];data*=min(.84/np.max(abs(data)),.127/np.sqrt(np.mean(data**2)))
 data[:240]*=np.linspace(0,1,240);data[-300:]*=np.linspace(1,0,300)
 if i==28:start=117.47-len(data)/sr
 if i==20:start=84.71-len(data)/sr
 n=round(start*sr);end=start+len(data)/sr
 assert not lines or lines[-1][1]<start,(lines[-1],start)
 voice[n:n+len(data)]=data;lines.append([start,end])
 words=script[i].split()
 asr=json.loads((p/f'{"asr" if tag=="v" else tag}{i}.json').read_text(encoding='utf8'))
 entries=[]
 for word,u,v in asr:
  count={'90':2,'68':3}.get(word.strip('.,!?'),1)
  if count>1:est.append(i)
  for k in range(count): entries.append([u+(v-u)*k/count,u+(v-u)*(k+1)/count])
 if len(entries)!=len(words):
  est.append(i);entries=[[k*len(data)/sr*1.15/len(words)+a/sr,(k+1)*len(data)/sr*1.15/len(words)+a/sr] for k in range(len(words))]
 def adjust(t):return min(end,max(start,start+t/1.15-a/sr))
 aligned=[[w,adjust(u),adjust(v)] for w,(u,v) in zip(words,entries)]
 aligned[0][1]=start;aligned[-1][2]=end
 for j in range(len(aligned)):
  if aligned[j][2]-aligned[j][1]<.015:
   est.append(i)
   aligned=[[w,start+k*(end-start)/len(words),start+(k+1)*(end-start)/len(words)] for k,w in enumerate(words)]
   break
 group=[]
 for j,w in enumerate(aligned):
  group.append(w)
  if len(group)>=4 or re.search('[.,?!…]$',w[0]) or j==len(words)-1 or aligned[j+1][1]-w[2]>.35 or (len(group)==3 and len(words)-j==3):
   cues.append([group[0][1],group[-1][2],group]);group=[]
 print(i,round(start,2),round(end,2),flush=True)
(p/'cues.json').write_text(json.dumps(dict(cues=cues,lines=lines,estimated_or_split_lines=sorted(set(est)),timing='Whisper timestamps with estimated subdivisions and unmatched lines'),ensure_ascii=False),encoding='utf8')
(p/'edit.json').write_text(json.dumps(dict(map=edits,duration=duration,cut=117.47)),encoding='utf8')
(dest/'Dong-ho-dem-nguoc.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+ ' '.join(w[0] for w in words)+'\n' for i,(a,b,words) in enumerate(cues)),encoding='utf8')
(dest/'post.txt').write_text('CHIẾC ĐỒNG HỒ ĐẾM NGƯỢC\n\nEm gái tôi còn 68 năm. Tôi chỉ còn chưa đầy 10 phút. Lúc ấy, tôi chỉ ước mình có thể chạy đua với nó thêm một lần nữa.\n\n#ChuyenKe #HoatHinh3D #Shorts',encoding='utf8')
t=np.arange(N)/sr
music=preferred_bed(voice,sr,path='D:/Downloads/TEMPOREX - Numbers (Instrumental Perfect intro loop).mp3')
music*=np.interp(t,[0,3.24,6,9,23,33,40,46.75,duration],[.34,.12,.25,.91,.92,.39,.28,0,0])[:,None]
mix=np.repeat(voice[:,None],2,axis=1)
def put(at,arr,amp):
 n=round(new(at)*sr);x=arr[:N-n]
 mix[n:n+len(x)]+=amp*(x[:,None] if x.ndim==1 else x)
def tone(at,hz,dur,vol,dec=5,bend=0):
 a=np.arange(round(sr*dur))/sr
 put(at,np.sin(2*np.pi*(hz*a+bend*a*a))*np.minimum(1,a*300)*np.exp(-dec*a/dur)*np.minimum(1,(dur-a)*40),vol)
for a in [.06,1,2,3,48.3,49.3,50.3,51.3,52.3]+list(range(112,123)):
 tone(a,1270,.125,.068);tone(a,635,.15,.026)
for a in [63.17,63.29]:tone(a,779 if a<63.2 else 1130,.215,.064)
for a in [38.48,97.68,98.05,98.29,98.6,100.31,109.04,80.29,80.53]:
 tone(a,1880,.36,.063);tone(a,2640,.22,.04)
for a in [4.44,67,75.05,75.97,77.49,79.78,80.32,97.38,126.01,126.8]:
 put(a,synth_sfx('stamp',seed=13),.24)
for start,stop,dt in [(4.23,6.26,.28),(17.67,22.88,.26),(17.8,22.03,.222),(76,77.47,.225),(78,78.8,.18),(83.2,85.6,.26),(97.57,100.79,.27),(126.93,129,.159)]:
 for a in np.arange(start,stop,dt):put(a,synth_sfx('stamp',seed=round(a*7)),.09)
for a in [8.5,8.73,14.63,19.2,20.23,29.09]:
 tone(a,1980,.13,.016,2,2100)
for a in [45,45.31,45.63,45.91,46.11,46.36,46.61,46.99,47.49,48.03,95.24]:
 put(a,synth_sfx('click',seed=112),.22)
rng=np.random.default_rng(73)
room=sosfilt(butter(3,[95,770],fs=sr,btype='bandpass',output='sos'),rng.normal(size=N))
mix+=(room*np.interp(t,[0,32,47.55,47.77,48.47,48.62,110,114,117.47],[.028,.019,.012,0,0,.017,.012,.008,0]))[:,None]
for a in [54.33,54.69,55.48,106.22,106.71,107.28,108.55]:
 dur=.59;v=np.arange(round(sr*dur))/sr
 x=340+64*np.sin(pi:=np.pi*v/dur)-36*v
 put(a,(np.sin(np.cumsum(x)*6.283/sr)+.59*rng.normal(size=len(v)))*np.sin(pi)**3,.008)
for suffix,track in [('final',mix+music),('clean',mix)]:
 track[round(117.47*sr):]=0
 raw=p/(suffix+'-input.wav')
 wavfile.write(raw,sr,(track*(.93*32767/np.max(abs(track)))).astype('int16'))
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af','loudnorm=I=-14:TP=-1.5:LRA=10','-ar','48000',str(p/(suffix+'.wav'))],check=True)
