from pathlib import Path
import os,sys,subprocess,json,re,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sys.path.insert(0,'core/audio')
from background import preferred_bed
from synth_audio import synth_sfx
p=Path('out/lang101')
dest=Path(os.environ.get('CODE_VIDEO_DIR') or 'D:/Downloads/video 30/lang-101');dest.mkdir(parents=True,exist_ok=True)
sr=48000
script=json.loads((p/'script.json').read_text(encoding='utf8'))
times=json.loads((p/'times.json').read_text())
voice=np.zeros(sr*123)
lines=[];cues=[];est=[]
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
for i,(start,dur) in enumerate(times):
 tag={2:'b',7:'c',9:'b',13:'c',16:'b',19:'d',23:'c',29:'v'}.get(i,'v')
 shift=1.045 if i in [3,7,9,13,14,18,28,29] else .939 if i in [2,4,21,22,23] else 1.074 if i in [8,10] else 1
 data=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(p/f'{tag}{i}.wav'),'-af',f'aresample=48000,asetrate={round(sr*shift)},aresample=48000,atempo={1.15/shift}','-ar','48000','-ac','1','-f','f32le','-']),'<f4').copy()
 nz=np.flatnonzero(abs(data)>.005);a=max(0,nz[0]-1000);z=min(len(data),nz[-1]+1800)
 data=data[a:z];data*=min(.84/np.max(abs(data)),.133/np.sqrt(np.mean(data**2)))
 data[:240]*=np.linspace(0,1,240);data[-300:]*=np.linspace(1,0,300)
 if i==29:start=121.88-len(data)/sr
 if i==28:start=119.192-len(data)/sr
 if i==27:
  import wave
  w=wave.open(str(p/'v29.wav'));lastlen=w.getnframes()/w.getframerate()/1.15-.23
 if i==6:
  start=26.78
  split=int((2.98/1.15-a/sr)*sr)
  data=np.r_[data[:split],np.zeros(round(sr*1.62)),data[split:]]
 if i==11:start=47.1
 if i==19:start=86.51
 if i==20:start=89.51
 if i==14:start=66.84
 if i==15:start=70.66
 if i==21:start=95.81
 n=round(start*sr);end=start+len(data)/sr
 assert not lines or lines[-1][1]<start,(lines[-1],start)
 voice[n:n+len(data)]=data;lines.append([start,end])
 words=script[i].split()
 asr=json.loads((p/f'{"asr" if tag=="v" else tag}{i}.json').read_text(encoding='utf8'))
 entries=[]
 for word,u,v in asr:
  count=len({'100':'một trăm','101':'một trăm lẻ một','20':'hai mươi','30':'ba mươi','80':'tám mươi','90':'chín mươi'}.get(word.strip('.,!?'),word).split())
  if count>1:est.append(i)
  for k in range(count):entries.append([u+(v-u)*k/count,u+(v-u)*(k+1)/count])
 if len(entries)!=len(words):
  est.append(i);entries=[[k*len(data)/sr*1.15/len(words),(k+1)*len(data)/sr*1.15/len(words)] for k in range(len(words))]
 def adjust(t):return min(end,max(start,start+t/1.15-a/sr+(1.62 if i==6 and t>=2.98 else 0)))
 aligned=[[word,adjust(u),adjust(v)] for word,(u,v) in zip(words,entries)]
 aligned[0][1]=start;aligned[-1][2]=end
 for j in range(1,len(aligned)):
  if aligned[j][2]-aligned[j][1]>.65:aligned[j][1]=aligned[j][2]-.38
 group=[]
 for j,w in enumerate(aligned):
  group.append(w)
  if len(group)>=4 or (len(group)==3 and j+2<len(aligned) and re.search("[.,?!?]$",aligned[j+2][0])) or re.search('[.,?!…]$',w[0]) or j==len(words)-1 or aligned[j+1][1]-w[2]>.34 or (len(group)==3 and len(words)-j==3):
   cues.append([group[0][1],group[-1][2],group]);group=[]
 print(i,round(start,2),round(end,2),flush=True)
(p/'cues.json').write_text(json.dumps(dict(cues=cues,lines=lines,estimated_or_split_lines=sorted(set(est)),timing='Whisper word timestamps with estimated number splits and unmatched phrases'),ensure_ascii=False),encoding='utf8')
(dest/'Nguoi-thu-101.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+ ' '.join(w[0] for w in words)+'\n' for i,(a,b,words) in enumerate(cues)),encoding='utf8')
(dest/'post.txt').write_text('NGƯỜI THỨ 101\n\nỞ làng tôi, tấm biển dân số chưa một lần thay đổi. Cho đến hôm thầy bảo tôi tự đếm…\n\n#ChuyenKe #LangBiAn #HoatHinh3D #Shorts',encoding='utf8')
music=preferred_bed(voice,sr,path='D:/Downloads/TEMPOREX - Numbers (Instrumental Perfect intro loop).mp3')
assert music is not None
t=np.arange(len(voice))/sr
music*=np.interp(t,[0,1,44,67,80,87.84,88.04,93,102,111,116,117,123],[.34,1.03,1.03,1.16,.86,.65,0,0,.34,.23,.16,0,0])[:,None]
mix=voice[:,None]+music
random=np.random.default_rng(101)
wind=sosfilt(butter(3,[140,950],fs=sr,btype='bandpass',output='sos'),random.normal(size=len(t)))
mix+=(.022*wind*np.interp(t,[0,7.92,8,26,26.4,45,72,88,88.04,123],[1,1,.12,.12,.64,.7,1,1,0,0]))[:,None]
for at in [1.2,1.48,3.8,6.5,26.55,32.6,47.03,47.24,54.05,58.82,65,77.4,82.07,87.65]:
 r=np.arange(11800)/sr
 chirp=.012*np.sin(2*np.pi*(random.uniform(1900,2500)*r+1650*r*r+1.5*np.sin(r*33)))*np.sin(r*12.76)**3
 mix[round(at*sr):round(at*sr)+len(r)]+=chirp[:,None]
for j,(at,kind,gain) in enumerate([(9.33,'paper_flip',.26),(28.93,'stamp',.17),(33,'click',.08),(36.59,'paper_flip',.19),(39.51,'click',.06),(57.1,'click',.13),(69.94,'marker',.23),(71.1,'marker',.2),(76.2,'paper_flip',.17),(85.27,'marker',.18),(86.13,'marker',.14),(87.36,'marker',.13),(121.91,'shutter',.64)]):
 x=synth_sfx(kind,seed=j+156)*gain;n=round(sr*at);mix[n:n+len(x)]+=x[:len(mix)-n]
mix*=.93/np.max(abs(mix))
wavfile.write(p/'premix.wav',sr,(mix*32767).astype('int16'))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'premix.wav'),'-af','loudnorm=I=-14:TP=-1.5:LRA=10','-ar','48000',str(p/'final.wav')],check=True)
