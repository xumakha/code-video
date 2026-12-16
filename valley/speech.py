from voice import *
import numpy as np
from scipy.io import wavfile
async def part(i,k,s):
 f=p/f'v{i}_{k}.mp3'
 j=f.with_suffix('.json')
 if not j.exists():
  w,_=await asyncio.wait_for(synthesize_edge_tts(s,'vi-VN-NamMinhNeural','+0%',str(f)),32)
  j.write_text(json.dumps(w,ensure_ascii=False),encoding='utf8')
 w=json.loads(j.read_text(encoding='utf8'))
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 return x[:int((w[-1]['end']+.26)*48000)],w
async def run():
 for i in range(2,7):
  try:
   parts=re.split('(?<=[.!?]) ',lines[i])
   stack=[];words=[];offset=0
   for k,s in enumerate(parts):
    print(i,k,s,flush=True)
    x,w=await part(i,k,s)
    for a in w:
     a['start']+=offset;a['end']+=offset
    stack.append(x);words+=w;offset+=len(x)/48000
   wavfile.write(p/f'{i}.wav',48000,np.concatenate(stack))
   (p/f'{i}.json').write_text(json.dumps(words,ensure_ascii=False),encoding='utf8')
  except Exception as e: print(i,str(e),flush=True)
if __name__=='__main__':asyncio.run(run())
