from pathlib import Path
import re,json,subprocess
from scipy.io import wavfile
import numpy as np
p=Path('out/crane')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('crane/narration.txt').read_text(encoding='utf-8-sig'))
phrases=[
'Bạn muốn xây một tòa nhà thật cao.|Nhưng mới đến tầng ba,|bạn đã hết sức|bê vật liệu lên rồi!|Chẳng lẽ cứ leo cầu thang mãi?',
'Thông minh như bạn,|sẽ dùng dây và một bánh xe nhỏ|để kéo vật liệu lên.|Bạn không cần leo nữa.|Nhưng kéo cao như thế này|vẫn khá tốn sức.',
'Bạn dựng một bộ khung thật cao|bên cạnh công trình,|rồi đưa cơ cấu kéo lên trên đó.|Nhưng hàng hóa chỉ được nâng thẳng lên.|Làm sao đưa chúng|sang phía tòa nhà?',
'Thông minh như bạn,|sẽ bổ sung một cánh tay|vươn dài phía trên công trình.|Bạn đặt thêm đối trọng ở phía sau|để hỗ trợ cân bằng mômen,|rồi cho điểm treo hàng|di chuyển dọc theo cánh tay.',
'Với bộ óc thiên tài của mình,|bạn dùng động cơ|để quay một tang cuốn dây.|Giờ đây, chỉ cần điều khiển máy,|vật liệu đã có thể được nâng lên|mà không cần bạn kéo bằng tay.',
'Bạn nâng vật liệu lên cao,|đưa chúng đến đúng vị trí|rồi hạ xuống tầng cần xây.|Từ đây, những tầng mới|có thể được xây dựng|thuận tiện hơn rất nhiều.',
'Vậy là chỉ vì quá lười|bê vật liệu lên từng tầng,|bạn đã tạo ra|một cánh tay khổng lồ|giúp con người xây dựng|những công trình cao hơn.|Chúc mừng!|Bạn đã phát minh ra cần cẩu tháp!']
marks=[[0,1,4],[0,2,4],[0,1,3],[0,3,5],[0,3,4],[0,2,3],[0,2]]
cuts=[0];shots=[];subs=[];clips=[]
def frame(t):return round(t*30)/30
for i,line in enumerate(lines):
 assert line==phrases[i].replace('|',' ')
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 assert len(w)==len(line.split())
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/f'{i}.mp3'),'-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
 a=cuts[-1]
 base=a+(.34 if i else .16)
 d=len(x)/48000
 cuts.append(frame(base+d+(.56 if i>=5 else .31)))
 clips.append((round(base*48000),x))
 k=0
 for n,phrase in enumerate(phrases[i].split('|')):
  j=k+len(phrase.split())
  start=base+max(0,w[k]['start']-.055)
  end=base+min(w[j-1]['end']+.16,w[j]['start']-.055 if j<len(w) else d+.06)
  if n in marks[i]:shots.append(frame(start-.06) if n else a)
  subs.append([start,end,phrase]);k=j
 print(i,round(d,2),len(w),[a['text'] for a in w if a.get('timing')=='estimated'])
shots.append(cuts[-1])
assert len(shots)==21 and 65<=cuts[-1]<=85
assert all(a<b for a,b,_ in subs) and all('cần cẩu' not in s.lower() for a,b,s in subs[:-1])
assert all(a<b for a,b in zip(shots,shots[1:]))
print('cuts',cuts,'shot lengths',np.diff(shots).round(2))
track=np.zeros(round(cuts[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x*min(.88/max(abs(x)),.113/np.sqrt(np.mean(x*x)))
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('crane/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'can-cau-thap.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
