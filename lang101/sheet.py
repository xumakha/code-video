from pathlib import Path
from PIL import Image,ImageDraw
p=Path('out/lang101')
imgs=sorted(p.glob('qa*.jpg'),key=lambda f:float(f.stem[2:]) if f.stem!='qathumb' else 125)
for n in range(2):
 grid=Image.new('RGB',(1100,1568))
 for i,f in enumerate(imgs[n*20:(n+1)*20]):
  m=Image.open(f).resize((220,392));ImageDraw.Draw(m).text((1,2),f.stem[2:],fill='white',stroke_width=2,stroke_fill='black');grid.paste(m,(i%5*220,i//5*392))
 grid.save(p/f'sheet{n}.jpg',quality=91)
