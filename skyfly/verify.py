"""Decode and check the delivered MP4 and compare the SRT with the source dialogue."""
from pathlib import Path
import json,os,re,subprocess as sp
import numpy as np
from PIL import Image

work=Path('out/skyfly')
folder=Path(os.environ.get('CODE_VIDEO_DIR',Path.home()/'Downloads/video 3d/thanh-mau-khong-lo-con-muoi'))
movie=folder/'Thanh-mau-khong-lo-con-muoi.mp4'
p=json.loads((work/'plan.json').read_text())
n=p['frames']
assert n==5310 and not p['draft'] and len(p['shots'])==16
script=re.findall('“(.*?)”',(work/'brief.txt').read_text())
assert len(script)==len(p['track'])==55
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
indices=[round(t*30) for t in [.87,3.51,6.33,10.69,12.61,14.66,17.11,19.82,22.9,29.53,32.45,39.3,41.75,52.48,61.38,72.71,79.48,87.56,93.16,101.73,105.94,114.32,118.48,119.75,134.22,143.32,151.59,162.51,167.49,176.92]]
sheet=Image.new('RGB',(1080,1600))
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
assert black==[]
for i,t in enumerate((1.2,99.61,176.92)):
 sp.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',movie,'-frames:v','1',work/f'check{i}.png'],check=True)
(work/'verified.json').write_text(json.dumps(dict(meta=meta,volume=vol,peak=peak,cues=len(cues),black=black),indent=2))
