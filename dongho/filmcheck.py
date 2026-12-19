from PIL import Image,ImageDraw
from pathlib import Path
import hashlib,json,numpy as np
p=Path('out/dongho')
e=json.loads((p/'edit.json').read_text())
f=p/hashlib.sha256(Path('dongho/index.html').read_bytes()+(p/'cues.json').read_bytes()).hexdigest()[:10]
samples=[0,2.65,10.52,13.48,29.82,31.06,48.5,49.64,50.68,51.43,52.5,52.95,53.51,55.3,62.4,64.05,67.8,70.7,79.69,88.5,97.91,100.3,105.22,110,112.34,113.26,114.39,115.19,116.77,117.35,118.12,119.17,119.66,120.6,121.61,122.23,124.52,127.65,130.45,131.99]
sheet=Image.new('RGB',(8*142,5*252))
for i,t in enumerate(samples):
 file=f/('%04d.jpg'%min(3530,round(30*np.interp(t,*zip(*e['map'])))))
 if not file.exists():continue
 a=Image.open(file).resize((142,252))
 d=ImageDraw.Draw(a);d.rectangle((0,0,38,14),fill='black');d.text((0,0),str(t))
 sheet.paste(a,(142*(i%8),252*(i//8)))
sheet.save(p/'filmcheck.jpg',quality=93)
print(len(list(f.glob('*.jpg'))))
