import json,subprocess,re,os
from pathlib import Path
d=Path(os.getenv("CODE_VIDEO_DIR",Path.home()/"Downloads/video 3d/dap-thuy-dien-v2"))
p=d/"dap-thuy-dien-v2.mp4"
def probe(p):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
m=probe(p)
v,a=m['streams'][:2]
n=round(json.loads(Path('riverpower/timing.json').read_text('utf8'))['shots'][-1]*30)
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264',720,1280,'30/1',n)
assert a['codec_name']=='aac' and abs(float(a['duration'])-n/30)<.12
assert float(m['format']['duration'])<175
im=probe(p.with_suffix('.png'))['streams'][0]
assert (im['width'],im['height'])==(720,1280)
assert (d/'caption.txt').read_bytes()==Path('riverpower/caption.txt').read_bytes()
assert (d/'prompt.txt').read_bytes()==Path('out/riverpower/prompt.txt').read_bytes()
srt=p.with_suffix('.srt').read_text('utf8').strip().split('\n\n')
assert ' '.join(l.splitlines()[2] for l in srt)==' '.join(Path('riverpower/narration.txt').read_text('utf-8-sig').split())
subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(p),'-f','null','-'],check=True)
print(v['codec_name'],a['codec_name'],n,v['duration'],a['duration'],len(srt),p.stat().st_size)

