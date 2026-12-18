const girl=character('Linh',0xf23d47,0x25496c,0x492834,0xffbb89,1.62),kid=character('Minh',0xffb622,0x24508d,0x392330,0xffb989,1.28),chief=character('lead',orange,ink,0x513735,0xf9a770,1.86),guard=character('guard',0x285985,ink,0x212638,0xf9ad75,1.81),men=[teal,orange,orange,teal].map((c,j)=>character('team'+j,c,ink,0x302833,j%2?0xffba86:0xbf7651,1.75))
const crew=[chief,...men]
const helmets=[...crew,girl].map((a,k)=>{
 const p=group(a.head);b(p,k===0?ivory:amber,0,.29,.012,.743,.263,.68,.086)
 b(p,k===0?ivory:amber,0,.215,.088,.77,.054,.74,.023)
 b(p,ink,0,.308,.38,.223,.15,.11,.02);disc(p,honey,0,-.446,.307,.057,.027)
 for(let x of [-.13,.13])b(p,k===5?red:amber,x,.43,0,.041,.028,.45)
 b(p,edge,0,.28,-.34,.36,.048,.035)
 return p
})
for(let a of crew){b(a.trunk,edge,0,.18,0,.513,.059,.36);b(a.trunk,amber,0,.25,-.24,.42,.51,.23,.062);for(let s of duo)b(a.trunk,amber,s*.153,.36,.18,.056,.232,.023)}
b(guard.head,0x1c3252,0,.29,.03,.73,.215,.69,.055);b(guard.head,0x213654,0,.21,.33,.68,.044,.31)
b(girl.trunk,ivory,0,.49,.057,.51,.109,.37,.033);b(girl.trunk,coral,0,.29,-.24,.398,.45,.22,.056)
const pebble=stone(girl.arms[1].lower,0,-.26,.053,.118,0x576473)
const torch=group(girl.arms[0].lower,0,-.245,0);disc(torch,ink,0,0,0,.067,.29);disc(torch,amber,0,-.14,0,.087,.09);disc(torch,honey,0,-.19,0,.069,.022)
const torchLight=new T.PointLight(0xffce81,4.5,5.4);world.add(torchLight)
const sun2=new T.PointLight(0x55bdff,3,8);world.add(sun2)
const bike=group(),wheels=[]
for(let s of duo){
 const w=group(bike,s*.558,.36,0);wheels.push(w)
 for(let r of [.34,.3])mesh(w,new T.TorusGeometry(r,r>.32?.041:.015,8,28),r>.32?ink:lite)
 for(let k=0;k<8;k++)b(w,metal,0,0,0,.011,.592,.011).rotation.z=k*pi/8
 disc(w,steel,0,0,0,.072,.15)
}
for(let [x,y,X,Y] of [[-.56,.36,-.14,.8],[-.56,.36,.01,.36],[.01,.36,-.17,.92],[-.15,.76,.39,.79],[.01,.36,.39,.79],[.56,.36,.34,1.04]])rod(bike,coral,[x,0,y],[X,0,Y],.062)
b(bike,ink,-.15,.92,0,.25,.081,.17,.03);b(bike,metal,.34,1.04,0,.042,.048,.48)
for(let s of duo)b(bike,ink,.34,1.04,s*.224,.065,.071,.143)
stone(bike,.35,1.102,.115,.063,amber)
const bicycle=group();bicycle.add(bike)
const beam=new T.Mesh(new T.CylinderGeometry(.032,.43,2.65,20,1,true),new T.MeshBasicMaterial({color:0xffe692,opacity:.09,transparent:true,depthWrite:false,side:T.DoubleSide}));world.add(beam)
const rainGeom=new T.BufferGeometry(),rainVerts=[]
for(let j=0;j<690;j++){const x=rand(-7,7),y=rand(0,12),z=rand(-4,4);rainVerts.push(x,y,z,x+.043,y-.22,z)}
rainGeom.setAttribute('position',new T.Float32BufferAttribute(rainVerts,3));const rain=new T.LineSegments(rainGeom,new T.LineBasicMaterial({color:0xc1ebff,transparent:true,opacity:.57}));world.add(rain)
const trail=Array.from({length:17},(_,j)=>b(world,honey,0,0,0,.099,.029,.21,.012))
const clockFace=group();disc(clockFace,ink,0,0,0,.491,.11);disc(clockFace,ivory,0,-.061,0,.44,.04)
for(let k=0;k<12;k++){let r=k*pi/6;b(clockFace,ink,.38*sin(r),.38*cos(r),.091,.022,.071,.023).rotation.z=-r}
const hour=group(clockFace),minute=group(clockFace);b(hour,ink,0,.104,.119,.045,.235,.04);b(minute,coral,0,.16,.15,.029,.35,.025);disc(clockFace,amber,0,-.18,0,.048,.038)
const signal=group(),ripple=[0,1,2].map(()=>mesh(signal,new T.TorusGeometry(1,.024,6,48),new T.MeshBasicMaterial({color:0xffd157,transparent:true,depthWrite:false})))
function wave(x,y,z,q,scale=1,color=0xffd355,ground=false){
 signal.visible=true;signal.position.set(x,y,z);signal.rotation.x=ground?-pi/2:0
 ripple.forEach((m,k)=>{let v=(q+k/3)%1;m.material.color.setHex(color);m.material.opacity=.95*(1-v*v);m.scale.setScalar((.14+v)*scale)})
}
let t,i,u
function actor(a,x,z,yaw=0,walk=0,mood=0,look=0,y=0){
 a.root.visible=true;a.root.position.set(x,y,z);a.root.rotation.set(0,yaw,0);a.apron.visible=false
 a.trunk.rotation.set(.025+.012*sin(3*t),.017*sin(t*2),0);a.trunk.position.y=.548+.021*abs(walk)
 a.head.rotation.set(.021*sin(t*2.5),look,.039*sin(t*2+.6));a.smiles.forEach((m,j)=>m.visible=j===mood);a.lipsOpen.visible=mood===3
 a.eyes.forEach((m,k)=>{m.scale.y=sin(t*4.1+x)>.994?.087:mood===3?1.24:1;a.brows[k].rotation.z=(k?1:-1)*(mood===3?-.25:mood===0?-.15:.01)})
 a.arms.forEach(({upper,lower,s},k)=>{upper.rotation.set(.54*walk*s,0,s*.1);lower.rotation.set(-.14,0,0);a.legs[k].thigh.rotation.set(-.6*walk*s,0,0);a.legs[k].shin.rotation.x=.51*max(walk*s,0)})
 return a
}
function hand(a,k,x,y,z){reach(a,k,new V(x,y,z))}
function ride(a,x,z,q,fall=0){
 const h=a.h/1.593
 bicycle.visible=true;bicycle.position.set(x,.032*h,z);bicycle.scale.setScalar(h);bicycle.rotation.set(fall*1.47,0,0)
 bike.position.y=.168*fall;wheels.forEach(w=>w.rotation.z=-q/.34)
 if(!a.root)return
 actor(a,x-.15*h,z,pi/2,0,fall>.14?3:2,0,.441*h)
 a.root.rotation.order='ZXY';a.root.rotation.x=fall*1.47;a.root.position.y=(.442-.239*fall)*h;a.root.position.z+=.47*fall*h
 a.trunk.rotation.x=.33
 for(let s of [0,1]){a.legs[s].thigh.rotation.x=-1.12+.39*sin(q*3+s*pi);a.legs[s].shin.rotation.x=1.04;hand(a,s,x+.34*h,h*1.06,z+(.21-.42*s)*h)}
}

