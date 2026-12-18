from pathlib import Path
import json
p=Path("echoes")
def read(f):return (p/f).read_text("utf-8-sig")
(p/'music.py').write_text('\n'.join(read(f) for f in ['audio-base.txt','fx.txt','audio-end.txt']),'utf8')
title='Ở thị trấn này, mọi âm thanh đều lặp lại sau 24 giờ!'
cap="""Một cậu bé mất tích trong khu mỏ bỏ hoang. Nhưng thứ duy nhất có thể giúp mọi người tìm thấy cậu lại là những âm thanh của ngày hôm qua... 🔦

#BanBietTinGiChua #OThiTranNay #ChuyenBiAn #HoatHinh3D #Shorts"""
(p/'caption.txt').write_text(cap,'utf8')
(p/'post.txt').write_text(title+'\n\n'+cap,'utf8')
plan="""Ở THỊ TRẤN NÀY  |  TIẾNG KÊU CỨU CỦA NGÀY HÔM QUA
Kênh Bạn biết tin gì chưa?

Dựng hoạt hình 3D hình khối bằng explainer-video, Three.js, khung dọc 720 × 1280 ở 30 khung hình mỗi giây. Xuất MP4 H.264 với AAC stereo dưới 175 giây. Không logo, không chèn lời kêu gọi ở cuối.
Giọng Tuấn Anh, nhịp nhanh gọn. Phụ đề Montserrat trắng viền tối. Dùng nubmers.mp3 ở âm lượng thấp, ngắt nhạc khi chờ hồi đáp. Khóa chuyển động và tiếng động theo bản thu. Chỉ đọc các câu trong ngoặc kép.
Nam tám tuổi mặc áo vàng, quần xanh. Chị mặc áo đỏ, tóc búi. Đội trưởng đội mũ trắng. Đội tìm kiếm đeo đèn, đội mũ bảo hộ trong mỏ. Dùng gam ấm cho khu phố và hồi tưởng, chuyển lạnh trong hầm. Mỗi âm thanh tự lặp đúng một lần sau 24 giờ tại chỗ phát ra. Không có bóng ma. Vòng vàng cho tiếng vọng và nhịp chị gõ. Vòng xanh cho phản hồi trực tiếp từ Nam.

PHÂN CẢNH
"""
actions={0:'Mở thẳng bằng tiếng vọng trên phố. Minh họa vụ ngã xe và cùng địa điểm ngày hôm sau.',2:'Giải thích quy luật bằng các tình huống hài trên phố.',5:'Cắt sang xe đạp đỏ bỏ lại trước mỏ, mô hình lối đi và đội tìm kiếm.',9:'Mây đen kéo đến. Minh họa nguy cơ ngập. Chị nhìn đồng hồ, nhớ lại lời người bán hàng.',14:'Chuông xe, tiếng phanh và bước chân tái hiện tại cửa mỏ trống. Cả đội lắng nghe.',17:'Theo dấu vàng qua hai khúc rẽ. Chuyển góc nhìn từ trên cao để xác định hướng.',20:'Dấu chân dừng trước cát. Nước xóa dấu. Ba nhánh đường hầm. Cắt ra trời mưa.',26:'Vòng âm lan ra từ nhánh trái. Thêm tiếng sập đá và giọng Nam có độ vang. Cả đội gặp vách đá.',30:'Đội trưởng lo lắng. Nhắc lại đây là tiếng kêu hôm qua. Giảm nhạc rồi ngắt.',34:'Hồi tưởng hai phòng ngủ. Phối tiếng gõ thật, không đọc chữ tượng thanh. Chị gõ 3, Nam đáp 2. Chị gõ 5, Nam đáp 4. Đồng bộ bộ đếm với tiếng động.',42:'Dọn đá. Tìm thấy Nam trên mỏm đá. Đội trưởng đưa em ra khỏi hầm trước nước lũ.',45:'Bệnh viện rồi trở lại lối vào đã phong tỏa ngày hôm sau. Bác bảo vệ nghe tiếng reo mừng. Khép lại bằng chính quy luật mở đầu.'}
data=json.loads(read('timing.json'))
for i,line in enumerate(read('narration.txt').splitlines()):
 if i in actions:plan+='\n'+actions[i]+'\n'
 plan+=f"[{data['shots'][i]:.2f}–{data['shots'][i+1]:.2f} giây] “{line}”\n"
plan+='\nTHUMBNAIL RIÊNG\nChị Nam cầm đèn pin trước ngã ba tối. Sóng âm vàng phát ra từ bên trái. Chữ trắng và vàng viền tối.\nTIẾNG KÊU CỨU\nTỪ HÔM QUA?!\n\nTIÊU ĐỀ\n'+title+'\n\nCAPTION\n'+cap
Path('out/echoes/prompt.txt').write_text(plan,'utf8')

