from pathlib import Path
import json
d=Path('riverpower')
def read(f):return (d/f).read_text('utf-8-sig')
s=read('index.html').replace('shot([.64,2.38,6.82],[.042,2.02,0],34,3.62)','shot([.64,2.67,6.82],[.042,2.26,0],34,3.98)')
s=s.replace('wheel.rotation.x=-(t-shots[10])*.91+(j===15?.69*(t-shots[15])*e(0,.82):0)','wheel.rotation.x=-(t-shots[10])*.91+(j===15?.68*(t-shots[15])*u*.5:0)')
s=s.replace('b(board,wood,0,.41,0,1.66,.22,.64,.043)','b(board,wood,0,.41,0,1.66,.22,.64,.043);for(let side of sides)b(board,wood,side*.58,.13,0,.12,.46,.37)')
s=s.replace('const v=j===12?.023','const v=j===12?.023')
s=s.replace('let n=j<14?1:j===14?1+Math.floor(3.99*e(.09,.88)):4','let n=j<14?1:j===14?1+Math.floor(3.99*e(.09,.88)):4')
(d/'index.html').write_text(s,'utf8')
fx="""
music*=.73
for q in [13.13,32.21,32.6,34.23,34.37]:chime(q,725 if q<14 else 926)
for q in [2.28,10.38,12.41,12.9,14.38,14.57,14.79,23.32,23.53,23.76,27.19,28.26,30.45]:hit(q,226,.033,True)
for j in range(13):hit(10.59+j*.12,164,.021)
for a,b,l,h,amp in [(0,1.02,150,815,.019),(5,10.51,135,1750,.032),(10.58,15.6,99,1178,.024),(20,24,220,1320,.021),(28.9,30.35,121,1760,.034)]:
 dt=at(b)-at(a)-.02;x=clock(dt)
 add(a,noise(x,l,h)*env(x,dt,.36,.51)*(.81+.16*np.sin(x*3)),amp)
for a in [16,17]:
 x=clock(1.87);add(a+.25,noise(x,340,2530)*env(x,1.87,.13,.34),.052)
for a,b in [(12.15,15.86),(29.36,31.14)]:
 dt=at(b)-at(a)-.06;x=clock(dt)
 add(a,(np.sin(2*np.pi*95*x)+.28*np.sin(2*np.pi*190*x))*env(x,dt,.42,.54),.007)
"""
(d/'music.py').write_text(read('audio-base.txt')+'\n'+fx+read('audio-end.txt'),'utf8')
title='Điện trong làng quá yếu, bạn làm gì với con sông bên nhà?'
cap="""Cứ tối đến, cả làng bật đèn là bạn lại chẳng đọc nổi sách. Con sông bên nhà chảy suốt ngày đêm, liệu có thể dùng dòng nước để tạo thêm điện không? 💡

#BanDaPhatMinhRa #DapThuyDien #ThuyDien #CoKhi #HoatHinh3D #Shorts"""
(d/'post.txt').write_text(title+'\n\n'+cap,'utf8')
(d/'caption.txt').write_text(cap,'utf8')
plan="""BẠN ĐÃ PHÁT MINH RA | ĐẬP THỦY ĐIỆN
Bản 2 • Ngôi làng ven sông

Hoạt hình Three.js 720 × 1280, 30 FPS. Dùng explainer-video, giọng Tuấn Anh ở tốc độ gốc, Montserrat, nhạc nền 123.mp3 nhỏ dưới lời kể. Kể ở ngôi thứ hai. Để người xem thấy kết quả mỗi thử nghiệm rồi mới chuyển ý. Chỉ đọc lời trong ngoặc kép. Mô hình giản lược để giải thích nguyên lý.
"""
actions={0:'Ngôi làng ven sông lúc chập tối. Người đọc phải ghé sát vào sách khi đèn bàn yếu đi.',5:'Buổi sáng, một cành cây mắc giữa hai hòn đá chuyển động do nước đẩy. Đặt câu hỏi.',10:'Thử guồng gỗ kéo máy phát. Một đèn sáng, nối thêm bóng thì tất cả mờ đi.',16:'Hai lần thử với cùng một ca nước, cùng bánh xe, khác độ cao. Giữ khung hình ổn định để so sánh.',20:'Trở về đoạn sông bằng phẳng. Nghĩ cách tạo chênh lệch mực nước.',23:'Dựng đập. Hồ dâng lên phía sau. Cắt ngang để quan sát độ cao và vấn đề nước bị chặn lại.',27:'Lần theo cửa lấy nước, đường ống, tua-bin, đường thoát nước và trục máy phát.',31:'Theo đường điện về làng. Từng nhà sáng đèn. Quay lại đúng bàn học lúc đầu, giờ có thể đọc rõ từng chữ.'}
shots=json.loads(read('timing.json'))['shots']
for i,line in enumerate(read('narration.txt').splitlines()):
 if i in actions:plan+='\n'+actions[i]+'\n'
 plan+=f'[{shots[i]:.2f}–{shots[i+1]:.2f} giây] “{line}”\n'
plan+='\nTHUMBNAIL\nĐIỆN TỪ\nDÒNG SÔNG?\n\nTIÊU ĐỀ\n'+title+'\n\nCAPTION\n'+cap
Path('out/riverpower/prompt.txt').write_text(plan,'utf8')

