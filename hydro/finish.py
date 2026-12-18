from pathlib import Path
import json
d=Path('hydro')
def read(f):return (d/f).read_text('utf-8-sig')
s=read('index.html')
s=s.replace('case 8:case 9:shot','case 9:shot([2.61,14,-12.36],[-.32,2.81,-1.88],33,11.24);break;case 8:shot')
s=s.replace("tag(lights.filter(m=>m.color.getHex()===0xffda69).length+' / 10 NHÀ SÁNG ĐÈN')","tag(lights.filter(m=>m.color.getHex()===0xffda69).length+' / 10 NHÀ SÁNG ĐÈN')")
s=s.replace('k<10-9*e(.22,.82)','k<10-9*e(.22,.82)').replace('if(i===4||i===5)tag','if(i===4||i===5)tag')
s=s.replace('if(i===22||i===23)tag','if(i===22||i===23)tag')
s=s.replace('0x183550);lights.push','0x183550);lights.push')
s=s.replace('if(i===27&&u>.68)','if(i===27&&u>.68)')
s=s.replace('for(let j=0;j<3;j++){\n let x=-2.46','for(let j=0;j<3;j++){\n let x=-2.46')
s=s.replace('if(i===4||i===5)tag','if(i===9)tag("HỒ CHỨA");if(i===4||i===5)tag')
(d/'index.html').write_text(s,'utf8')
fx="""
music*=.88
for q in [2.51,20.16,20.32,28.26,28.41]:chime(q,775 if q<20 else 1046)
for q in [1.54,8.27,8.58,8.85,12.11,14.32,16.44,19.1,22.33,23.16,26.19]:hit(q,209,.05,True)
for j in range(11):hit(1.1+j*.112,143,.034,False)
for a,b,l,h,amp in [(0,2.46,65,1260,.025),(5,7.88,230,2650,.032),(9,10,168,771,.026),(12.14,16,127,2710,.046),(23.97,25,520,4800,.043),(26,29,116,1720,.058)]:
 dt=at(b)-at(a)-.025;x=clock(dt)
 add(a,noise(x,l,h)*env(x,dt,.28,.38)*(.75+.21*np.sin(x*4)),amp)
for a,b in [(14,19),(22,24)]:
 dt=at(b)-at(a)-.06;x=clock(dt)
 add(a,(np.sin(2*np.pi*92*x)+.38*np.sin(2*np.pi*184*x))*env(x,dt,.35,.4),.012)
"""
(d/'music.py').write_text(read('audio-base.txt')+'\n'+fx+read('audio-end.txt'),'utf8')
title='Tại sao muốn phát điện lại phải xây đập cao?'
title='Vì sao xây đập lại giúp phát được nhiều điện hơn?'
cap="""Cùng một lượng nước, vì sao cho chảy từ trên cao xuống lại phát được nhiều điện hơn? Và khi hồ đầy, nước dư sẽ đi đâu?

#BanDaPhatMinhRa #DapThuyDien #ThuyDien #CoKhi #HoatHinh3D #Shorts"""
(d/'post.txt').write_text(title+'\n\n'+cap,'utf8')
(d/'caption.txt').write_text(cap,'utf8')
plan="""BẠN ĐÃ PHÁT MINH RA | ĐẬP THỦY ĐIỆN

Hoạt hình 3D giải thích cơ chế, dọc 720 × 1280, 30 fps, MP4 H.264 và AAC. Dùng Three.js trong explainer-video. Mỗi giải pháp dẫn đến một vấn đề mới. Không lời chào, không nhân vật phụ, không tình tiết ngoài cơ chế. Thuyết minh Tuấn Anh nhịp nhanh, phụ đề Montserrat. Nhạc 123.mp3 nhỏ dưới giọng kể. Tiếng nước chảy, cơ cấu quay và tiếng điện bật. Chỉ đọc lời trong ngoặc kép.
Dùng một thung lũng có làng ở hạ lưu. Minh họa 10 căn nhà để so sánh tình huống giả định. Mặt cắt có nền xanh đậm, nước màu lam, tua-bin màu vàng, trục thép, máy phát phía trên, cuộn dây màu đồng. Đây là mô hình nguyên lý đã giản lược, không phải bản thiết kế thi công.
"""
actions={0:'Mục tiêu và thử nghiệm đầu tiên. Cho thấy guồng quay nhưng chỉ một phần làng có điện.',4:'So sánh cùng lượng nước rơi từ hai độ cao. Trở về con sông thiếu độ chênh.',8:'Dựng đập. Nhìn từ phía hồ khi tích nước, rồi cắt ngang để đo độ chênh cao.',12:'Theo dòng nước từ cửa lấy nước qua ống áp lực, tua-bin đến cửa thoát.',16:'Cận trục, nam châm và cuộn dây. Lần theo đường điện về làng.',21:'Đèn tắt bớt. Khép bớt cánh hướng nước để giảm lưu lượng.',24:'Mưa lớn. Phân biệt dòng phát điện với đường tràn. Kết bằng toàn cảnh công trình.'}
shots=json.loads(read('timing.json'))['shots']
for i,line in enumerate(read('narration.txt').splitlines()):
 if i in actions:plan+='\n'+actions[i]+'\n'
 plan+=f'[{shots[i]:.2f}–{shots[i+1]:.2f} giây] “{line}”\n'
plan+='\nTHUMBNAIL RIÊNG\nĐập trong thung lũng. Hiện rõ nhà máy và tràn xả lũ. Hai dòng chữ trắng, vàng viền tối.\nNƯỚC TẠO ĐIỆN\nTHẾ NÀO?\n\nTIÊU ĐỀ\n'+title+'\n\nCAPTION\n'+cap
Path('out/hydro/prompt.txt').write_text(plan,'utf8')

