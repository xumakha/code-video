"""Check the actual delivery file and generate review material. Run from repo root."""
from pathlib import Path
import subprocess as sp
import sys,json,re
import numpy as np
from PIL import Image
work=Path('out/promise')
dest=Path(sp.check_output(['node','--input-type=module','-e',"import {videoPath} from './core/render/video-path.mjs'; console.log(videoPath('Moi-loi-hua.mp4'))"],text=True).strip())
def path(suffix):return dest.with_name(dest.stem+suffix)
doc=(work/'brief.txt').read_text()
path('-Dang-bai.txt').write_text(doc.split('13. PUBLICATION PACKAGE')[1].split('14. THUMBNAIL')[0].split('\n',1)[1].strip()+'\n')
p=json.loads((work/'plan.json').read_text())
g=json.loads((work/'geometry.json').read_text())
scrub=json.loads((work/'scrub.json').read_text())
assert scrub['total']>0 and not scrub['diff']
shots=p['shots']
events=p['events']
N=p['frames']
assert not g['errors'] and not p['draft'] and json.loads((work/'read.log').read_text())['passed']
assert g['counts']==[e['count'] for e in events]==[1,2,3,4,5,6,7,6,5,4,3,2,1,0]
assert all(s['before']==s['after']==7 for s in shots if 17<=s['id']<=29)
assert all(a['sayEnd']<b['at'] for a,b in zip(shots,shots[1:]))
cues=[c for s in shots for c in p['track'][s['id']]['cues']]
assert all(a<b and t.count('|')<2 for a,b,t in cues)
assert all(a[1]<=b[0] for a,b in zip(cues,cues[1:]))
assert path('.srt').read_bytes()==(work/'film.srt').read_bytes()
assert Image.open(path('.png')).size==(720,1280)
print(len(cues),'cues',round(N/30-shots[-1]['sayEnd'],3),'seconds after speech')
if '--prep' in sys.argv:sys.exit()
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames,sample_rate,channels:format=duration,size','-of','json',dest]))
print(meta,flush=True)
v,a=meta['streams']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264',720,1280,'30/1',N)
assert a['codec_name']=='aac' and all(abs(float(x['duration'])-N/30)<1/30 for x in [a,v,meta['format']])
loud=sp.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',dest,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr.split('Summary:')[-1]
vol=re.search(r'I:\s+([-.\d]+) LUFS',loud)[1]
peak=re.search(r'Peak:\s+([-.\d]+) dBFS',loud)[1]
print(vol,peak,flush=True)
indices=sorted([0,round(8*30),round(101*30),round(220*30),N-1,N-54]+[round((e['time']+.45)*30) for e in events])
sheet=Image.new('RGB',(900,1280))
wh=180*320*3
minmean=255
motion=0
with sp.Popen(['ffmpeg','-v','error','-xerror','-i',dest,'-an','-vf','scale=180:320','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as proc:
 for k in range(N):
  b=proc.stdout.read(wh)
  assert len(b)==wh,k
  frame=np.frombuffer(b,dtype=np.uint8)
  minmean=min(minmean,frame[::9].mean())
  assert minmean>5,k
  if k in indices:
   j=indices.index(k)
   sheet.paste(Image.frombytes('RGB',(180,320),b),((j%5)*180,(j//5)*320))
  if k==N-54:ref=frame.astype(float)
  if k>N-54:motion=max(motion,abs(frame-ref).mean())
 assert proc.stdout.read()==b'' and proc.wait()==0
sheet.save(work/'finalcheck.jpg',quality=95)
print('Minimum mean',minmean,'end motion',motion)
assert motion>0

who={'G':'Bà An','M':'Mai','T':'Tuấn','L':'Bác Lâm','H':'Cô Hạnh'}
what=['','Mang bánh','Làm bảng hiệu','Tập bóng','Trả sách','Treo ba dây cờ','Làm mô hình giấy','Mang truyện']
kind={'pending':'Hứa','released':'Được đồng ý cho thôi','completed':'Hoàn thành'}
def stamp(s):
 n=round(s*100)
 return f'{n//6000:02}:{n//100%60:02},{n%100:02}'
table='\n'.join(f"| {stamp(e['time'])} | {who[e['to']]} | {what[e['id']]} | {kind[e['kind']]} | {e['count']} |" for e in events)
report=f"""# Mỗi lời hứa đều có trọng lượng
## Bản phim đã xuất

- Thời lượng đo được {stamp(float(meta['format']['duration']))}, {N} khung hình, 720 × 1280, 30 hình/giây. MP4 dùng H.264 và AAC {a['sample_rate']} Hz.
- Phim dài hơn dự kiến 3–4 phút để giữ đủ lời thoại và khoảng ngừng. Cảnh cuối tiếp tục chuyển động {N/30-shots[-1]['sayEnd']:.2f} giây sau lời kể.
- Dựng bằng Three.js theo yêu cầu của loạt phim. Giọng dẫn tổng hợp từ mẫu Anh Duy bằng OmniVoice chạy trên máy. VoiceStudio ghi mô hình này dành cho mục đích phi thương mại.

## Kết quả kiểm tra

- Đã giải mã toàn bộ hình và tiếng. Không thấy khung đen khi đo độ sáng trung bình trên ảnh thu nhỏ. Chênh lệch độ dài hai luồng {abs(float(a['duration'])-float(v['duration']))*1000:.2f} ms.
- Âm lượng tích hợp {vol} LUFS, đỉnh thực {peak} dBTP. Có {len(shots)} đoạn thoại và lời kể, thời gian thoại không chồng nhau. {len(cues)} mục phụ đề, tối đa hai dòng. Phụ đề đã hiện trong phim. SRT dùng để chỉnh sửa riêng.
- Kiểm tra bố cục tự động đạt ở cả 9:16 và 16:9. Bản giao là 9:16. Đã xem hình dựng thử, các cận cảnh chuyển đá và trao đồ. Đã chỉnh vị trí tay và máy quay để lộ bộ đếm khi cô Hạnh xác nhận đủ cờ.
- Đã lấy mẫu {g['frames']} tư thế, thực hiện {g['raycasts']} phép dò mặt đất và {g['feet']} lượt kiểm tra chân Nam. Không ghi nhận lỗi vượt ngưỡng trong kiểm tra hình học. Sai lệch tầm với lớn nhất so với điểm đích khoảng {100*max(c['miss'] for c in g['contacts'].values()):.1f} cm.
- Đã sửa lỗi khuỷu tay giữ góc xoay từ tư thế trước khi tua ngược. Sau khi sửa, ảnh thử ở {scrub['total']} mốc chạy xuôi và ngược khớp từng byte. Đã kiểm tra thứ tự sự kiện cả khi tua ngược. Lời hứa minh họa đầu phim thuộc nhân vật khác. Nam vẫn mang 7 viên sau khi xin lỗi. Bà xác nhận đã nhận bánh rồi túi mới về 0. Câu từ chối sáng hôm sau giữ nguyên số 0.

## Mốc thay đổi túi của Nam

| Thời điểm | Người nhận | Việc | Sự kiện | Số đá |
|---|---|---|---|---:|
{table}

## Giới hạn kiểm tra

Các phép kiểm tra đã chạy không ghi nhận lỗi chặn xuất phim. Việc xem xét động tác và độ che khuất dựa trên các khung đại diện và đoạn dựng thử. Chưa kiểm tra thủ công từng khung để loại trừ mọi va chạm nhỏ, trượt chân, xuyên dây túi hoặc lệch tay. Một số thao tác có chuyển góc và lược thời gian. Khẩu hình dựa vào biên độ giọng nói và phụ đề dựa vào thời lượng, khoảng ngắt. Đã nghe các câu thoại tổng hợp nhưng chưa đối chiếu độc lập từng âm vị hoặc xác nhận giọng vùng miền bằng người nghe thứ hai.
"""
path('-Kiem-tra.md').write_text(report)
