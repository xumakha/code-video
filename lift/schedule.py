from pathlib import Path
import re,json,subprocess
from scipy.io import wavfile
import numpy as np
p=Path('out/lift')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('lift/narration.txt').read_text(encoding='utf-8-sig'))
phrases=[
'Bạn xây một cây cầu|để sang bờ bên kia.|Xe chạy qua rất tiện.|Cho đến khi một con tàu lớn|xuất hiện.|Khoan đã, hình như nó|không chui lọt!',
'Những chiếc thuyền nhỏ|vẫn đi qua bình thường.|Nhưng con tàu này lại cao hơn|khoảng trống bên dưới.|Bạn cần thêm chiều cao,|chứ không phải thêm chiều rộng!',
'Thông minh như bạn,|sẽ nghĩ đến việc xây cầu cao hơn.|Nhưng với khu phố chật chội này,|bạn còn phải kéo dài|cả hai đoạn đường dốc.|Chẳng lẽ sửa cả khu phố|chỉ vì một con tàu?',
'Vậy tại sao phải nâng cả con đường?|Bạn chỉ cần làm cho đoạn|nằm trên mặt nước|có thể di chuyển lên xuống.|Thế là bạn dựng hai bộ khung cao|ở hai đầu.',
'Nhưng nhấc cả một đoạn đường|đâu có nhẹ.|Bạn dùng dây cáp,|những bánh ròng rọc|và các khối đối trọng|để hỗ trợ việc nâng hạ.|Khi đoạn đường đi lên,|các khối nặng đi xuống.',
'Khi tàu đến,|bạn dừng xe ở hai đầu,|rồi đưa đoạn đường lên cao.|Con tàu đi qua|khoảng trống bên dưới.|Sau đó, bạn hạ đoạn đường|về đúng chỗ|để xe tiếp tục di chuyển.',
'Vậy là xe vẫn có đường để chạy,|còn tàu vẫn có chỗ để đi qua.|Chúc mừng!|Bạn đã phát minh ra|cầu nâng thẳng đứng!']
marks=[[0,2,5],[0,2,4],[0,5],[0,3,5],[0,3,6],[0,2,3,5],[0,2]]
cuts=[0];shots=[];subs=[];clips=[]
def frame(t):return round(t*30)/30
for i,line in enumerate(lines):
 assert line==phrases[i].replace('|',' ')
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 assert len(w)==len(line.split())
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 if i==5:
  for j,gap in [(9,.55),(15,1.1),(23,1.55)]:
   split=round((w[j-1]['end']+w[j]['start'])*24000)
   x=np.concatenate((x[:split],np.zeros(round(48000*gap)),x[split:]))
   for a in w[j:]:
    a['start']+=gap;a['end']+=gap
 a=cuts[-1]
 base=a+(.34 if i else .16)
 d=len(x)/48000
 cuts.append(frame(base+d+(1.16 if i==5 else .56 if i==6 else .31)))
 clips.append((round(base*48000),x))
 k=0
 for n,phrase in enumerate(phrases[i].split('|')):
  j=k+len(phrase.split())
  start=base+max(0,w[k]['start'])
  end=base+min(w[j-1]['end']+.16,w[j]['start'] if j<len(w) else d+.06)
  if n in marks[i]:shots.append(frame(start-.06) if n else a)
  subs.append([start,end,phrase]);k=j
 print(i,round(d,2),len(w),[a['text'] for a in w if a.get('timing')=='estimated'])
shots.append(cuts[-1])
assert len(shots)==21 and 65<=cuts[-1]<=85
assert all(a<b for a,b,_ in subs) and all('cầu nâng' not in s.lower() for a,b,s in subs[:-1])
assert all(a<b for a,b in zip(shots,shots[1:]))
print('cuts',cuts,'shot lengths',np.diff(shots).round(2))
track=np.zeros(round(cuts[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x*min(.88/max(abs(x)),.113/np.sqrt(np.mean(x*x)))
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('lift/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'cau-nang-thang-dung.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
