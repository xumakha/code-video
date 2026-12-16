from pathlib import Path
import sys,re,asyncio,json,subprocess
sys.path.insert(0,'core/audio')
from tts_align import synthesize_edge_tts
p=Path('out/valley')
p.mkdir(parents=True,exist_ok=True)
text=Path('valley/narration.txt').read_text(encoding='utf-8-sig')
lines=re.findall('LỜI ĐỌC: “(.*?)”',text)
assert len(lines)==7
Path('valley/post.txt').write_text(text.split('VÀO AUDIO')[-1].split('Thumbnail:')[0].strip(),encoding='utf8')
async def make(i):
 f=p/f'{i}.mp3'
 j=p/f'{i}.json'
 if not j.exists():
  w,_=await synthesize_edge_tts(lines[i],'vi-VN-NamMinhNeural','+0%',str(f))
  j.write_text(json.dumps(w,ensure_ascii=False),encoding='utf8')
 w=json.loads(j.read_text(encoding='utf8'))
 print(i,len(w),w[0],w[-1],flush=True)
async def main():
 for i in range(7): await make(i)
if __name__=='__main__':asyncio.run(main())
