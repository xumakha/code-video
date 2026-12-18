from pathlib import Path
def src(f):return Path(f).read_text('utf-8-sig')
def put(f,s):Path('mirror/'+f).write_text(s,'utf8')
d=src('dad/schedule.py')
k=src('knock/schedule.py')
s=d[:d.index('lines=')].replace('out/dad','out/mirror')+"""lines=Path('mirror/narration.txt').read_text('utf-8-sig').splitlines()
roles=['Kể']*len(lines)
events=[];subs=[];clips=[];t=.12
for i,line in enumerate(lines):
 words=line.split()
 speed=1.22
 src=p/f'{i}.mp3'
 pitch=1.018
 x=np.frombuffer("""+d[d.index('subprocess.check_output'):d.index(' chunks=')]+k[k.index(' n=0'):k.index(' t+=d+')]+""" t+=d+{2:.34,6:.38,11:.4,17:.55,21:.4,24:.7,28:.55,31:.4,32:2.1}.get(i,.18)
shots=[0]+[round((e['start']-.09)*30)/30 for e in events[1:]]+[round(t*30)/30]
cuts=shots;hits=[]
"""+k[k.index('print(cuts'):]
put('schedule.py',s.replace('knock','mirror').replace('ba-tieng-go','cham-10-giay'))
s=src('knock/export.mjs').replace('knock','mirror').replace('ba-tieng-go','cham-10-giay').replace('41, frames','33, frames').replace('bạn chỉ được đào sâu đúng 1 mét!','mọi chiếc gương đều chậm 10 giây!')
s=s[:s.index('const audit')]+s[s.index('const check'):]
s=s.replace("console.log('Encoded'", """fs.copyFileSync(out+'prompt.txt',videoPath('prompt.txt'))
console.log('Encoded'""")
put('export.mjs',s)
put('preview.mjs',src('knock/preview.mjs').replace('knock','mirror').replace('216:384,tile=6x5','162:288,tile=6x6').replace('12x11','11x9'))
s=src('knock/index.html').replace('knock','mirror').replace('Ba tiếng gõ dưới lòng đất','Chậm mười giây')
s=s[:s.index('const xyz')]+"""const duo=[-1,1],lemon=amber,oak=wood,walnut=wood,night=ink;
"""+s[s.index('const people=[]'):s.index('let now;')]
put('base.txt',s.replace('2048,2048','1024,1024').replace('new T.HemisphereLight(0xfffaff,0xffefe0,1.86)','fill').replace('world.add(sun','const fill=new T.HemisphereLight(0xc2dcff,0x9489ae,1.4);world.add(sun'))

