from pathlib import Path
p=Path('lang101/index.html')
s=p.read_text(encoding='utf-8-sig')
def r(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
r('if(t<8){','''if(t<8){''')
r('const star=mesh(world,sheet,face(\'happy\',2,false,false,0),0,0,0,1,1,1);star.visible=false;',"""function reach(a,target,blend){
 let pos=a.parent.worldToLocal(target.clone()).sub(a.position);
 let len=pos.length(),rot=new T.Quaternion().setFromUnitVectors(new V(0,-1,0),pos.normalize());
 a.quaternion.slerp(rot,blend);a.scale.y=L(1,min(1.47,len/1.11),blend)
}
const pointer=b(pupils100[7][0].arms[0],0xe6a061,0,-1.37,.15,.145,.4,.149,.041);
const tab=group(world);b(tab,0x1d5379,0,0,0,1.49,1.68,.078,.032);b(tab,white,0,0,.06,1.39,1.6,.06,.019);
const tickPage=surface(480,560);const stamp=placard(tab,tickPage,0,0,.098,1.34,1.53);
""")
r('pad.visible=pen.visible=false;', 'pad.visible=pen.visible=tab.visible=false;pointer.visible=t>=98.91&&t<104;')
r('for(let a of [...arms,...legs])a.rotation.set(0,0,0);','for(let a of [...arms,...legs]){a.rotation.set(0,0,0);a.scale.set(1,1,1)}')
r('m.head.rotation.x=.21','m.head.rotation.x=.21')
r('if(t<28.52)shot','''if(t>31.32&&t<34.7)reach(m.arms[1],h.head.localToWorld(new V(.37,-.24,.66)),q(31.32,32.91)-q(33.07,33.63));
  if(t>38.5)reach(m.arms[1],h.arms[0].localToWorld(new V(-.16,-.8,.06)),q(38.5,39.56));
  if(t<28.52)shot''')
r('shot(.76,2.48,1.98','shot(.81,2.48,1.98')
r('shot(-.27,1.89,2.25,1.43,-.3,.42)','shot(-.55,1.91,2.17,1.6,-.52,.47)')
r('else if(t<94)shot(0,3.17,-8.93,go(88.1,94,31.5,27.9),0,.864,37);',"""else if(t<90.02)shot(0,3.17,-8.93,go(88.1,90,33,31.8),0,.798,37);
 else if(t<94)shot(go(90.02,94,-7.4,-5.69),2.97,-.3,go(90.02,94,10.5,5.76),.51,.14,45);""")
r('q(88.03,88.66)','q(88.12,88.86)')
r('const turn=', 'const turn=')
r('if(n===5){a.head.rotation.z=',"if(n===5){if(t<104&&!thumb)a.decal.material=face('plain',0,false,false,0);a.head.rotation.z=")
r('if(t>=72.23&&t<76.88)tripod.visible=false;',"""if(t>=72.23&&t<76.88)tripod.visible=false;
 if(t>=56&&t<57.59)reach(pupils100[7][0].arms[0],new V(.48,2.51,6.64),q(56,56.37)-q(57,57.59));
 if(t>=56&&t<57.59)reach(h.arms[0],new V(-.29,2.41,6.78),q(56,56.44)-q(57.05,57.59));
 if(t>=79.12&&t<85)reach(h.arms[1],h.body.localToWorld(new V(.088,.65,.69)),q(79.12,80.53));
 if(t>=105.65&&t<109.45)reach(pupils100[4][0].arms[1],pupils100[5][0].arms[0].localToWorld(new V(0,-1.049,.02)),q(105.65,106.21)-q(109,109.45));
 """)
r('if(t>=69.88&&t<72.23','if(t>=69.88&&t<72.23')
r('else if(t<66)shot(go(60.3,66,-7.91,7.66),3.17,-4.27,11.32,.05,.45);',"""else if(t<66){
 shot(go(60.3,66,-7.91,7.66),3.17,-4.27,11.32,.05,.45);
 let count=t<62.9?0:t<63.53?1:t<64.46?2:3;
 const pos=new V(-.57,-1.04,-2.61).applyQuaternion(eye.quaternion).add(eye.position);
 tab.visible=true;tab.position.copy(pos);tab.quaternion.copy(eye.quaternion);tab.rotateZ(.13);tab.scale.setScalar(.61*q(60.32,61.1)+.001);
 const c=tickPage;c.fillStyle='#fff9ee';c.fillRect(0,0,480,560);c.font='900 58px Montserrat';c.fillStyle='#273759';c.fillText('DÂN SỐ',105,80);
 for(let j=0;j<4;j++){c.fillStyle='#9ec5ed';c.fillRect(20,115+j*92,440,4);if(j<count){c.fillStyle='#1a3a6f';c.fillText('✓   '+(j+1)*10,112,186+j*92)}}
 stamp.material.map.needsUpdate=true
 }""")
r('if(t>=69.88&&t<72.23||t>=85&&t<88.1)', 'if(t>=69.88&&t<72.23||t>=85&&t<88.1)')
r('else if(t<76.88){shot','else if(t<76.88){h.arms[1].rotation.x=-1.24;shot')
r('let late=t>=85','let late=t>=85')
r('go(8.6,11.7,2.37,5.5)','go(8.6,11.7,2.37,5.5)')
r('if(t<11.7)shot','if(t<11.7)reach(d.arms[0],new V(-.43,1.96+.49*drop,.96),1-q(9.49,10.34));\n  if(t<11.7)shot')
r('if(t>=121.88','if(t>=121.88')
r('if(thumb){','if(thumb){')
r('H*.757','H*(t>=85&&t<88.1?.824:.753)')
r("if(t<49.4)","if(t<49.4)") if 'if(t<49.4)' in s else None
r('if(t<88)a.head.rotation.z','if(t<88)a.head.rotation.z')
r('n===7&&t>96.23', 'n===7&&t>96.23')
r('shot(0,3.03,-1.28,6.64','shot(0,3.03,-1.28,6.64')
r('sign(start,0,4.6','sign(start,0,4.99')
r('for(let j=0;j<22;j++)oval', 'for(let j=0;j<22;j++)oval')
r('const shade', 'const shade') if False else None
p.write_text(s,encoding='utf8')
