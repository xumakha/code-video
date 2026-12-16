from pathlib import Path
import subprocess, json,re,os
p=Path('out/valley-ta')
s=json.loads(Path('valley-ta/timing.json').read_text(encoding='utf8'))['subs']
script=' '.join(re.findall('LỜI ĐỌC: “(.*?)”',Path('valley-ta/narration.txt').read_text(encoding='utf-8-sig')))
assert ' '.join(q[2] for q in s)==script and len(s)==43
assert all(s[i][1]<=s[i+1][0]+1e-5 for i in range(len(s)-1))
assert all('cầu cạn' not in a[2].lower() for a in s[:-1])
pick='+'.join(f'eq(n,{round((a+b)*15)})' for a,b,_ in s)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(Path(os.getenv('CODE_VIDEO_DIR') or Path.home()/'Downloads/video 3d')/'duong-deo-tuan-anh.mp4'),'-vf',f"select='{pick}',crop=672:134:24:935,scale=336:67,tile=3x15",'-frames:v','1',str(p/'captions.png')],check=True)
