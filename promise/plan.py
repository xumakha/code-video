"""Build edit decisions from speech, in whole video frames."""
import os,sys,json,re,math
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy import signal
os.chdir('out/promise')
draft='draft' in sys.argv
lines=json.load(open('lines.json'))
# Set, action, line, lead, tail. Extra beats are performance time, never speech stretching.
beats=[
('lane','establish',0,.3,.45),('lane','lend',49,.06,.32),('lane','owe',1,.15,1.68),('lane','giveBack',50,.04,1.85),
('home','ask',2,.5,.38),('home','answer',3,.08,1.08),('school','board',4,.36,.33),('school','yes',5,.07,1.04),('school','football',6,.3,.34),('school','train',7,.05,1.03),('school','joy',8,0,.42),
('shop','remind',9,.31,.32),('shop','return',10,.05,.98),('stall','ropes',11,.27,.4),('stall','offer',12,0,1.06),('bench','paper',13,.42,.34),('bench','model',14,.02,1.04),('bench','comics',15,.12,.34),('bench','bring',16,.03,1.25),('bench','heavy',17,.06,.58),
('home','deadline',18,.36,3.35),('bench','sit',19,1.74,.68),('bench','sorry',20,.07,1.48),('bench','nothing',21,.06,.41),('bench','why',22,.13,.4),('bench','afraid',23,.06,.78),
('bench','friend',24,.03,1.85),('bench','advice',25,.06,.54),('bench','worry',26,.08,.45),('bench','idea',27,.07,3.67),
('gate','confess',28,.7,.7),('gate','wait',29,.06,1.63),('gate','cancelPlay',30,.02,1.13),('gate','cancelComic',31,.05,1.15),('gate','thanks',32,.1,.49),('gate','cancelModel',33,.15,1.04),('gate','focus',34,.05,.52),
('inside','book',35,4.8,1.32),('inside','repair',36,.02,.56),
('paint','finish',37,6.62,1.4),('stall','flags',38,7.56,1.31),('home','collect',39,1.65,.47),('home','carry',40,.12,5.87),('stall','deliver',41,2.4,1.34),('stall','light',42,.15,.96),('stall','fair',43,.06,2.61),
('school','again',44,1.42,.38),('school','decline',45,.08,.61),('school','smile',46,.02,.42),('school','bye',47,.05,.74),('lane','end',48,.14,1.83)]
add={3:1,5:2,7:3,10:4,12:5,14:6,16:7}
remove={30:3,31:7,33:6,35:4,37:2,38:5,41:1}
recipients=' GMTLHMT'
events=[];active=set();shots=[];audio=[];frame=0;track=[None]*len(lines);S=24000
def split_cues(line,x,start,d):
 words=line.split();n=len(words);weight=np.array([1+.032*len(w)+(.93 if w[-1] in '.?!' else .43 if w[-1] in ',…' else 0) for w in words])
 ends=np.cumsum(weight)/sum(weight)*d
 # Prefer pause boundaries near the expected phrase break.
 energy=np.sqrt(np.mean(np.pad(x,(0,(-len(x))%240)).reshape(-1,240)**2,axis=1))
 parts=[];a=0
 while a<n:
  best=None
  for b in range(a+1,min(a+10,n)+1):
   phrase=' '.join(words[a:b])
   if len(phrase)>43:break
   score=abs(len(phrase)-27)*.23+(3 if n-b in (1,2) else 0)
   if b==n:score-=5
   elif words[b-1][-1] in '.?!…':score-=4
   elif words[b-1].endswith(','):score-=2.6
   if b-a<3 and b!=n:score+=4
   if not best or score<best[0]:best=(score,b,phrase)
  _,b,phrase=best
  if len(phrase)>25:
   j=min(range(a+1,b),key=lambda i:abs(len(' '.join(words[a:i]))-len(' '.join(words[i:b])))-(6 if words[i-1][-1] in ',.?!' else 0))
   phrase=' '.join(words[a:j])+'|'+' '.join(words[j:b])
  at=parts[-1][1] if parts else start
  if b==n:end=start+d
  else:
   k=round(ends[b-1]*100);r=np.arange(max(1,k-34),min(len(energy),k+35))
   power=energy[r]+.0007*np.abs(r-k)
   end=max(at+.46,start+int(r[np.argmin(power)])/100)
  parts.append([at,end,phrase]);a=b
 return parts
for place,action,i,lead,tail in beats:
 role,line=lines[i];f=Path(f'alt{i}.wav' if i in [26,36] else f'{i}.wav')
 if f.exists():
  sr,x=wavfile.read(f);assert sr==S
  x=x.astype(float)/32768
  if i in [13,15,29,31]: x[:int(.4*S)]=0
  x=signal.sosfilt(signal.butter(2,79,fs=S,btype='highpass',output='sos'),x)
  # Keep natural pauses within the line. Trim only outer silence.
  idx=np.where(abs(x)>.014)[0]; x=x[max(0,idx[0]-1800):idx[-1]+2600]
  x*=.118/max(.01,np.sqrt(np.mean(x*x)))
  x[:140]*=np.linspace(0,1,140);x[-260:]*=np.linspace(1,0,260)
 else:
  assert draft,f
  x=np.zeros(int(S*(.4+.28*len(line.split()))))
 start=frame/30;at=start+lead;d=len(x)/S;end=at+d
 frame=math.ceil((end+tail)*30)
 # Lip motion is tied to a single identified voice.
 amp=np.array([np.sqrt(np.mean(x[max(0,k-250):k+790]**2)) for k in range(0,len(x),800)])
 amp=np.convolve(np.clip((amp-.01)*5.6,0,1),[.18,.64,.18],'same').round(3).tolist()
 cues=split_cues(line,x,at,d)
 assert ' '.join(c[-1].replace('|',' ') for c in cues)==line
 track[i]=dict(role=role,line=line,start=at,end=end,cues=cues,amp=amp)
 audio.append((round(at*S),x))
 before=len(active)
 if i in add or i in remove:
  p=add.get(i,remove.get(i));kind='pending' if i in add else 'released' if i in (30,31,33) else 'completed'
  assert (p in active)==(i in remove)
  (active.add if i in add else active.remove)(p)
  assert role==('N' if i in add else recipients[p])
  events.append(dict(id=p,time=end,kind=kind,to=recipients[p],count=len(active),line=i))
 shots.append(dict(place=place,action=action,id=i,actor=role,start=start,end=frame/30,at=at,sayEnd=end,before=before,after=len(active)))
assert [o['count'] for o in events]==[1,2,3,4,5,6,7,6,5,4,3,2,1,0]
assert all(a['sayEnd']<b['at'] for a,b in zip(shots,shots[1:]))
assert all(s['before']==s['after']==7 for s in shots if 17<=s['id']<=29)
assert all(s['after']==0 for s in shots if 41<=s['id']<=48)
plan=dict(frames=frame,shots=shots,track=track,events=events,draft=draft)
Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False))
print(frame,frame/30,'seconds')
for j in shots:print(j['id'],j['action'],round(j['start'],2),round(j['sayEnd']-j['at'],2),j['after'])
if draft:sys.exit()
def stamp(v):
 ms=round(v*1000);return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
allcues=[c for s in shots for c in track[s['id']]['cues']]
assert all(a<b for a,b,_ in allcues)
Path('film.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{c.replace("|",chr(10))}\n\n' for i,(a,b,c) in enumerate(allcues,1)))
voice=np.zeros(frame*800)
for k,x in audio:voice[k:k+len(x)]=x
np.save('voice.npy',voice)

