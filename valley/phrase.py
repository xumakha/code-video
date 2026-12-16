from voice import *
t=json.loads(Path('valley/timing.json').read_text(encoding='utf8'))
chunks=[
'Bạn chỉ muốn sang bên kia thung lũng,|nhưng con đường này cứ bắt bạn|xuống núi rồi lại leo núi.|Đi làm mỗi ngày|mà cứ như đi du lịch mạo hiểm!',
'Rồi bạn nhận ra|hai nơi mình muốn đến|gần như ngang bằng nhau.|Thông minh như bạn, sẽ nghĩ:|Tại sao không giữ nguyên độ cao|và đi thẳng sang bên kia?',
'Nhưng một đoạn đường quá dài|mà chỉ được đỡ ở hai đầu|sẽ gặp vấn đề về kết cấu.|Bạn cần chia khoảng vượt lớn|thành những đoạn ngắn hơn,|có thêm điểm nâng đỡ ở giữa.',
'Với bộ óc thiên tài của mình,|bạn bố trí một hàng trụ|dọc theo thung lũng.|Trụ ở chỗ thấp thì cao hơn,|trụ ở gần sườn đồi thì ngắn hơn.|Nhưng tất cả đều đỡ con đường|tại cùng một cao độ.',
'Bạn đặt các dầm|nối giữa những điểm đỡ,|rồi tạo một mặt đường liên tục|ở phía trên.|Thêm hai đoạn đường nối ở hai đầu|và lan can bảo vệ.|Giờ thì tuyến đường mới đã sẵn sàng.',
'Bạn lái xe thử.|Lần này không cần lao xuống|đáy thung lũng rồi lại bò lên dốc.|Con đường vẫn đi qua|cùng một vùng địa hình,|nhưng hành trình đã thuận tiện hơn rất nhiều.',
'Vậy là chỉ vì không muốn ngày nào|cũng phải xuống dốc rồi leo dốc,|bạn đã đưa cả một con đường lên cao,|vượt qua thung lũng.|Chúc mừng!|Bạn đã phát minh ra cầu cạn!']
subs=[]
for i,chunk in enumerate(chunks):
 assert chunk.replace('|',' ')==lines[i],i
 w=json.loads((p/f'{i}.json').read_text(encoding='utf8'))
 base=next(a for a,b,s in t['subs'] if a>=t['cuts'][i])-w[0]['start']
 a=0
 for s in chunk.split('|'):
  b=a+len(s.split())
  subs.append([base+w[a]['start'],base+min(w[b-1]['end']+.18,w[b]['start'] if b<len(w) else 100),s]);a=b
assert all('cầu cạn' not in s.lower() for a,b,s in subs[:-1])
t['subs']=subs
t['shots'][11:13]=[45.4,48.1]
t['shots'][4]=14.8
Path('valley/timing.json').write_text(json.dumps(t,ensure_ascii=False),encoding='utf8')
def stamp(t):
 n=round(1000*t)
 return f'00:{n//60000:02}:{n//1000%60:02},{n%1000:03}'
(p/'duong-deo.srt').write_text('\n'.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n{s}\n' for i,(a,b,s) in enumerate(subs)),encoding='utf8')
