from pathlib import Path
import json
from PIL import Image,ImageDraw
p=Path('out/dongho')
times=json.loads((p/'samples.json').read_text())+['thumb']
for n in range(3):
 sheet=Image.new('RGB',(6*144,4*256))
 for i,t in enumerate(times[24*n:24*n+24]):
  a=Image.open(p/f'qa{t}.jpg').resize((144,256))
  d=ImageDraw.Draw(a);d.rectangle((0,0,34,13),fill='black');d.text((0,0),str(t))
  sheet.paste(a,(i%6*144,i//6*256))
 sheet.save(p/f'sheet{n}.jpg',quality=93)
