from pathlib import Path
import shutil
root=Path('dongho')
src=Path('lang101/index.html').read_text(encoding='utf-8-sig')
def original(a,b):
 return src[src.index(a):src.index(b,src.index(a))]
for name in ('sofa','potted-plant'):
 shutil.copyfile(Path('D:/codex-blender/assets/generated/inventor-toy-v1')/(name+'.glb'),root/(name+'.glb'))
s=src[:src.index('const sets=[],stage=')].replace('Người thứ 101','Chiếc đồng hồ đếm ngược').replace('lang101','dongho').replace('duration:123','duration:132')
s=s.replace("const boy=type","const girl=type==='sis',dad=type==='dad',old=type==='old'||type==='gran';\n const boy=type").replace('female=mom||(!teacher&&!boy&&j%3===1),special=boy||mom||teacher',"female=mom||girl||type==='gran',special=true")
s=s.replace('mom?0x01968c','girl?0xff589d:dad?0x317ed3:mom?0xffedc2').replace('skin=boy?', 'skin=girl?0xffbd84:dad?0xeaaa72:boy?').replace('hair=boy?0x181320:mom?0x402036','hair=girl?0x492230:old?0xc4b6ac:dad?0x261d2a:boy?0x141225:mom?0x6b3423').replace('pants=boy?0x2451a8','pants=girl?0x6b4297:dad?0x654135:boy?0x172c66').replace('scale=boy?.86','scale=girl?.74:dad?1.12:boy?.925')
s=s.replace('1.24,.71,.035','1.24,.71,.078').replace('1.05,.68,.026','1.05,.68,.052').replace('.855,.7,.028','.855,.7,.066')
s=s.replace('special&&!teacher?white:black','girl?0xed172c:boy?white:0x392439').replace('teacher||mom?color:skin','color').replace('teacher?0x6095b1:mom?0x144755:0xe77d00','girl?0xc52d65:dad?0x254c88:mom?0x975a32:0xe77d00')
s=s.replace("if(female){oval(head,hm,0,.812,-.25,.408,.39,.398);oval(head,coral,0,.706,-.21,.45,.085,.44);","if(female){if(!girl)oval(head,hm,0,mom?-.27:.8,-.67,.424,.395,.39);")
s=s.replace("if(teacher){for(let s of [-1,1])mesh","if(old){for(let s of [-1,1])mesh")
s=s.replace(" return {root,body,head,arms,legs,pose,walk,decal,scale}",''' if(girl){
 for(let d of [-1,1]){
 oval(head,hm,d*.827,.15,-.18,.34,.57,.37).rotation.z=d*.38;
 oval(head,0xff5177,d*.71,.52,-.16,.16,.154,.22);
 for(let k=0;k<2;k++)oval(head,0xff6296,d*(.72+k*.144),.514,.077,.127,.084,.052).rotation.z=d*(k-.5);
 }
 b(body,white,0,.48,.371,1.325,.103,.025);
 oval(body,white,0,.875,.365,.186,.18,.032);
 for(let a of legs){b(a,white,0,-1.186,.06,.669,.084,.82,.031);for(let i=0;i<2;i++)b(a,white,0,-1.04+i*.079,.447,.369,.032,.035)}
 }
 if(dad){for(let s of [-1,1])b(body,0xa3d9ff,s*.176,1.06,.397,.36,.18,.051,.035).rotation.z=s*.52;
 for(let j=0;j<4;j++)oval(body,ivory,0,.265+j*.203,.388,.028,.028,.023);
 b(body,0x225d9a,-.39,.782,.372,.342,.289,.026,.02)}
 if(boy)b(body,0xf6a000,0,1.08,-.38,1.412,.56,.59,.186);
 const dial=watch(arms[1]),hands=arms.map((a,i)=>fingers(a,skin,i));
 return {root,body,head,arms,legs,pose,walk,decal,scale,dial,hands,skin,color}''')
s=s.replace("if(patch===1)","if(patch===3){for(let d of [-1,1]){ellipse(256+d*118,343,12,43,'#8ad9fcda');ellipse(256+d*118,383,16,18,'#8ad9fcda')}}\n if(patch===1)")
s+=original('function tree','function book(')+original('function shot(','function book(') if False else original('function tree','const start=') if 'const start=' in src[src.index('function tree'):src.index('function shot(')] else ''
if 'function tree' not in s:s+=src.split('function tree')[0][:0]+'function tree'+src.split('function tree')[1].split('\n}\n',3)[0]+'\n}\n'+original('function house','function plaza')+original('function plaza','batch(chain)}')+'batch(chain)}\n}\n'
s+=original('function shot(','function book(')+original('function reach(','const pointer=')+original('function subtitle(','const poster=').replace('t>=85&&t<88.1?.824:.753','.796')
s=s.replace('const start=group();','')
(root/'head.txt').write_text(s,encoding='utf8')

