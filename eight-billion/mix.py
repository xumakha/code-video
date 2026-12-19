import json,sys,os,pathlib,numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0,'core/audio')
from mix_master import build_master_mix
np.convolve=fftconvolve
dest=pathlib.Path(os.environ['CODE_VIDEO_DIR'])
w=json.load(open('out/eight-words.json'))
def ts(t):return '00:00:%02d,%03d'%divmod(round(t*1000),1000)
srt=[]
for a,b in zip([0,4,7,9,12,15,17,21,25,29,33,36,38,41,44,46,50,53,55,57,60,63,66,70,73,75,78],[4,7,9,12,15,17,21,25,29,33,36,38,41,44,46,50,53,55,57,60,63,66,70,73,75,78,81]):
 srt.append(f"{len(srt)+1}\n{ts(w[a]['start'])} --> {ts(w[b-1]['end'])}\n"+' '.join(k['text'] for k in w[a:b])+'\n')
(dest/'captions.srt').write_text('\n'.join(srt),encoding='utf8')
(dest/'post.txt').write_text('How much space would 8 billion people take up? At one square meter each, everyone could stand in a rectangle 100 km long and 80 km wide. That leaves no room for roads, homes or farms.\n\n#SizeComparison #Math #Earth',encoding='utf8')
events=[dict(t=t,sfx=f,gain=.21) for t,f in [(0,'sub_drop'),(3,'whoosh'),(4.1,'click'),(5.8,'riser'),(9.5,'chime'),(12.9,'whoosh'),(16.2,'riser'),(18.6,'sub_drop'),(22.6,'whoosh'),(25.3,'chime'),(26.8,'whoosh'),(29.2,'pop')]]
print(build_master_mix(31.6,'out/eight-mix.wav',bgm_gain=.2,voice_path='out/eight-real.wav',voice_offset=0,events=events))
