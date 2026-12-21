"""Frame-accurate episode map. Build from isolated voice takes before final photography."""
from pathlib import Path
import os,json,sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
os.chdir('out/skyhp')
lines=json.load(open('lines.json'))
S=24000
draft='draft' in sys.argv
# Official scene boundaries and desired speech attacks in seconds
bound=[0,8,18,28,38,48,59,69,80,91,103,116,130]
beats=[[.08,5.237],[8.121,11.95,16.056],[18.103,21.268,24.917],
[28.17,30.962,33.084,36.172],[38.42,42.021],[48.227,51.021,53.643,55.072,57.148],
[59.227,62.151,65.911,67.403],[69.688,71.64,76.951],[80.567,84.054],
[92.130,94.115,96.792,98.127,100.104,102.039],
[103.487,108.876,112.151,113.828],[119.92,122.219]]
# Cumulative visible damage is 44. Only show the absolute count once the entire bar fits.
events=[(3.233,'H',-5),(10.434,'H',5),(41.433,'B',-1),(45.566,'B',-1),(53.534,'B',-1),(57.033,'B',-1)]
events.extend((x,'B',-10) for x in [74.1,74.667,75.234,75.8])
assert 999886+sum(x[2] for x in events if x[1]=='B')==999842
shots=[dict(id=i,start=a,end=b) for i,(a,b) in enumerate(zip(bound,bound[1:]),1)]
track=[];voice=np.zeros(130*S)
# Word counts per printed line. Keep Vietnamese phrases together across cuts.
groups=[
[4,4,5,3,4],[4,2,4],[5,5,3],[4,4,2,4],[5],
[5,3,4],[3,4,4,3],[4,5,2],[3,5],[1,5],[5,2,4],[6],
[3,4,4],[5,4,4,5],[2,3,4],[5,4],[3],[5],[4],
[5],[3,5,5],[4],[5],[2,3],[4,4,3,5],[4,4],
[3,4,4],[3,4,4,3,4,4],
[4],[2,4,4],[4],[2,5],[4,4],[3],
[5,4,2,2,4],[3,4,2],[4],[3,3],[2],[4,3]]
assert len(groups)==len(lines) and all(sum(g)==len(l.split()) for g,(_,l) in zip(groups,lines))
def split_cues(line,x,start,d):
 words=line.split();n=len(words);weight=np.array([1+.032*len(w)+(.93 if w[-1] in '.?!' else .43 if w[-1] in ',…' else 0) for w in words])
 ends=np.cumsum(weight)/sum(weight)*d
 # Prefer pause boundaries near the expected phrase break.
 energy=np.sqrt(np.mean(np.pad(x,(0,(-len(x))%240)).reshape(-1,240)**2,axis=1))
 parts=[];a=0
 while a<n:
  b=a+groups[i][len(parts)]
  phrase=' '.join(words[a:b])
  at=parts[-1][1] if parts else start
  if b==n:end=start+d
  else:
   k=round(ends[b-1]*100);r=np.arange(max(1,k-17),min(len(energy),k+18))
   power=energy[r]+.0007*np.abs(r-k)
   end=max(at+.345,start+int(r[np.argmin(power)])/100)
  parts.append([at,end,phrase]);a=b
 return parts
def take(i):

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
 hi=bound[j+1]-(.055 if j==9 else .08)
 lo=bound[j]+.05
 gap=.106
 # Borrow a fraction of the silent action around the scene to preserve spoken words.
 if lengths.sum()+gap*(len(aim)-1)>hi-lo:
  lo=max((track[-1]['end']+.11 if track else .05),hi-lengths.sum()-gap*(len(aim)-1))
 at=aim.copy()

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
plan=dict(shadowAt=track[39]['end']+.70,shots=shots,track=track,events=events,frames=130*30,draft=draft)
Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False))
if draft:sys.exit()
assert len(track)==40 and track[-1]['end']<125
def stamp(v):
 ms=round(v*1000);return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
cues=[cue for o in track for cue in o['cues']]
assert all(0<a<b<=130 for a,b,c in cues)
assert all(a[1]<=b[0] for a,b in zip(cues,cues[1:]))
Path('film.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{c.replace("|",chr(10))}\n\n' for i,(a,b,c) in enumerate(cues,1)))
np.save('voice.npy',voice)
