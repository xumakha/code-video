"""Run from repository root after export."""
from pathlib import Path
import json,subprocess as sp,re,os
import numpy as np
from PIL import Image
d=Path(os.environ.get('CODE_VIDEO_DIR',Path.home()/'Downloads/video 3d'))/'co-may-mot-lan'
f=d/'co-may-mot-lan.mp4'
for x in d.iterdir():print(x.name,x.stat().st_size)
for name,target in [('caption.txt',d/'caption.txt'),('post.txt',f.with_suffix('.txt'))]:
 assert target.read_bytes()==(Path('once')/name).read_bytes()
subs=f.with_suffix('.srt').read_text(encoding='utf8').strip().split('\n\n')
script=re.findall('LỜI ĐỌC: “(.*?)”',Path('once/narration.txt').read_text(encoding='utf8'))
assert ' '.join(s.splitlines()[-1] for s in subs)==' '.join(script)
assert Image.open(f.with_suffix('.png')).size==(720,1280)
v,a=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))['streams']
print(len(subs),v['width'],v['height'],v['avg_frame_rate'],v['duration'],a['duration'],a['channels'])
assert (v['width'],v['height'],v['avg_frame_rate'],v['codec_name'],a['codec_name'])==(720,1280,'30/1','h264','aac')
data=json.loads(Path('once/timing.json').read_text(encoding='utf8'))
assert 1<=float(v['duration'])-data['events'][-1]['end']<=1.5
assert float(v['duration'])<=175 and abs(float(a['duration'])-float(v['duration']))<.05
r=sp.run(['ffmpeg','-v','info','-xerror','-i',str(f),'-vf','blackdetect=d=0.01','-f','null','-'],stderr=sp.PIPE,check=True)
assert b'black_start:' not in r.stderr
samples=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(f),'-ar','24000','-ac','1','-f','f32le','-']),dtype='<f4')
def rms(a,b):
 s=samples[round(a*24000):round(b*24000)]
 return round(float(20*np.log10(np.sqrt(np.mean(s*s)))),2)
levels=[rms(e['start'],e['end']) for e in data['events']]
print('speech RMS range',min(levels),max(levels),'melody',rms(data['events'][32]['end'],data['events'][33]['start']))
assert min(levels)>-35
frames=[round(30*(a+(b-a)*u)) for a,b,u in zip(data['shots'],data['shots'][1:],[.27,.61,.48,.11,.8,.53,.59,.45,.36,.45,.65,.46,.49,.57,.84,.49,.61,.87,.51,.57,.79,.4,.77,.85,.6,.78])]
seq='+'.join('eq(n,'+str(x)+')' for x in frames)
sp.run(['ffmpeg','-v','error','-y','-i',str(f),'-vf',"select='"+seq+"',scale=144:256,tile=7x4",'-frames:v','1','out/once/final.png'],check=True)
