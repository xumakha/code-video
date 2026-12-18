from pathlib import Path
import json
d=Path("escalator")
for f in ['base.txt','export.mjs','preview.mjs','verify.py','schedule.py','audio-base.txt','audio-end.txt']:
 s=(Path('echoes')/f).read_text('utf-8-sig').replace('echoes','escalator').replace('tieng-keu-cuu','thang-cuon').replace('Tiếng kêu cứu của ngày hôm qua','Bạn đã phát minh ra thang cuốn').replace('Ở thị trấn này, mọi âm thanh đều lặp lại sau 24 giờ!','Những bậc thang biến đi đâu?').replace('49, frames','35, frames').replace('7x7','7x5').replace('14x11','15x7').replace('TIẾNG KÊU CỨU TỪ HÔM QUA?!','BẬC THANG ĐI ĐÂU?!').replace('110000','110000')
 if f=='schedule.py':
  s=s[:s.index(' speed=')]+""" speed=1.215
 src=p/f'{i}.mp3'
 pitch=1.018
"""+s[s.index(' x=np.frombuffer'):]
  s=s[:s.index(' t+=d+')]+""" t+=d+{2:.28,6:.36,7:.29,12:.25,19:.3,20:.42,24:.38,26:.3,31:.27,32:.48,33:.39,34:1.26}.get(i,.165)
"""+s[s.index('shots='):]
  s=s[:s.index('cuts=shots')]+"""cuts=shots;hits=[]
"""+s[s.index('print(cuts'):]
 if f=='audio-base.txt':s=s.replace('nubmers.mp3','background.mp3').replace('Score the ten scenes','Score the escalator')
 (d/f).write_text(s,'utf8')
if not (d/'timing.json').exists():(d/'timing.json').write_text(json.dumps(dict(shots=list(range(36)),cuts=list(range(36)),events=[],hits=[],subs=[])))

