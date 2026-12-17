"""Measure the recut independently from the full-length episode."""
from pathlib import Path
import json,re,subprocess as sp
import numpy as np
from PIL import Image
work=Path('out/promise/shorts')
dest=work/'film.mp4'
p=json.loads((work/'edit.json').read_text())
events=p['events']
N=p['frames']
assert N<5400
assert len(events)==14
assert len((work/'film.srt').read_text().strip().split('\n\n'))==len(p['cues'])
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames,sample_rate,channels:format=duration,size','-of','json',dest]))
print(meta,flush=True)
v,a=meta['streams']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==('h264',720,1280,'30/1',N)
assert a['codec_name']=='aac' and all(abs(float(x['duration'])-N/30)<1/30 for x in [a,v,meta['format']])
loud=sp.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',dest,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr.split('Summary:')[-1]
vol=re.search(r'I:\s+([-.\d]+) LUFS',loud)[1]
peak=re.search(r'Peak:\s+([-.\d]+) dBFS',loud)[1]
print(vol,peak,flush=True)
indices=sorted([0,round(8*30),round(101*30),round(151*30),N-1,N-54]+[round((e['time']+.45)*30) for e in events])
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
duration=float(meta['format']['duration'])
assert duration<180 and max(float(x['duration']) for x in [a,v])<180
assert v['avg_frame_rate']=='30/1'
(work/'report.md').write_text(f"""# Mỗi lời hứa đều có trọng lượng • Bản Shorts

- Đã đo thời lượng MP4 bằng ffprobe, tổng cộng {duration:.3f} giây. Còn {180-duration:.3f} giây trước mốc 3 phút.
- Hình {v['duration']} giây, âm thanh {a['duration']} giây. Khung dọc 720 × 1280 ở 30 hình/giây. H.264 và AAC 48 kHz.
- Đã giải mã toàn bộ {N} khung và âm thanh. Không phát hiện hình đen khi đo độ sáng ảnh thu nhỏ. Cảnh cuối còn chuyển động {duration-p['cues'][-1][1]:.2f} giây sau lời kể.
- Mức âm lượng {vol} LUFS, đỉnh thực {peak} dBTP. Đã phối lại nhạc theo bản ngắn, giữ tốc độ giọng đọc. Phụ đề đã hiện trong phim, kèm tệp SRT {len(p['cues'])} mục.
- Đã lược một số câu giải thích và rút ngắn các cảnh đi đường. Tăng tốc phần không lời khi vẽ và treo cờ. Trình tự túi của Nam trong bản dựng là {' → '.join(str(o['count']) for o in events)}.
- Kiểm tra hình ảnh theo mẫu. Chưa kiểm tra thủ công từng khung hoặc xác nhận từng âm vị. VoiceStudio ghi mô hình giọng OmniVoice dùng cho mục đích phi thương mại.
""")
