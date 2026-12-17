from pathlib import Path
import re,json,subprocess
from scipy.io import wavfile
import numpy as np
p=Path('out/wind')
lines=re.findall('LỜI ĐỌC: “(.*?)”',Path('wind/narration.txt').read_text(encoding='utf-8-sig'))
phrases=[
'Bạn sống trên một ngọn đồi,|nơi gió thổi mạnh đến mức,|cứ phơi quần áo|là bạn phải đi nhặt.|Đã thế, tối đến nhà bạn|còn chẳng có điện.|Khoan đã…|gió thổi cả ngày như vậy,|chẳng lẽ chỉ để làm bạn bực mình?',
'Thông minh như bạn,|liền làm một vật|có những cánh nhỏ.|Gió đẩy vào cánh,|khiến chúng quay liên tục.|Nhìn cái trục đang xoay,|bạn chợt nghĩ:|nếu nó quay được mãi như thế,|liệu có thể dùng nó|để làm việc gì không?',
'Bạn nối cái trục đó|với một máy phát điện.|Khi trục quay,|nam châm chuyển động tương đối|với cuộn dây, tạo ra điện.|Nối thử với một bóng đèn|qua bộ điều khiển…|Ồ, sáng thật rồi!|Nhưng có vẻ, chút gió này|chỉ đủ cho một bóng đèn nhỏ.',
'Khổ nỗi, ngôi nhà và hàng cây|lại chắn mất một phần gió.|Bạn thử đặt vật đó|ở nơi cao, thoáng hơn.|Ở đây, gió thổi đều hơn hẳn.|Thế thì… làm nó lớn hơn,|đặt lên một cái trụ thật cao thì sao?',
'Bạn làm một cái móng chắc chắn,|dựng lên một trụ cao,|rồi đặt bộ máy ở trên đỉnh.|Thay vì những cánh giấy bé xíu,|bạn dùng ba cánh dài,|có hình dáng thích hợp|để đón gió và tạo lực quay.|Cả cụm phía trên còn có thể xoay|để hướng về phía gió thổi tới.',
'Gió làm những cánh lớn quay,|kéo máy phát bên trong hoạt động.|Điện được đưa xuống dưới,|qua hệ thống điều khiển,|rồi tới nơi sử dụng.|Khi gió yếu, bạn còn có thể dùng|phần điện đã lưu trong pin.|Lần này, không chỉ một bóng đèn,|cả căn nhà của bạn đã sáng lên!',
'Từ một cơn gió khiến bạn phát bực,|giờ đây bạn có thể biến nó|thành nguồn năng lượng hữu ích.|Và ở những nơi có điều kiện phù hợp,|người ta còn đặt nhiều chiếc|như thế cạnh nhau|để tạo ra nhiều điện hơn.|Chúc mừng!|Bạn đã phát minh ra|tua-bin điện gió!']
marks=[[0,4,6],[0,3,6],[0,2,5,8],[0,2,5],[0,2,5,7],[0,2,5,7],[0,3,6]]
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
 cuts.append(frame(base+d+(.65 if i==6 else .28)))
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
assert len(shots)==25 and 75<=cuts[-1]<=130
assert all(a<b for a,b,_ in subs) and all('tua-bin' not in s.lower() for a,b,s in subs[:-1])
assert all(a<b for a,b in zip(shots,shots[1:]))
print('cuts',cuts,'shot lengths',np.diff(shots).round(2))
track=np.zeros(round(cuts[-1]*48000))
for a,x in clips:track[a:a+len(x)]=x*min(.88/max(abs(x)),.113/np.sqrt(np.mean(x*x)))
wavfile.write(p/'narration.wav',48000,(track*32767).astype('int16'))
Path('wind/timing.json').write_text(json.dumps(dict(shots=shots,cuts=cuts,subs=subs),ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(t*1000);return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'tua-bin-dien-gio.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
