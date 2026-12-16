from pathlib import Path
import re, json, subprocess, numpy as np
from scipy.io import wavfile
p=Path('out/valley-ta')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('valley-ta/narration.txt').read_text(encoding='utf-8-sig'))
orig=json.loads(Path('valley/timing.json').read_text(encoding='utf8'))
cuts=[0];shots=[];subs=[];clips=[]
for i,line in enumerate(lines):
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 assert len(w)==len(line.split())
 # Word onsets measured after the pauses on the rendered Vietnamese tracks.
 if i==3:w[7]['start']=1.669
 if i==4:w[9]['start']=2.288
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 duration=len(x)/48000
 a,b=orig['cuts'][i:i+2]
 length=round((duration+.76)*30)/30
 start=cuts[-1];lead=.28
 cuts.append(round((start+length)*30)/30)
 shots.extend(round((start+(s-a)/(b-a)*length)*30)/30 for s in orig['shots'] if a<=s<b)
 clips.append((round((start+lead)*48000),x))
 phrases=[q[2] for q in orig['subs'] if a<=q[0]<b]
 assert ' '.join(phrases)==line
 k=0
 for phrase in phrases:
  j=k+len(phrase.split())
  onset=max(0,w[k]['start']-.055)
  end=min(w[j-1]['end']+.16,w[j]['start']-.055 if j<len(w) else duration+.06)
  subs.append([start+lead+onset,start+lead+end,phrase]);k=j
 print(i,round(duration,2),len(w),set(q.get('timing') for q in w),round(max(abs(x)),3))
shots.append(cuts[-1])
assert 65<=cuts[-1]<=85
assert all('cầu cạn' not in s.lower() for a,b,s in subs[:-1])
assert all(b>a for a,b,s in subs)
for i,j in [(4,8),(11,26),(12,28)]:
 shots[i]=round(30*subs[j][0])/30
assert all(a<b for a,b in zip(shots,shots[1:]))
print(shots,'shortest caption',min(b-a for a,b,s in subs))
track=np.zeros(round(cuts[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x*min(.85/max(abs(x)),.119/np.sqrt(np.mean(x*x)))
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('valley-ta/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'duong-deo.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
