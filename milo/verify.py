from pathlib import Path
import numpy as np,os,re,json,wave,hashlib
from PIL import Image,ImageDraw
p=Path('out/milo');dest=Path(os.environ.get('CODE_VIDEO_DIR') or 'D:/Downloads/video 30/milo')
a=json.loads((p/'cues.json').read_text(encoding='utf8'))
s=json.loads((p/'script.json').read_text(encoding='utf8'))
cues=a['cues']
assert len(a['lines'])==len(s)==29
assert all(0<=x<y<112.8 and len(w)<=4 for x,y,w in cues)
assert all(x[1]<=y[0]+.00001 for x,y in zip(cues,cues[1:]))
assert ' '.join(' '.join(w[0] for w in words) for x,y,words in cues).split()==' '.join(s).split()
text=(dest/'Milo.srt').read_text(encoding='utf8')
assert ' '.join(c.splitlines()[2] for c in text.strip().split('\n\n')).split()==' '.join(s).split()
assert len(a['barks'])==3390
print('Cues',len(cues),'Estimated',a['estimated_or_split_lines'])
for name in ('clean','final'):
 with wave.open(str(p/(name+'.wav'))) as f:
  assert f.getframerate()==48000 and f.getnframes()==113*48000
  x=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2)
  assert np.max(abs(x[round(112.81*48000):]))<5
  print(name,'end bark peak',np.max(abs(x[round(111.8*48000):])))
f=p/hashlib.sha256(Path('milo/index.html').read_bytes()+(p/'cues.json').read_bytes()).hexdigest()[:10]
samples=[.07,1,3.72,5.24,6.23,7.53,11.95,14.42,17.09,19.47,21.55,24.27,25.96,27.62,29.05,31.13,33.74,35.84,36.24,37.65,39.78,41.73,45.85,48.7,50.31,52.3,54.19,55.92,57.7,59.98,62.25,63.39,66.69,67.25,69.91,72.77,73.58,74.88,77.34,79.29,81.27,82.55,83.51,85.86,88.95,90.1,91.61,94.23,95.43,97.44,99.07,100.22,101.47,103.79,105.79,106.6,107.77,109.19,111.47,112.55,112.914]
sheet=Image.new('RGB',(9*114,7*203))
for i,t in enumerate(samples):
 file=f/('%04d.jpg'%round(30*t))
 if file.exists():
  im=Image.open(file).resize((114,203))
  d=ImageDraw.Draw(im);d.rectangle((0,0,40,14),fill='black');d.text((0,0),str(t))
  sheet.paste(im,((i%9)*114,(i//9)*203))
sheet.save(p/'real.jpg',quality=94)
print(len(list(f.glob('*.jpg'))))

