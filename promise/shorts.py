"""Re-edit the original Three.js picture, speech and effects on frame boundaries."""
from pathlib import Path
import json,subprocess as sp,sys,math
import numpy as np
from scipy import signal

def stamp(v):
 ms=round(v*1000)
 return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'

def recut(voice,fx,plan):
 out=Path('shorts')
 out.mkdir(exist_ok=True)
 edits=[]; cues=[]; events=[]; speech=[]; effects=[]; filters=[]; track=[None]*51
 count=0
 for s in plan['shots']:
  i=s['id']
  if i in {8,26,27,34,36,43}:continue
  begin=round(30*s['start'])
  limit=round(30*s['end'])-begin
  # Preserve complete turns, except for four trims at pauses between clauses.
  head={0:.2,2:.27,4:.2,6:.2,19:.32,33:3.91,35:.9,44:1.34,48:7.02}.get(i,0)
  tail={1:.75,50:.49,18:1.18,20:.84,24:.53,29:1.44,40:2.05,42:.55,47:.56}.get(i,.67 if s['before']!=s['after'] else .21)
  stop={11:3.16,25:2.34,39:1.31,41:100,48:100}.get(i,s['sayEnd']-s['start']+tail)
  lo=begin+round(head*30);hi=begin+min(limit,round(stop*30))
  # Speed changes only inside the silent painting and pennant montages.
  fast={37:(195,3,2),38:(225,5,3)}.get(i)
  slices=[]
  if fast:
   length,den,num=fast
   assert (begin+length)/30<s['at'] and length%den==0
   slices.append((lo,begin+length,den,num))
   slices.append((begin+length,hi,1,1))
  else:slices=[(lo,hi,1,1)]
  start=count/30
  for a,b,den,num in slices:
   source=voice[800*a:800*b]
   sound=fx[800*a:800*b]
   cond=f'between(n,{a},{b-1})'
   if den>1:
    assert not np.any(source)
    source=np.zeros((b-a)*800*num//den)
    sound=signal.resample_poly(sound,num,den)
    cond+=f'*lt(mod((n-{a})*{num},{den}),{num})'
   filters.append(cond)
   length=len(source)//800
   assert len(source)==len(sound)==800*length
   def map_time(t):return count/30+(t-a/30)*num/den
   for x,y,words in plan['track'][i]['cues']:
    x=max(x,a/30);y=min(y,b/30)
    if y>x:
     assert y-x>.38,(i,x,y,words)
     cues.append([map_time(x),map_time(y),words,i])
   for ev in plan['events']:
    if a/30<=ev['time']<b/30:
     events.append(dict(ev,time=map_time(ev['time'])))
   for data,fade,dst in [(source.copy(),96,speech),(sound.copy(),260,effects)]:
    data[:fade]*=np.linspace(0,1,fade)
    data[-fade:]*=np.linspace(1,0,fade)
    dst.append(data)
   count+=length
  track[i]={'end':min(count/30,count/30+s['sayEnd']-hi/30)}
  edits.append(dict(id=i,start=start,end=count/30,source=[lo,hi],before=s['before'],after=s['after']))
 print('Shorts',count,count/30,'seconds',len(cues),'captions',flush=True)
 assert count<179*30
 assert [o['count'] for o in events]==[1,2,3,4,5,6,7,6,5,4,3,2,1,0]
 assert all(o['before']==o['after']==7 for o in edits if 17<=o['id']<=29)
 assert all(a[1]<=b[0]+1e-8 for a,b in zip(cues,cues[1:]))
 assert count/30-cues[-1][1]>=1.5
 short=dict(shots=edits,track=track,frames=count,events=events,cues=cues)
 (out/'edit.json').write_text(json.dumps(short,ensure_ascii=False,indent=1))
 (out/'select.txt').write_text("select='"+"+".join(filters)+"',settb=expr=1/30,setpts=N")
 (out/'film.srt').write_text(''.join(f'{k}\n{stamp(x)} --> {stamp(y)}\n{words.replace("|",chr(10))}\n\n' for k,(x,y,words,_) in enumerate(cues,1)))
 return np.concatenate(speech),np.concatenate(effects),short
