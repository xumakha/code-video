from pathlib import Path
import json
p=Path('hydro')
for f in ['base.txt','verify.py','export.mjs','preview.mjs','schedule.py','audio-base.txt','audio-end.txt']:
 s=(Path('escalator')/f).read_text('utf-8-sig').replace('escalator','hydro').replace('thang-cuon','dap-thuy-dien').replace('thang cuốn','đập thủy điện').replace('Những bậc thang biến đi đâu?','Bạn đã phát minh ra đập thủy điện!').replace('BẬC THANG ĐI ĐÂU?!','ĐẬP THỦY ĐIỆN').replace('35, frames','29, frames').replace('7x5','6x5')
 if f=='base.txt':s=s[:s.index('// Blueprint')]
 if f=='schedule.py':s=s[:s.index(' t+=d+')]+""" t+=d+{2:.29,4:.28,6:.26,11:.26,13:.25,20:.31,24:.28,28:1.35}.get(i,.14)
"""+s[s.index('shots='):]
 (p/f).write_text(s,'utf8')
if not (p/'timing.json').exists():(p/'timing.json').write_text(json.dumps(dict(shots=list(range(30)),cuts=list(range(30)),events=[],hits=[],subs=[])))

