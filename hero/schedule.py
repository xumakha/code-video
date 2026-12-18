from pathlib import Path
import re,subprocess,json
import numpy as np
from scipy.io import wavfile
p=Path('out/hero')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('hero/narration.txt').read_text(encoding='utf8'))
events=[];subs=[];clips=[];t=.08
roles=json.loads(Path('hero/roles.json').read_text(encoding='utf8'))
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 words=line.split()
 assert len(w)==len(words)
 speed=1
 pitch={'Kể':1.037,'Minh':1.037,'Mẹ':1.14,'Hạnh':1.10,'Vinh':.914}.get(roles[i],1)
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-af',f'aresample=48000,asetrate={round(48000*pitch)},aresample=48000,atempo={speed/pitch}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 nz=np.where(abs(x)>.003)[0]
 a=max(0,nz[0]-2300);b=min(len(x),nz[-1]+3250)
 x=x[a:b].copy()
 start=t-a/48000
 d=len(x)/48000
 print(i,round(t,2),round(d,2),[k['text'] for k in w if k.get('timing')=='estimated'])
 events.append(dict(start=t,end=t+d,who=roles[i],words=[max(t,start+k['start']/speed) for k in w]))
 clips.append((round(t*48000),x*min(.85/abs(x).max(),.11/np.sqrt(np.mean(x*x)))))
 n=0
 while n<len(words):
  j=len(words)
  if j-n>6:
   j=min(range(n+3,min(n+7,j-1)),key=lambda k:abs(k-n-min(5,(len(words)-n)/2))-(2.7 if words[k-1].endswith(',') else 0))
  subs.append([max(t,events[-1]["words"][0]) if n==0 else events[-1]['words'][n],events[-1]['words'][j] if j<len(words) else t+d,' '.join(words[n:j])])
  n=j
 t+=d+{0:.47,2:.44,3:.51,6:1.18,8:.75,9:.64,12:.4,13:.46,18:1.52,19:.56,21:.57,23:.54,25:.94,26:.51,27:.69,28:.76,29:.69,30:2.45,31:.61,34:.81,35:.58,36:.78,37:.61,38:3.06,39:.86,40:.53,41:1.85,42:.59,43:.51,44:3.47}.get(i,.32)
def frame(t):return round(t*30)/30
def at(i,r=0):
 e=events[i]
 return e['start']-.12 if r==0 else e['start']+r*(e['end']-e['start'])
def end(i):return events[i]['end']
def w(i,k):return events[i]['words'][k]
groups=[
 [0,at(0,.44),at(1),at(2)],
 [at(4),w(4,10),at(5),at(6),end(6)-.61],
 [at(7),at(8),at(9),at(9,.43),at(9,.79)],
 [at(10),at(11,.63),at(12),at(13,.24),at(13,.55)],
 [at(14),at(14,.64),at(15),at(16),at(17),end(18)-.29],
 [at(19),at(20),at(21),at(22),at(23)],
 [at(24),at(24,.5),at(26),at(26,.51)],
 [at(27),w(27,14),at(28),at(28,.54),at(29),at(30),end(30)-.25],
 [at(31),at(32),at(33)],
 [at(35),at(36),at(37)-.45,at(38),end(38)+1.69],
 [at(39),at(40)-.59,w(41,3),end(41)+.54],
 [at(42),at(42,.41),at(43),at(44),end(44)+.09,end(44)+1.04]]
hits=[]
shots=list(map(frame,sum(groups,[])+[t]))
cuts=list(map(frame,[a[0] for a in groups]+[t]))
for n,(a,b) in enumerate(zip(shots,shots[1:])):print(n,round(a,2),round(b-a,2))
print(cuts,np.diff(shots).round(2),t)
assert t<=175 and min(np.diff(shots))>.65 and all(b>a for a,b,_ in subs)
track=np.zeros(round(shots[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('hero/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs,events=events,hits=hits),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'nguoi-hung-bat-tu.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
