import asyncio,sys,json,subprocess,pathlib,numpy as np
from scipy.io import wavfile
sys.path.insert(0,'core/audio')
from tts_align import synthesize_edge_tts
from mix_master import build_master_mix
from scipy.signal import fftconvolve
np.convolve=fftconvolve
pathlib.Path('out').mkdir(exist_ok=True)
lines=[
(.25,3.13,'How high could a million pennies reach?'),
(3.45,6.67,'One U.S. penny is just one point five two millimeters thick.'),
(7.02,9.95,'A thousand reach about shoulder height.'),
(10.3,13.65,'Ten thousand climb past fifteen meters.'),
(14,17.88,'A hundred thousand reach a hundred and fifty-two meters.'),
(18.04,21.65,'A million? Fifteen hundred and twenty meters.'),
(21.78,23.85,'Nearly twice the Burj Khalifa.')]
async def make(i):
 p=pathlib.Path(f'out/penny{i}.mp3')
 if not p.exists() or not p.stat().st_size:
  await synthesize_edge_tts(lines[i][2],'en-US-GuyNeural','+0%',str(p))
async def main():
 await make(6)
 for i in range(0,6,2): await asyncio.gather(make(i),make(i+1))
asyncio.run(main())
s=48000
track=np.zeros(24*s)
subs=[]
def timecode(t):
 m=round(t*1000)
 return f'00:00:{m//1000:02},{m%1000:03}'
for i,(a,b,line) in enumerate(lines):
 def decode(rate):
  return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'out/penny{i}.mp3','-af',f'atempo={rate}','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 def trim(x):
  ix=np.flatnonzero(abs(x)>.003)
  return x[max(0,ix[0]-1800):ix[-1]+2200]
 x=trim(decode(1))
 speed=max(.96,len(x)/s/(b-a-.025))
 print(i,len(x)/s,speed,flush=True)
 x=trim(decode(speed))
 n=round(a*s)
 track[n:n+len(x)]=x*.83/max(abs(x))
 subs.append(f'{i+1}\n{timecode(a)} --> {timecode(b)}\n{line}\n')
pathlib.Path('out/pennies.srt').write_text('\n'.join(subs))
wavfile.write('out/penny-voice.wav',s,(track*32767).astype('int16'))
fx=[dict(t=t,sfx=f,gain=g) for t,f,g in [(0,'sub_drop',.35),(3.08,'whoosh',.27),(6.8,'click',.33),(8.65,'stamp',.19),(10.04,'whoosh',.24),(12.4,'stamp',.19),(13.8,'riser',.16),(17.55,'sub_drop',.25),(18.6,'chime',.28)]]
print(build_master_mix(24,'out/penny-mix.wav',bgm_gain=.21,events=fx,voice_path='out/penny-voice.wav',voice_offset=0))
