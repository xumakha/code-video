const office=new T.Scene(),selfie=new T.PerspectiveCamera(41,.55,.1,35)
office.background=new T.Color(0x96bdcb);office.add(new T.HemisphereLight(0xfff6ed,0xd1e4ff,2.41))
const fill=new T.DirectionalLight(0xffeedb,2.17);fill.position.set(3,5,4);office.add(fill)
const caller=person(office,'dad',2),phone=group(),rt=new T.WebGLRenderTarget(352,640,{samples:2})
b(office,0x7784a7,0,2.1,-1.83,9,6,.16)
for(let i=-1;i<2;i++){b(office,0x123674,i*1.66,3.88,-1.683,1.553,2.04,.08)
 for(let j=0;j<9;j++)b(office,0xffce81,i*1.66-.46+.45*(j%3),3.224+.316*Math.floor(j/3),-1.61,.117,.19,.063)}
b(office,wood,0,1.63,.636,5,.152,1.25,.05)
b(office,0x383e54,1.06,2.208,.718,1.32,1.05,.088,.058)
b(office,0x1a2131,1.18,1.746,.777,1.132,.123,.58)
b(office,0xf0a62d,-.819,1.91,.767,.371,.49,.372,.059)
selfie.position.set(.177,2.986,4.67);selfie.lookAt(.125,2.69,0)
b(phone,0x0e1121,0,0,0,.921,1.668,.111,.082)
b(phone,0x727590,.462,.372,0,.028,.251,.071,.01)
const display=mesh(phone,sheet,new T.MeshBasicMaterial({map:rt.texture}),0,0,.062,.835,1.526,1)
display.castShadow=false
const overlay=surface(352,640),screenInfo=placard(phone,overlay,0,0,.066,.834,1.528)
function calling(t,rings,male){
 pose(caller,-.215,0,0,.12,'happy',0,male)
 caller.head.rotation.z=.065*sin(3*t);caller.head.rotation.y=.103*sin(2.06*t);caller.head.rotation.x=.073*sin(t*4.12)
 caller.arms[0].rotation.x=-.91;caller.arms[1].rotation.x=-1.32;caller.body.position.y+=.027*cos(t*3.5)
 R.setRenderTarget(rt);R.render(office,selfie);R.setRenderTarget(null)
 let c=overlay;c.clearRect(0,0,352,640)
 c.fillStyle='#0c1028a8';c.fillRect(0,0,352,83)
 c.font='900 34px Montserrat';c.textAlign='center';c.fillStyle='white';c.fillText(t<17?'Anh':'Bố',176,49)
 for(let x of rings?[94,258]:[176]){
 c.fillStyle=x===258?'#18c26a':'#ff3743'
 c.beginPath();c.arc(x,564,39+(rings?5*sin(17*t):0),0,7);c.fill()
 c.lineWidth=10;c.lineCap='round';c.strokeStyle='white';c.beginPath();c.moveTo(x-18,571);c.quadraticCurveTo(x-18,548,x+18,564);c.lineTo(x+18,569);c.stroke()}
 screenInfo.material.map.needsUpdate=true
}
function mobile(t,x,y,z,angle,tilt,speaks=false,rings=false){
 grip.visible=!rings;cuff.material=material(t<17?0xff90af:yellow);phone.visible=true;phone.position.set(x,y,z);phone.rotation.set(tilt,angle,.043*sin(t*5),'YXZ');calling(t,rings,speaks)
}
const insideLight=new T.PointLight(0xffc580,12,9,1.65);world.add(insideLight);insideLight.position.set(-4.66,3.22,-5.61)
function lighting(t,interior){
 const night=t<17?.52+.26*S(0,17,t):.12+.88*S(22,35,t)
 dome.material.uniforms.hour.value=night;stars.visible=night>.74
 world.fog.color.set(0xffba92).lerp(new T.Color(0x263568),night)
 windowMat.color.set(0x4e6b96).lerp(new T.Color(0xffc86a),night)
 sun.color.set(0xffdfae).lerp(new T.Color(0x9fbaff),night);sun.intensity=2.32-night*1.43
 hemi.intensity=(interior?1.95:1.91)-night*(interior?.37:.59)
 hemi.color.set(0xfff1db).lerp(new T.Color(interior?0xc6ddff:0x8aa7ff),night)
 hemi.groundColor.set(0xffd6ba).lerp(new T.Color(0x9b8ed4),night)
 side.color.set(0xffbe78).lerp(new T.Color(0x8eb6ff),night);side.intensity=1.33-.38*night
 lamp.intensity=interior?22:9;porch.intensity=5+night*21;insideLight.intensity=interior?10:0
}
const grip=group(phone);b(grip,0xffbc76,.499,-.509,-.07,.232,.625,.221,.07)
 b(grip,0xffc381,.429,-.392,.09,.145,.301,.148,.061).rotation.z=-.29
 b(grip,0xffbd73,.534,-.882,-.07,.283,.35,.31,.049)
 for(let k=0;k<3;k++)b(grip,0xffc381,-.411,-.397-k*.114,.049,.131,.11,.147,.039)
 const cuff=b(grip,yellow,.536,-1.591,-.071,.451,1.23,.448,.07)
 const latchPoint=()=>loc(bolt,-.17,.09,-.12)
function doorState(open,locked){
 door.rotation.y=open*1.42;bolt.position.x=2.634+.463*locked
}
function back(y=true){houseFront.visible=exterior.visible=!y}
function frontStreet(){living.visible=false;houseFront.visible=exterior.visible=false}
function windowShot(pt,w,az=pi,el=.06){
 const d=w*1.3
 view([2.013,2.63,-d*.33],pt,20.25*new V(2.013,2.63,-d*.33).distanceTo(new V(...pt))/w)
}
function frame(t){
 const q=(a,b)=>S(a,b,t),r=(a,b)=>min(1,max(0,(t-a)/(b-a))),go=(a,b,x,y)=>L(x,y,q(a,b))
 const say=i=>t>=lines[i][0]&&t<=lines[i][1]&&sin(27*t)>.07
 let voice=barks[Math.floor(t*30)]||0
 const milo=(x,z,yaw,opts)=>dog.act(t,x,z,yaw,{bark:voice,...opts})
 const bark={angry:1,earsUp:.72,crouch:.52,pitch:-.37}
 for(let a of [phone,h.root,f.root,m.root,food,bag,treat,bowl])a.visible=false
 for(let g of [living,houseFront,yard,exterior,furniture,table,tv,dog.root,forest])g.visible=true
 sunTV.position.x=.73*sin(t*2.78)
 gate.rotation.y=0;doorState(0,0)
 food.rotation.set(0,0,0);bowl.rotation.set(0,0,0);treat.rotation.set(0,0,0)
 lighting(t,t>=27&&t<32||t>=56&&t<78||t>=86)
 if(t<17){
 const away=q(9.13,10.19),walk=q(9.91,14.18),slam=q(5.02,5.38),lock=q(6.28,6.84)
 doorState(1-slam,lock);gate.rotation.y=-1.28*walk
 pose(f,-.75+walk*.88,0,2.76+walk*16.67,pi*(1-away),'happy')
 f.walk(t*1.2);if(walk===0)pose(f,-.75,0,2.76,pi,'happy')
 f.head.rotation.z=.077*sin(2*t)
 f.arms[0].rotation.z=(-2.08+.32*sin(t*10))*(1-q(3.58,5.48))
 pose(m,-1.96,0,-1.39,.34,t<3?'happy':'shock')
 aim(m,1,latchPoint(),q(4.3,5.4));relax(m,t)
 let lunge=q(2.69,4.2)
 milo(-3.47+1.724*lunge,1.32-.219*lunge+.414*away,.92-.62*lunge,{...bark,gait:arc(lunge),turn:-.15*sin(4*t),jump:.19*arc(lunge)})
 if(t<1.7){frontStreet();f.root.visible=m.root.visible=false;focus(dog.skull,go(0,1.7,2.22,1.656),1.12,.061)}
 else if(t<3.61){frontStreet();dog.root.visible=false;onFace(f,go(1.7,3.61,3.85,2.82),pi-.249,-.082)}
 else if(t<4.94){frontStreet();shot(-1.271,1.721,2.41,4.69,1.918,.226)}
 else if(t<5.88){furniture.visible=false;shot(-1.78,2.33,-.346,4.18,pi-.09,.091)}
 else if(t<7.41){furniture.visible=false;m.body.rotation.y=.08;aim(m,1,latchPoint().add(new V(-.23,-.33,-.05)));shot(-.63,2.43,-.345,1.493,pi-.75,.258)}
 else if(t<9.71){living.visible=false;m.root.visible=false;windowShot([-1.123,2.086,2.51],5.53)}
 else if(t<13.37){living.visible=false;m.root.visible=false;windowShot([f.root.position.x,1.86,f.root.position.z],4.82+2.33*walk)}
 else{frontStreet();dog.root.visible=false;f.root.visible=false
 living.visible=true;m.root.visible=false;mobile(t,.15,2.42,-2.36,0,-.056,sin(t*23)>0);focus(phone,go(13.37,17,1.76,1.137),-.02,.051)}
 }else if(t<27){
 houseFront.visible=false;living.visible=false;exterior.visible=false;let approach=q(17,20.37),leap=arc(r(20.17,21.21)),bend=q(21.23,22.98),offer=q(23.15,24.82),eat=q(25.38,26.38)
 gate.rotation.y=-1.32*q(17.25,18.71)
 pose(f,-.161,0,9.87-2.58*q(17.54,20.74),pi-.203,'happy')
 if(t<20.43)run(f,t,.54*arc(q(17.63,20.45)))
 f.body.rotation.x=.54*bend;f.head.rotation.x=.32-.36*bend+.056*sin(t*5)
 f.arms[1].rotation.x=-.87*arc(r(17,18.81))
 let drop=q(20.93,22.36);carry(f,drop,new V(1.69,.478,7.22))
 milo(-2.51+1.87*approach,1.39+4.17*approach+.24*eat,.398-.29*approach,{gait:arc(approach),wag:1,happy:.88,pitch:-.28-.18*leap,up:leap,jump:.42*leap,turn:.11*sin(t*3),tilt:.122*sin(t*4)})
 aim(f,1,loc(dog.skull,0,.559,.14+.158*sin(11*t)),q(20.92,21.86)*(1-q(22.61,23.45)))
 let target=loc(dog.skull,0,-.02,1.064-.27*eat)
 aim(f,1,loc(f.body,.33,.788,.79).lerp(target,offer),q(22.95,23.59))
 if(t>=23.58&&t<26.18){at(treat,hand(f));treat.position.z-=.232;treat.position.x-=.509;treat.rotation.y=-1.292;treat.position.y+=.025;treat.rotation.z=.137}
 if(t<19.77)focus(dog.spine,go(17,19.77,3.35,4.22),1.82,.17)
 else if(t<22.86)shot(-.24,1.85,6.41,go(19.77,22.86,5.24,3.71),2.36,.18)
 else if(t<24.2)onFace(f,2.26,pi-.167,-.213)
 else if(t<26.17)focus(treat,go(24.2,26.17,1.897,1.193),-1.34,.215)
 else {f.root.visible=bag.visible=false;focus(dog.skull,2.093,.421,.029)}
 }else if(t<36){
 pose(h,-2.07,0,-6.68,.024,'happy');sit(h,1.601);h.head.rotation.y=-.43+.047*sin(t*3)+.94*q(31.38,32.28)
 pose(m,4.38-3.23*q(27.17,29.87),0,-7.379+2.241*q(27.13,29.91),-.71,'happy')
 m.walk(t);m.body.rotation.x=.456*q(29.66,30.7)
 const put=q(29.49,30.991)
 let plate=loc(m.body,-.12,.778,1.06).lerp(new V(.421,1.344,-4.34),put);at(food,plate)
 for(let i=0;i<2;i++)aim(m,i,plate.clone().add(new V(i?.48:-.48,0,0)),1)
 let listen=q(31.95,32.79),wake=q(33.04,34.61)
 gate.rotation.y=-1.156*q(31.2,32.53)
 milo(.75,2.39,-.341,{lay:1-wake,closed:1-listen,earsUp:listen,pitch:.266-.47*listen,angry:q(33.63,35.459),tilt:.21*arc(listen)})
 if(t<28.92)view([-3.617,3.22,-8.59],[-1.539,2.065,-2.11],23)
 else if(t<31.26){back();shot(.39,2.15,-4.894,go(28.92,31.2,5.89,3.76),-.114,.171)}
 else if(t<32.03){frontStreet();shot(-.3,1.53,8.69,3.925,pi-.21,.19)}
 else{living.visible=true;houseFront.visible=exterior.visible=true;h.root.visible=m.root.visible=food.visible=false;focus(dog.skull,go(32.03,35.98,3.26,1.563),-.32,.154)}
 }else mid(t,q,r,go,say,milo,bark)
}

