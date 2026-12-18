function pose(a,x,z,yaw,walk=0,raise=0,look=0,y=0){
 const {root,head,arms,legs,trunk}=a
 root.visible=true;root.position.set(x,y,z);root.rotation.y=yaw;a.apron.visible=false
 trunk.position.y=.548+.009*sin(t*3)+.026*abs(walk);trunk.rotation.x=a===D?.14:.02
 head.rotation.set(.028*sin(t*2.32)+(a===D?.13:0),look,a===D?.15*sin(t*1.7):0)
 a.smiles.forEach((m,k)=>m.visible=k===(i<4?2:0));a.lipsOpen.visible=i>=6&&i!==25&&i!==26
 a.eyes.forEach((m,k)=>{m.scale.y=sin(4*t)>.994?.12:i>=6?1.34:1;a.brows[k].rotation.z=(k?1:-1)*(i>=6?-.26:.04)})
 arms.forEach(({upper,lower,s},k)=>{
 upper.rotation.set(s*walk*.57-(k?raise*2.32:0),0,s*(.09+(k?raise*.49:0)))
 lower.rotation.set(-.14-(k?raise*.53:0),0,0)
 legs[k].thigh.rotation.x=-s*walk*.58;legs[k].shin.rotation.x=.37*max(0,s*walk)
 })
 return a
}
let i,t,u
function sequence(time){
 t=time;i=thumb?17:min(32,shots.findLastIndex(v=>v<=time));u=thumb?.75:(t-shots[i])/(shots[i+1]-shots[i])
 const e=(a=0,b=1)=>S(a,b,u),walk=sin(t*10),day=i<=3||i>=25&&i<30
 people.forEach(a=>a.root.visible=false);brushes.forEach(a=>a.visible=false);phone.visible=false
 room.visible=i!==5;street.visible=i===5
 frame.visible=[0,1,2,3,4,6,8,10,11,15,16,17,19,20,21,23,24,27,28,29,30,32].includes(i)
 bath.visible=i<10||i===29;bed.visible=i>=10&&i<=13||i===25||i>=30;foyer.visible=i>=14&&i<=24||i===27||i===28
 exit.visible=[22,26].includes(i);sink.visible=bath.visible;gate.rotation.y=i===22?-1.64*e(.05,.45):0
 world.background.set(day?0xa6dff4:0x101935);fill.intensity=day?2.1:1.09;sun.intensity=day?2.35:1.26;sun.color.set(day?0xffefcf:0x96bfff)
 lamp.position.set(-1.14,2.16,frame.visible?-.65:1);lamp.intensity=day?2.3:3.7;lamp.color.set(i>=30?0xff3225:0xff9657)
 doors.forEach((a,k)=>a.rotation.y=(k?1:-1)*(i===11?1.45*(e(0,.28)-e(.68,.97)):i===25?1.37*e(.11,.58):0))
 let target=[0,1.31,0],pos=[0,1.37,4.58],lens=35
 function shot(x,y,z,d,side=0,h=.07,mm=35){pos=[x+side,y+h,z+d];target=[x,y,z];lens=mm}
 const back=(x=-.7,z=1.12)=>pose(K,x,z,pi+.21),ref=(x=-.38,z=-1.12)=>pose(A,x,z,0)
 switch(i){
 case 0:case 1:case 2:{
 const v=sin(t*3),r=S(shots[1],shots[1]+.45,t)-S(shots[1]+1,shots[1]+1.6,t),l=S(shots[2]-.5,shots[2]+.56,t)
 pose(K,-.45-l*2.2,1.21,pi+l*1.57,l*walk,r)
 pose(A,-.45,-1.21,0,0,i===2?e(.28,.44)-e(.8,1):0)
 shot(-.22,1.39,0,(i===0?4.75-u*.73:i===1?3.74:3.25),.94,.28);break}
 case 3:pose(K,-.49,1.18,pi+pi*(e(.04,.29)-e(.45,.6)));pose(A,-.49,-1.18,pi*e(.55,.74));shot(-.2,1.42,0,3.47,.88,.24);break
 case 4:ref(.02);lamp.intensity=1.1+2*abs(sin(8*t));shot(0,1.3,-1,2.08-.58*u);break
 case 5:shot(0,2.12,0,7.65-u,.95,.62);break
 case 6:case 8:{
 if(i===6)back(-.72)
 ref(-.44);for(let a of [K,A]){a.arms[0].upper.rotation.x=-1.15;a.arms[0].lower.rotation.x=-1.4+.18*sin(19*t);brushes[a===A?1:0].visible=true}
 pose(D,L(-1.4,1.59,e(.19,.97)),-3.21,1.23,walk)
 shot(.01,1.4,-1.22,i===6?3.52-.59*u:2.72,.29,.08);break}
 case 7:case 18:case 19:{
 const v=i===19?0:e(.02,.37)
 pose(K,0,.62,pi*(1-v),0,0,.41*sin(6*u))
 if(i===19){K.root.visible=false;ref(.05,-.81);shot(0,1.25,-.79,2.34-.61*u)}
 else shot(.04,1.27,.62,2.05-.36*u,-.41,.14);break}
 case 9:case 12:case 31:bed.visible=true;bath.visible=false
 shot(.14,1.18,-2.19,i===9?5.1-1.4*u:i===12?3.5-.45*u:5.9-u,-.5,.28);break
 case 10:back(-.79,.67);shot(0,1.34,-.1,4.82-.82*u,.59,.34);break
 case 11:pose(D,.25,-1.43-1.38*e(.18,.65),pi*e(.11,.4),walk).trunk.rotation.x=.25;shot(.24,1.22,-2.12,4.18-.63*u);break
 case 13:pose(K,-.18,.14,.56,0,0,-.33).head.rotation.x=.46;phone.visible=true;K.arms[1].upper.rotation.x=-1.1;K.arms[1].lower.rotation.x=-1.01;shot(0,1.1,0,2.74,-1.05,.5);break
 case 14:case 16:case 17:{
 const p=i===17?.61+.32*u:i===16?.02+.63*u:.25+.75*u
 const step=(a,j,x)=>pose(a,x,-4.64+2.7*j,0,walk,0,0,max(0,1.44-1.5*j))
 step(i===14?K:A,p,-.19)
 if(i===17)step(D,p-.14,.22)
 shot(0,1.69-.36*p,-2.68,i===17?4.52-.8*u:5.8-u,.26,.43)
 if(thumb){pose(A,-.25,-.8,.18);pose(D,.31,-1.46,-.13);shot(0,1.62,-.35,3.73);D.head.rotation.x=.18}
 break}
 case 15:back(-.43,.66);K.head.rotation.y=-.62*e(.23,.7);K.arms[1].upper.rotation.x=-1.41;shot(0,1.32,0,3.48,.84,.24);break
 case 20:case 21:{
 const a=i===21?1:e(.05,.46),d=i===21?1:e(.47,.9)
 back(-.54, .85+.3*a);ref(-.43,-1.26);pose(D,.26,-2.21+.5*a+.56*d,0,sin(2*pi*u))
 shot(.07,1.48,-.55,i===20?3.97-u:2.62-.66*u,.36,.12);break}
 case 22:pose(K,.19,-.32-3.41*e(.21,1),pi,walk,e(.03,.17)-e(.34,.52));shot(.08,1.34,-1.18,3.96,.69);break
 case 23:case 24:{
 const v=i===24?e(.05,.42):0
 ref(-.07,-.8);pose(D,.11,-1.53,.03)
 for(let k of [0,1])reach(D,k,new V((k?.24:-.36),1.065,-.87).lerp(new V((k?.58:-.47),1.37,-1.35),1-v))
 shot(0,1.37,-.68,i===23?4.3-u:2.91-.76*u);break}
 case 25:pose(cop,-.58,-.77,2.53,0,.58*e(.04,.5));shot(-.09,1.26,-1.5,4.83,.72);break
 case 26:pose(K,-.39,.02,.54,0,0,.36).head.rotation.x=-.24;pose(M,.38,-.09,-.47,0,0,-.39).head.rotation.x=.21;reach(M,0,new V(-.14,1,.04));shot(0,1.15,0,3.7-u*.5);break
 case 27:case 28:case 29:{
 pose(K,-.49,1.1,pi);if(i!==29){pose(M,.49,1.1,pi);pose(B,.49,-1.1,0)}
 shot(i===28?-.11:0,1.37,0,i===28?3.93-.59*u:4.61-u*.55,.02,.75);break}
 case 30:shot(0,1.3,0,5.8-1.31*u,-.67);break
 case 32:{
 let v=e(.79,.97);pose(A,0,-.43-v*1.14,0).head.rotation.z=.065*sin(t*9)
 for(let k of [0,1])reach(A,k,new V((k?1:-1)*.32,1.2+.077*sin(t*11+k),-.065-.21*(.5+.5*cos(t*11+k))-v*1.2))
 pose(D,.07,-2.8+1.51*e(.24,.76)-v*1.01,0)
 for(let k of [0,1])reach(D,k,new V((k?1:-1)*.29,1.065,-.52-v*1.14))
 shot(0,1.36,-.24,4.58-2.4*e(0,.8));break}
 }
 view(pos,target,lens);draw()
 const grad=g.createRadialGradient(.5*W,.44*H,.14*H,.5*W,.48*H,.67*H)
 grad.addColorStop(0,'#050c1d00');grad.addColorStop(1,day?'#100b284a':'#010519ed');g.fillStyle=grad;g.fillRect(0,0,W,H)
 if(thumb){text('CHẬM HƠN',510,93,'#fff',738);text('10 GIÂY?!',641,121,'#ffbc38',738)}
 else captions(t)
 if(i===32&&u>.97){g.fillStyle='#030411';g.fillRect(0,0,W,H)}
}
st.start(sequence)
</script></body></html>
