from pathlib import Path
import json
d=Path('echoes')
for f in ['export.mjs','verify.py','preview.mjs','base.txt','schedule.py']:
 s=(Path('mirror')/f).read_text('utf-8-sig').replace('mirror','echoes').replace('cham-10-giay','tieng-keu-cuu').replace('Chậm mười giây','Tiếng kêu cứu của ngày hôm qua').replace('mọi chiếc gương đều chậm 10 giây','mọi âm thanh đều lặp lại sau 24 giờ').replace('33, frames','49, frames').replace('6x6','7x7').replace('11x9','14x11').replace('4x7','7x7').replace('AI ĐANG GÕ Ở DƯỚI ĐẤT?!','TIẾNG KÊU CỨU TỪ HÔM QUA?!')
 if f=='schedule.py':
  s=s.replace('speed=1.22','speed=1.22 if i not in (28,36,41,48) else 1.11').replace('pitch=1.018','pitch={28:1.22,16:1.14,41:1.14,48:.965}.get(i,1.018)')
  s=s[:s.index(' t+=d+')]+""" t+=d+{1:.39,14:.46,20:.46,26:.35,28:.55,33:.58,35:1.23,36:.39,37:1.04,38:1.57,39:1.45,41:.43,48:1.59}.get(i,.15)
"""+s[s.index('shots='):]
  s=s.replace('cuts=shots;hits=[]',"""cuts=shots;hits=[[events[i]['end']+.13+j*step for j in range(n)] for i,n,step in [(35,3,.31),(37,2,.36),(38,5,.245),(39,4,.275)]]
assert all(g[-1]+.2<shots[k+1] for g,k in zip(hits,[35,37,38,39]))""").replace('min(np.diff(shots))>.65','min(np.diff(shots))>.48')
 if f=='base.txt':s=s.replace('0xe69378','0xf39a80')
 (d/f).write_text(s,'utf8')
(d/'timing.json').write_text(json.dumps(dict(shots=list(range(50)),cuts=list(range(50)),events=[],hits=[[35.45,35.62,35.8],[37.54,37.85],[38.36,38.47,38.6,38.72,38.86],[39.42,39.55,39.69,39.83]],subs=[])))
s=Path('mirror/music.py').read_text('utf-8-sig').replace('mirror','echoes')
(d/'audio-base.txt').write_text(s[:s.index('time=np.arange')],'utf8')
(d/'audio-end.txt').write_text(s[s.index('def rms'):],'utf8')

