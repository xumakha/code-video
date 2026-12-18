from pathlib import Path
import json
d=Path('mirror')
s=Path('knock/music.py').read_text('utf8').replace('knock','mirror')
s=s[:s.index('events=')]+"""
time=np.arange(len(v))/sr
music*=np.interp(time,[0,at(3.65),at(4),at(17),at(21),at(25),at(29),at(30)],[.89,.76,.23,.15,.01,.36,.35,0])[:,None]
for q in [1.1,1.3,1.5,1.7,1.9,2.08,2.19,2.29,2.38,2.46,15.1,15.45,15.82,16.18,16.54,16.9,23.08,23.22,23.38,23.52,23.66,23.8]:
 hit(q,1220,.026,True,.24)
chime(2.48,1070)
for q in [6.37,11.12,17.42,20.52,21.05,24.22,28.08,32.76]:
 t=clock(1.36)
 add(q,(np.sin(2*np.pi*(88*t-22*t*t))+.23*noise(t,56,215))*np.exp(-3*t)*env(t,1.36,.015,.1),.166)
for q in [6.42,6.58,6.74,11.81,14.1,14.32,14.54,14.76,17.05,17.28,17.51,17.74,20.29,20.76,22.19,22.34,22.49,22.64,22.79]:
 hit(q,93,.078,False,np.sin(q*11)*.49)
for q in [11.83,22.14,25.37]:hit(q,182,.109)
for j in range(6):hit(32.05+j*.099,322,.09,True,(-1)**j*.29)
for freq in [55,55.6,82.4,110.3,165.5]:
 fx+=((.006*np.sin(2*np.pi*freq*time+.32*np.sin(time*2)))*np.interp(time,[0,at(3.75),at(4.22),at(17),at(24.93),at(25),at(29.6),at(32.6),at(32.975)],[0,0,.75,1.32,1.21,0,0,1.66,0]))[:,None]
fx[round(at(32.974)*sr):]=0
"""+s[s.index('def rms'):]
(d/'music.py').write_text(s,'utf8')
cap="""Nếu chiếc gương nhà bạn phản chiếu hình ảnh chậm hơn 10 giây, liệu bạn có dám soi gương vào ban đêm không? 🪞

#BanBietTinGiChua #OThiTranNay #ChuyenKinhDi #BiAn #HoatHinh3D #Shorts"""
title="Ở thị trấn này, gương luôn chậm 10 giây… trừ thứ đứng sau bạn!"
(d/'caption.txt').write_text(cap,'utf8')
(d/'post.txt').write_text(title+'\n\n'+cap,'utf8')
prompt="""Ở THỊ TRẤN NÀY  •  CHẬM 10 GIÂY
Kênh Bạn biết tin gì chưa?

Dựng phim kinh dị siêu nhiên dọc 9:16 bằng explainer-video và Three.js. Xuất 720 × 1280, 30 fps, H.264, AAC stereo. Nhân vật hình khối bo góc, chất liệu lì, không máu me. Khánh mặc áo cam có mũ, quần xanh, tóc nâu. Mẹ búi tóc, áo hồng. Kẻ lạ cao hơn Khánh, thân đen, mắt đỏ hẹp. Duy trì tạo hình và không gian giữa các góc máy.

QUY LUẬT
Hình phản chiếu bị trễ đúng mười giây. Dùng đồng hồ tua thời gian để nén đoạn chờ. Gã mắt đỏ sống trong gương nên di chuyển độc lập. Tuyệt đối không cho hắn xuất hiện ngoài đời. Khánh chạy thoát. Chỉ hình phản chiếu bị bắt. Buổi sáng, gương tiền sảnh chỉ có mẹ. Trong phòng ngủ đã bỏ trống, bản sao của Khánh vẫn mắc kẹt.

DỰNG VÀ ÂM THANH
Chỉ đọc phần trong ngoặc kép. Dùng giọng Tuấn Anh, nhịp nhanh gọn, cắt im lặng thừa. Canh cảnh theo âm thanh. Phụ đề Montserrat trắng viền tối. Nhạc nubmers.mp3 nhỏ dưới giọng, giảm khi phát hiện kẻ lạ. Chèn nhịp đồng hồ, tiếng chân, tiếng tủ, âm trầm và tiếng bàn tay đập kính. Cắt đen đột ngột, không logo, không lời chào kết.

PHÂN CẢNH VÀ LỜI ĐỌC
"""
plan={0:'Gương phòng tắm vào ban ngày. Thấy lưng Khánh, mặt cậu trong gương và hai cánh tay lệch nhịp. Đồng hồ chạy nhanh. Minh họa quay gáy.',4:'Chuyển ánh sáng lạnh. Toàn cảnh ngôi nhà dưới trăng.',6:'Khánh đang đánh răng. Bóng đen đi ngang cửa trong gương. Cắt sang góc thật khi Khánh quay lại. Không có ai.',9:'Chuyển sang phòng ngủ. Thấy gã chui vào tủ qua gương. Đối chiếu tủ thật đóng kín.',13:'Cận điện thoại. Khánh bước xuống cầu thang. Bám theo nhịp chân.',15:'Mở khung gương tiền sảnh. Gã mắt đỏ bám sát phía sau Khánh. Cắt sang Khánh ngoảnh nhìn khoảng trống.',19:'Gương giữ hình Khánh. Gã tiến ngay khi Khánh lùi. Nhấn đôi mắt đỏ.',22:'Khánh thật thoát ra cửa. Trở lại mặt gương, đếm mười giây. Hai tay đen chụp vai hình phản chiếu.',25:'Trời sáng. Cảnh sát lục tủ. Khánh an toàn bên mẹ.',27:'Qua vai hai mẹ con. Chỉ mẹ hiện trong gương dù đã đợi đủ một phút. Cắt đến gương phòng tắm trống.',30:'Phòng ngủ vắng. Trở lại gương. Bản sao đập kính, bóng đen kéo cậu lùi vào trong. Cắt đen.'}
shots=json.loads((d/'timing.json').read_text('utf8'))['shots']
for i,line in enumerate((d/'narration.txt').read_text('utf-8-sig').splitlines()):
 if i in plan:prompt+='\n'+plan[i]+'\n'
 prompt+=f'[{shots[i]:.2f}–{shots[i+1]:.2f} giây] “{line}”\n'
prompt+='\nTHUMBNAIL RIÊNG\nKhánh và kẻ mắt đỏ sau vai trong gương cầu thang, xanh đêm tương phản với cam. Chữ Montserrat hai dòng trắng và vàng, viền đen.\nCHẬM HƠN\n10 GIÂY?!\n\nTIÊU ĐỀ\n'+title+'\n\nCAPTION\n'+cap
Path('out/mirror/prompt.txt').write_text(prompt,'utf8')

