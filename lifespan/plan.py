"""Frame-accurate episode map. Build from isolated voice takes before final photography."""
from pathlib import Path
import os,json,sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/lifespan')
lines=json.load(open('lines.json'))
S=24000
draft='draft' in sys.argv
# Official scene boundaries and desired speech attacks in seconds
bound=[0,8,18,29,40,53,63,73,83,94,106,118,128,138]
beats=[
[.12,4.26],[8.28,10.64,13.65],[18.15,20.68,23.09,26.28],[29.18,32.12,36.52],
[40.08,43.98,46.81,49.48],[53.16,55.99,58.92],[63.05,65.21,67.64,70.41],
[74.02,77.81,79.34],[83.3,88.13,90.98],[94.44,97.98,103.0],[106.18,109.34,112.38,115.26],
[118.62,120.41,123.52],[133.18]]
# Debit at the audible tick. Scene nine is read-only, never charge for the refill.
events=[(4.63,'B',40,35),(35.98,'K',70,69),(41.97,'K',69,67),(44.87,'K',67,64),(47.68,'K',64,60),(110.77,'M',11,10)]
assert sum(a-b for _,r,a,b in events if r=='K')==10
shots=[dict(id=i,start=a,end=b) for i,(a,b) in enumerate(zip(bound,bound[1:]),1)]
track=[];voice=np.zeros(138*S)
# Word counts per printed line. Keep Vietnamese phrases together across cuts.
layout={1:[[6],[2,4]],2:[[3,4]],4:[[4,4],[4,4]],5:[[2,6]],15:[[4],[4,5]],20:[[4,5]],21:[[6],[6]],22:[[4,6]],25:[[5],[5,3]],26:[[5],[4],[4,3]],27:[[4,5]],28:[[4,3]],29:[[2,4],[4]],30:[[4,3],[5,4]],33:[[3,5]],35:[[2,4]]}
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
  if i in layout:
   nums=layout[i][len(parts)]
   b=a+sum(nums)
   phrase=' '.join(words[a:b]) if len(nums)==1 else ' '.join(words[a:a+nums[0]])+'|'+' '.join(words[a+nums[0]:b])
  at=parts[-1][1] if parts else start
  if b==n:end=start+d
  else:
   k=round(ends[b-1]*100);r=np.arange(max(1,k-34),min(len(energy),k+35))
   power=energy[r]+.0007*np.abs(r-k)
   end=max(at+.46,start+int(r[np.argmin(power)])/100)
  parts.append([at,end,phrase]);a=b
 return parts
def take(i):
 if i==39:i=7
 f=Path(f'alt{i}.wav')
 if not f.exists():f=Path(f'{i}.wav')
 if not f.exists():
  assert draft,f
  return np.zeros(int(S*(len(lines[i][1].split())*.235+.24)))
 sr,x=wavfile.read(f);assert sr==S
 x=signal.sosfilt(signal.butter(2,83,fs=S,btype='highpass',output='sos'),x/32768.)
 idx=np.where(abs(x)>.014)[0];x=x[max(0,idx[0]-984):idx[-1]+1730]
 x*=.113/max(.01,np.sqrt(np.mean(x*x)))
 x[:140]*=np.linspace(0,1,140);x[-240:]*=np.linspace(1,0,240)
 return x
for j,aim in enumerate(beats):
 base=len(track)
 audio=[take(i) for i in range(base,base+len(aim))]
 lengths=np.array([len(x)/S for x in audio])
 hi=bound[j+1]-(.5 if j==9 else .08)
 lo=bound[j]+.05
 gap=.128
 # Borrow a fraction of the silent action around the scene to preserve spoken words.
 if lengths.sum()+gap*(len(aim)-1)>hi-lo:
  lo=max((track[-1]['end']+.11 if track else .05),hi-lengths.sum()-gap*(len(aim)-1))
 at=aim.copy()
 if j==9:at[-1]=hi-lengths[-1]
 for k in reversed(range(len(at))):
  at[k]=min(at[k],(hi if k+1==len(at) else at[k+1]-gap)-lengths[k])
 for k,x in enumerate(audio):
  i=base+k
  start=max(lo,at[k],track[-1]['end']+gap if track else .06)
  end=start+len(x)/S
  role,text=lines[i]
  print(i,role,'%.3f - %.3f'%(start,end),text)
  amp=np.array([np.sqrt(np.mean(x[max(0,m-240):m+774]**2)) for m in range(0,len(x),800)])
  amp=np.convolve(np.clip((amp-.009)*5.4,0,1),[.18,.64,.18],'same').round(3).tolist()
  cues=split_cues(text,x,start,end-start)
  assert ' '.join(c[-1].replace('|',' ') for c in cues)==text
  track.append(dict(id=i,start=start,end=end,role=role,amp=amp,cues=cues))
  pos=round(start*S)
  voice[pos:pos+len(x)]+=x
  if i==39:
   # The exact same line from scene three, with a few quiet room reflections.
   for dt,gain in [(.104,.137),(.19,.095),(.351,.048)]:
    a=pos+round(dt*S);voice[a:a+len(x)]+=gain*x
plan=dict(shots=shots,track=track,events=events,frames=138*30,draft=draft)
Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False))
if draft:sys.exit()
assert abs(track[31]['end']-105.5)<.04
def stamp(v):
 ms=round(v*1000);return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
cues=[cue for o in track for cue in o['cues']]
assert all(0<a<b<=138 for a,b,c in cues)
assert all(a[1]<=b[0] for a,b in zip(cues,cues[1:]))
Path('film.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{c.replace("|",chr(10))}\n\n' for i,(a,b,c) in enumerate(cues,1)))
np.save('voice.npy',voice)
