from pathlib import Path
def read(f):return Path('mirror/'+f).read_text('utf-8-sig')
s=read('base.txt')+read('story.js')+read('action.js')
s=s.replace('i<4?2:0','i<4?2:0').replace('m.visible=k===','m.visible=(i<6||i===25||i===26)&&k===')
s=s.replace('foyer.visible=i>=14&&i<=24','foyer.visible=i>=14&&i<=24&&i!==22').replace('pos=[x+side','pos=[x+side')
s=s.replace('shot(i===28?-.11:0,1.37,0,i===28?3.93-.59*u:4.61-u*.55,.02,.75)','shot(i===28?.14:0,1.36,0,i===28?3.52-.38*u:4.91-u*.55,1.09,1.32)').replace('pose(M,.49,1.1','pose(M,.49,1.1')
s=s.replace('-.43-v*1.14','-.39-v*1.14').replace('1.2+.077','1.11+.067').replace('-.065-.21','-.075-.119').replace('-.52-v','-.43-v').replace('-2.8+1.51','-3.55+2.55').replace('e(.24,.76)','e(.31,.76)').replace('4.58-2.4','4.58-2.06')
s=s.replace('pose(D,.11,-1.53','pose(D,.04,-1.43+.08*v').replace('1.065,-.87','1.14,-.69').replace('i===23?4.3-u:2.91-.76*u','i===23?4.65-u:3.17-.58*u')
s=s.replace('K.arms[1].upper.rotation.x=-1.1','K.arms[1].upper.rotation.x=-.56').replace('K.arms[1].lower.rotation.x=-1.01','K.arms[1].lower.rotation.x=-1.44;phone.rotation.x=1.53')
s=s.replace('i===6?3.52-.59*u:2.72','i===6?4.93-1.36*u:3.38').replace('1.59*','1.59*').replace('back(-.72)','back(-.79)').replace('-.44);for(let','-.39);for(let')
s=s.replace('i===17?4.52-.8*u:5.8-u','i===17?5.99-1.56*u:6.94-u').replace('if(thumb){pose','if(i===17&&!thumb)back(-.85,.68);if(thumb){pose')
s=s.replace('b(exit,blue,0,3','b(exit,blue,0,3').replace('b(room,blue,0,2.1','b(room,blue,0,2.1')
s=s.replace('shot(.24,1.22,-2.12,4.18-.63*u)','shot(.24,1.22,-2.12,5.45-1.3*u)')
s=s.replace('D.head.clear();','for(let l of D.legs)l.sole.children.forEach(m=>m.material=material(0x101020));D.head.clear();')
s=s.replace('shot(0,1.62,-.35,3.73)','shot(0,1.72,-.35,4.81)').replace('pose(A,-.25,-.8','pose(A,-.25,-.64')
s=s.replace('1.065,-.43','1.12,-.43')
s=s.replace('if(thumb){text',"""if(!thumb&&[1,2,23,27].includes(i)){
 let progress=i<3?(t-shots[1])/(shots[3]-shots[1]):u
 let n=i===27?60:10
 let ratio=min(1,max(0,(progress-.05)/(i===27?.84:i===23?.9:.62)))
 let x=W*.5,y=H*.204,rad=H*.052
 g.save();g.fillStyle='#091829ec';g.beginPath();g.arc(x,y,rad,0,2*pi);g.fill()
 g.strokeStyle='#baf6ff';g.lineWidth=rad*.065;g.beginPath();g.arc(x,y,rad,-pi/2,ratio*2*pi-pi/2);g.stroke()
 g.fillStyle='white';g.font='900 '+rad*.75+'px Montserrat';g.textAlign='center';g.textBaseline='middle';g.fillText(Math.floor(ratio*n)+'s',x,y);g.restore()
 }
 if(thumb){text""")
s=s.replace('if(i===32&&u>.97)','if(i===32&&u>.973)')
Path('mirror/index.html').write_text(s,'utf8')

s=s.replace("AI ĐANG GÕ Ở DƯỚI ĐẤT?!","CHẬM HƠN 10 GIÂY?!").replace("i===28?3.52-.38*u:4.91-u*.55,1.09,1.32","i===28?4.22-.38*u:4.91-u*.55,1.31,1.62")
s=s.replace('pose(M,.49,1.1,pi);pose(B,.49,-1.1','pose(M,.49,1.26,pi);pose(B,.49,-1.26')
s=s.replace('if(i!==29){pose','if(i===28){K.root.position.x=-.71;K.root.position.z=.77}if(i!==29){pose')
s=s.replace('i===28?.14:0','i===28?-.04:0').replace('pose(D,.04,-1.43+.08*v','pose(D,.11,-1.42+.14*v')
s=s.replace('1.14,-.69','1.12,-.64').replace('i===2?e(.28,.44)-e(.8,1)','i===2?e(.35,.5)-e(.8,1)').replace('1.21,0,0,i===2','1.21,0,0,i===2')
s=s.replace('pose(A,-.45,-1.21,0,0,i===2?e(.35,.5)-e(.8,1):0)','pose(A,-.45,-1.21,0);if(i===2){const up=e(.35,.5)-e(.8,1);A.arms[0].upper.rotation.set(-2.32*up,0,-.09-.49*up);A.arms[0].lower.rotation.x=-.14-.53*up}')
s=s.replace('view(pos,target,lens);draw()',"""view(pos,target,lens);draw()
 if(frame.visible&&!thumb&&[4,6,8,11,16,17,19,20,21,23,24,32].includes(i)){
 g.save();g.fillStyle='#57cfff10';g.fillRect(0,0,W,H)
 g.transform(1,0,-.165,1,0,0)
 for(let x of [.18,.225,1.04]){g.fillStyle='#c0faff15';g.fillRect(W*x,0,W*(x===.18?.033:.009),H)}
 g.restore()
 }
 """)
s=s.replace('if(i===32&&u>.973)','if(i===32&&u>.973)').replace('1.11+.067','1.07+.047').replace('if(i===19){','if(i===19){')
Path('mirror/index.html').write_text(s,'utf8')
s=s.replace('1.21,pi+l*1.57,l*walk,r)','1.21,pi+l*1.57,l*walk,0);K.arms[0].upper.rotation.set(-2.32*r,0,-.09-.49*r);K.arms[0].lower.rotation.x=-.14-.53*r').replace('const up=e(.35,.5)-e(.8,1);A.arms[0]','const up=e(.35,.5)-e(.8,1);A.arms[1]').replace('-.09-.49*up);A.arms[0]','.09+.49*up);A.arms[1]')
s=s.replace('i===1?3.74','i===1?4.42').replace('3.25),.94,.28','3.25),.72,.28')
s=s.replace('pose(D,.11,-1.42+.14*v,.03)','pose(D,.11,-1.52+.23*v,.03)').replace('1.12,-.64','1.06,-.56').replace('1.37,-1.35','1.24,-1.49')
s=s.replace('b(room,blue,0,2.1,-5.5,16,5','b(room,blue,0,2.1,-5.5,16,9')
s=s.replace('const v=i===24?e(.05,.42):0','const v=i===24?e(.05,.42):0')
s=s.replace('shot(0,1.37,-.68,i===23','if(i===24){for(let a of D.arms){a.upper.scale.y=1+.27*v;a.lower.scale.y=1+.12*v}};shot(0,1.37,-.68,i===23').replace('upper.rotation.set(s*walk','upper.scale.y=lower.scale.y=1;upper.rotation.set(s*walk')
s=s.replace('shot(.08,1.34,-1.18,3.96,.69)','shot(.08,1.34,-1.18,3.96,.69)').replace('gate.rotation.y=i===22','gate.rotation.y=i===22')
Path('mirror/index.html').write_text(s,'utf8')
