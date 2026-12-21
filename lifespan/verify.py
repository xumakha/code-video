"""Decode and check the delivered MP4 and compare the SRT with the source dialogue."""
from pathlib import Path
import json,os,re,subprocess as sp
import numpy as np
from PIL import Image

work=Path('out/lifespan')
folder=Path(os.environ.get('CODE_VIDEO_DIR',Path.home()/'Downloads/video 3d/cua-hang-ban-tuoi-tho'))
movie=folder/'Cua-hang-ban-tuoi-tho.mp4'
p=json.loads((work/'plan.json').read_text())
n=p['frames']
assert n==4140 and not p['draft'] and len(p['shots'])==13
assert [e[2:] for e in p['events']]==[[40,35],[70,69],[69,67],[67,64],[64,60],[11,10]]
script=re.findall('“(.*?)”',(work/'brief.txt').read_text())
assert len(script)==len(p['track'])==40 and script[7]==script[-1]
cues=movie.with_suffix('.srt').read_text().strip().split('\n\n')
assert len(cues)==sum(len(a['cues']) for a in p['track'])
assert ' '.join(' '.join(c.splitlines()[2:]) for c in cues)==' '.join(script)
assert json.loads((work/'check.json').read_text())['passed']
assert json.loads((work/'contacts.json').read_text())['issues']==[]
with Image.open(movie.with_suffix('.png')) as thumb:
 assert thumb.size==(720,1280)
 thumb.verify()
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames,sample_rate,channels:format=duration,size','-of','json',movie]))
print(meta,flush=True)
v,a=meta['streams']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264',720,1280,'30/1',n)
assert a['codec_name']=='aac' and a['sample_rate']=='48000' and a['channels']==2
assert all(abs(float(x['duration'])-n/30)<1/30 for x in [a,v,meta['format']])
loud=sp.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',movie,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr.split('Summary:')[-1]
vol=re.search(r'I:\s+([-.\d]+) LUFS',loud)[1]
peak=re.search(r'Peak:\s+([-.\d]+) dBFS',loud)[1]
print('Integrated LUFS',vol,'dBTP',peak,flush=True)
assert float(peak)<0
indices=[round(t*30) for t in [.9,1.86,5.21,9.33,15.1,24.34,34.93,36.59,42.47,45.29,48.12,59.32,66.27,77.99,86.3,89.29,92.13,104.46,108.24,111.34,117.46,122.55,133.32,137.58]]
sheet=Image.new('RGB',(1080,1280))
size=180*320*3
black=[]
with sp.Popen(['ffmpeg','-v','error','-xerror','-i',movie,'-an','-vf','scale=180:320','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as proc:
 for k in range(n):
  b=proc.stdout.read(size)
  assert len(b)==size,k
  frame=np.frombuffer(b,dtype=np.uint8)
  if frame[::9].mean()<5:black.append(k)
  if k in indices:
   j=indices.index(k)
   sheet.paste(Image.frombytes('RGB',(180,320),b),((j%6)*180,(j//6)*320))
 assert proc.stdout.read()==b'' and proc.wait()==0
sheet.save(work/'finalcheck.jpg',quality=95)
print('Black frames',black,'Subtitle cues',len(cues))
assert black==list(range(n-4,n))
for i,t in enumerate((24.4,36.51,137.53)):
 sp.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',movie,'-frames:v','1',work/f'check{i}.png'],check=True)
(work/'verified.json').write_text(json.dumps(dict(meta=meta,volume=vol,peak=peak,cues=len(cues),black=black),indent=2))
