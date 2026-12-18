from pathlib import Path
import json
d=Path('escalator')
def read(f):return (d/f).read_text('utf-8-sig')
s=read('index.html').replace('tab.visible=rail.visible','tab.visible=rail.visible&&!thumb')
s=s.replace('let [bx,by]=line(mod(s+1,D))','let [bx,by]=line(i===28?D*.43+.54*(t-shots[28]):mod(s,D))')
s=s.replace('comb.visible=full','comb.visible=full').replace('i===8?4.22+.65*u','i===8?4.22+.65*u')
s=s.replace('if(i===24){cart.position.y=rise+.021','if(i===24){cart.position.y=rise+.021')
s=s.replace('if(thumb){cart.visible=false;','if(thumb){tab.visible=false;cart.visible=false;')
(d/'index.html').write_text(s,'utf8')
fx="""
music*=.88
def sec(t):return np.interp(t,shots,np.arange(len(shots)))
for k in [0,3,18,24,33,34]:
 chime(k+.14,782);chime(k+.21,1046)
for k in [1,32]:
 for j,t in enumerate(np.arange(at(k)+.075,at(k+1)-.12,.175)):hit(sec(t),136+j%2*44,.044)
for q in [4.4,5.56,8.06,9.26,9.57,10.31,13.1,14.1,14.59,20.24,23.46,24.29,25.16,26.26,27.83,29.25,30.16,33.12]:
 hit(q,355,.055,True)
for a,b in [(4.4,7),(10.6,12.91),(15.2,19),(22,29.8),(30.2,32),(33,35)]:
 dt=at(b)-at(a)-.01
 x=clock(dt)
 add(a,(noise(x,136,540)*.16+np.sin(2*np.pi*93*x)+.41*np.sin(2*np.pi*187*x))*env(x,dt,.32,.33),.012)
 for j in np.arange(at(a)+.12,at(b)-.5,.387):hit(sec(j),177,.017,True)
x=clock(.73);add(6.46,np.sin(2*np.pi*(690*x-393*x*x))*env(x,.73,.018,.13),.051)
hit(7.14,125,.098);hit(32.57,120,.084)
"""
(d/'music.py').write_text(read('audio-base.txt')+'\n'+fx+read('audio-end.txt'),'utf8')
title='Bậc thang cuốn biến đi đâu khi lên đến đỉnh?'
cap="""Chiếc xe chở bánh đã lên tầng hai. Còn cái bậc màu vàng vừa chở nó thì biến đi đâu rồi? 👀

#BanDaPhatMinhRa #ThangCuon #CoKhi #HoatHinh3D #Shorts"""
(d/'post.txt').write_text(title+'\n\n'+cap,'utf8')
(d/'caption.txt').write_text(cap,'utf8')
plan="""BẠN ĐÃ PHÁT MINH RA  |  THANG CUỐN
Kênh Bạn biết tin gì chưa?

Dựng video giải thích nguyên lý bằng Three.js trong explainer-video. Khung 9:16, 720 × 1280, 30 fps. Mô hình minh họa nguyên lý, giản lược hệ truyền động. Không tái hiện quy trình lắp đặt thực tế. Tạo hình 3D khối bo nhẹ, ánh sáng ấm trong tiệm bánh và nền xanh đậm khi cắt lớp. Đầu bếp đội mũ trắng, đeo tạp dề nâu. Khách chỉ xuất hiện khi cần minh họa việc sử dụng thang. Không thêm linh vật.
Dùng giọng Tuấn Anh nhịp nhanh gọn, phụ đề Montserrat. Nhạc nền 123.mp3 nhỏ hơn giọng kể, thêm tiếng bước chân, tiếng truyền động và tiếng chuông ngắn. Chỉ đọc các câu trong ngoặc kép. Không intro, không CTA.
"""
actions={0:'Tầng hai của tiệm bánh. Đầu bếp lên xuống cầu thang liên tục, dừng lại nghĩ cách.',4:'Mô hình băng dốc. Thử bằng xe đồ chơi chở bánh. Xe trôi xuống khi băng đi lên.',8:'Chuyển sang mặt bậc ngang. Cắt lớp để thấy xích hai bên, trục và bánh xích.',13:'Tách một bậc. Phân biệt bánh xe theo xích với bánh dẫn hướng bằng màu cam và xanh. Mặt bậc giữ ngang.',17:'Xe bánh đi lên. Đầu trên được nhìn từ bên cạnh. Đặt câu hỏi về đường về của các bậc.',22:'Bậc chuyển sang đoạn bằng. Xe đi ra sàn, bậc lật dưới sàn. Theo dõi bậc màu vàng chạy hết vòng.',28:'Bổ sung tay vịn, tấm lược, nút dừng. Trở lại tiệm bánh.',31:'Khách lên lầu. Đầu bếp vẫn phải đi bộ xuống. Thêm thang chạy ngược và chốt tên phát minh.'}
shots=json.loads(read('timing.json'))['shots']
for i,line in enumerate(read('narration.txt').splitlines()):
 if i in actions:plan+='\n'+actions[i]+'\n'
 plan+=f'[{shots[i]:.2f}–{shots[i+1]:.2f} giây] “{line}”\n'
plan+='\nTHUMBNAIL RIÊNG\nĐầu bếp đứng trên bậc vàng của mô hình cắt lớp. Hai dòng chữ trắng, vàng viền đậm.\nBẬC THANG\nĐI ĐÂU?!\n\nTIÊU ĐỀ\n'+title+'\n\nCAPTION\n'+cap
Path('out/escalator/prompt.txt').write_text(plan,'utf8')

