import {GLTFLoader} from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
const getModel=async(name)=>{let n=(await new GLTFLoader().loadAsync('/dongho/'+name+'.glb')).scene;n.traverse(x=>{if(x.isMesh)x.castShadow=x.receiveShadow=true});return n}
const [sofa,plant]=await Promise.all(['sofa','potted-plant'].map(getModel))
function watch(arm){
 const band=group(arm,0,-.892,0);
 b(band,0x101426,0,0,0,.688,.289,.752,.067);
 b(band,0x242738,0,0,.384,.724,.436,.109,.065);
 b(band,0x090b16,0,0,.428,.68,.386,.061,.048);
 b(band,0xcd6231,.365,.042,.394,.04,.092,.054,.016);
 const ctx=surface(768,400),d=placard(band,ctx,0,0,.462,.642,.342);
 let last='';
 function set(label,alert=false,wait=false,flash=false){
 const k=[label,alert,wait,flash].join();
 if(k===last)return;last=k;
 let c=ctx;c.fillStyle=flash?'#ff6663':'#070b18';c.fillRect(0,0,768,400);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=flash?'#ffffff':alert?'#ff3035':'white';
 c.font='900 '+(label.length>6?145:205)+'px Montserrat';
 if(alert){c.shadowBlur=27;c.shadowColor='#ff1919'}
 c.fillText(label,384,wait?152:214,733);c.shadowBlur=0;
 if(wait){c.font='900 55px Montserrat';c.fillStyle='#ffffff';c.fillText('ĐANG CHỜ NGƯỜI CHƠI',384,318,734)}
 d.material.map.needsUpdate=true}
 return {set,band,d}
}
function fingers(arm,skin,id){
 const palm=group(arm,0,-1.18,.012);
 const arr=[];
 for(let i=0;i<4;i++){let jp=group(palm,(i-1.5)*.144,0,.137),jd=group(jp,0,-.17,0);
 b(jp,skin,0,-.089,0,.14,.207,.269,.052);b(jd,skin,0,-.075,.012,.139,i===3?.144:.195,.242,.05);arr.push([jp,jd])}
 const thumb=group(palm,(id?1:-1)*.32,.112,.14);
 b(thumb,skin,0,-.09,0,.177,.3,.227,.061);
 return (v,order=false)=>{arr.forEach(([a,d],i)=>{const c=order?S(.1*i,.43+.1*i,v)*(1-S(.63+i*.07,.81+i*.06,v)):v;a.rotation.x=1.2*c;d.rotation.x=1.35*c});thumb.rotation.z=(id?1:-1)*(.58-.48*v)}
}
const outside=group(),room=group(),village=group(outside),race=group(outside),bench=group(outside),market=group(outside);
plaza(village,-12)
for(let k=0;k<5;k++){b(bench,0xb85a25,0,.97,k*.24-.54,5.85,.141,.208,.03);b(bench,0xc56a35,0,1.28+k*.243,-.68,5.88,.204,.154,.026)}
for(let s of [-1,1]){b(bench,ink,s*2.37,1,-.7,.17,2.2,.22);b(bench,ink,s*2.37,.45,.4,.17,.9,.22)}
for(let k=-9;k<=9;k++){b(race,0xfff2da,k*.96,.84,-2.78,.817,1.7,.174,.08)}
for(let d of [.43,1.25])b(race,0xe4b37e,0,d,-2.9,19,.147,.2)
for(let z of [-1.83,2.68]){b(race,coral,5.76,1.78,z,.422,3.56,.426,.055);b(race,ivory,5.76,3.56,z,.59,.26,.59,.036)}
b(race,0xad3830,5.76,3.93,.425,.48,.45,5,.08)
b(race,0xda865a,0,.012,.4,16,.014,4.6)
for(let z of [-1.8,.33,2.62])b(race,white,0,.024,z,16,.01,.061)
for(let k=-7;k<=7;k++)b(race,k%2?white:ink,5.49,.026,.4+k*.3,.27,.008,.3)
for(let x of [-7.6,0,8.2])tree(race,x,-4.61,1.25)
for(let x of [-3.3,3.3])b(market,wood,x,2.3,-1,.23,4.6,.25)
for(let i=-5;i<=5;i++)b(market,i%2?0xe34530:ivory,i*.695,4.26,-1,.7,.256,3.2,.067).rotation.x=.15
b(market,wood,0,.69,.194,5.8,1.32,1.25,.07);b(market,0xd99851,0,1.36,.194,6,.144,1.45,.045);
for(let i=0;i<33;i++)oval(market,[red,0x89c82f,0xff9218][i%3],(i%11-5)*.477,1.61+Math.floor(i/11)*.202,.7-.314*Math.floor(i/11),.252,.242,.245);
const can=group(outside)
mesh(can,cyl,teal,0,0,0,.34,.63,.34)
b(can,teal,.49,.078,0,.713,.154,.179,.05).rotation.z=.41
mesh(can,new T.TorusGeometry(.29,.062,6,24),teal,-.269,.102,0);
const drops=Array.from({length:9},()=>oval(outside,0x53afff,0,0,0,.035,.069,.035))
outside.add(plant);plant.position.set(2.14,0,1.25);plant.scale.setScalar(1.33);
const insidePlant=plant.clone();room.add(insidePlant);insidePlant.position.set(5.94,0,-2.45);insidePlant.scale.setScalar(2.58);
room.add(sofa);sofa.scale.set(3.29,1.65,2.32);sofa.position.set(0,0,-2.43);
const back=group(room);
for(let i=-6;i<=11;i++)b(back,[0xe4a875,0xe6a469,0xdf9a5d][(i+6)%3],0,-.09,i,15.32,.172,.985,.014)
b(back,0xfde4bb,0,4.6,-4.4,15.1,9.2,.28)
for(let s of [-1,1]){b(back,0x83bab7,s*7.54,4.61,3,.23,9.22,15)
 b(back,white,s*7.37,.28,3,.128,.56,15)
 let x=s*4.94;
 b(back,white,x,4.13,-4.14,3.94,4.13,.22,.062)
 b(back,new T.MeshBasicMaterial({color:0x82caff}),x,4.13,-4.005,3.6,3.79,.046)
 for(let k=-1;k<=1;k++)oval(back,0x63ac49,x+k*1.09,2.72,-3.94,.69,.57+.22*cos(k),.065)
 b(back,white,x,4.12,-3.84,.124,3.99,.16);b(back,white,x,4.12,-3.84,3.88,.134,.18)
 b(back,wood,x,2.12,-3.84,4.19,.21,.52,.037)
 for(let j=-2;j<=2;j++)b(back,j%2?0x138a89:0x2ba6a4,x+s*1.731+j*.177,3.88,-3.63,.22,4.92,.34,.085)
 b(back,wood,x,6.41,-3.69,4.58,.135,.158)
}
b(back,0xffecce,0,.34,-4.14,15,.68,.18)
b(back,0x347984,0,.015,1.62,9.5,.045,5.67,.14)
for(let i of [-1,1])for(let k=0;k<2;k++)b(back,0xffd693,0,.042,1.62+i*(2.46+k*.14),9.25,.01,.067)
for(let k=-3;k<=3;k++)b(back,0x5f9c9c,k*1.03,.041,1.62,.66,.013,.66).rotation.y=.785
batch(back);
const clock=group(room,0,4.655,-3.97)
function disk(p,x,y,z,r,h,col){let a=mesh(p,cyl,col,x,y,z,r,h,r);a.rotation.x=pi/2;return a}
disk(clock,0,0,0,1.094,.18,0x793e2c);disk(clock,0,0,.1,.978,.054,ivory)
for(let i=0;i<12;i++)b(clock,ink,.812*sin(i*pi/6),.812*cos(i*pi/6),.151,.068,.175,.028).rotation.z=-i*pi/6
const hour=group(clock),minute=group(clock);
b(hour,ink,0,.236,.183,.097,.59,.047);b(minute,red,0,.32,.219,.065,.788,.04);disk(clock,0,0,.26,.1,.082,wood)
const table=group(room,2.23,0,2.61)
b(table,0xb56a3c,0,1.046,0,3.19,.255,1.82,.1)
for(let x of [-1.28,1.28])for(let z of [-.6,.6])b(table,0x81452d,x,.532,z,.213,1.06,.212,.028)
const cup=group(room)
mesh(cup,cyl,white,0,0,0,.196,.487,.196);mesh(cup,cyl,0x562918,0,.246,0,.169,.016,.169);
mesh(cup,new T.TorusGeometry(.144,.044,6,21),white,.19,0,0)
const medal=group()
const medalGold=new T.MeshStandardMaterial({color:0xffbc24,roughness:.26,metalness:.26})
disk(medal,0,0,0,.28,.084,medalGold);disk(medal,0,0,.049,.235,.02,0xf58f0d)
const star=surface(300,300);star.fillStyle='#fff2a7';star.beginPath()
for(let i=0;i<10;i++){let a=i*.62832-pi/2,rr=i%2?58:142;star.lineTo(150+rr*cos(a),150+rr*sin(a))}
star.fill();placard(medal,star,0,0,.063,.43,.43)
for(let s of [-1,1]){b(medal,s>0?0xe23839:0x235dcc,.095*s,.331,-.041,.14,.35,.044,.016).rotation.z=-.42*s}
const actors=[],make=(id,i=0)=>{let a=person(world,id,i);actors.push(a);return a}
const h=make('boy'),u=make('sis',3),m=make('mom',4),f=make('dad',2),o=make('old',6),v=make('extra',5),aunt=make('gran',4),baby=make('baby',7)
baby.root.scale.setScalar(.39)
const loc=(a,x=0,y=0,z=0)=>a.localToWorld(new V(x,y,z)),hand=(a,i=1)=>loc(a.arms[i],0,-1.23,0);
function closeDial(a,w=1.09,tilt=0,pan=.01){
 const d=a.dial.d,pt=loc(d),vec=(x,y,z)=>new V(x,y,z).applyQuaternion(d.getWorldQuaternion(new T.Quaternion()))
 let look=pt.clone().add(vec(0,pan,0)),pos=look.clone().add(vec(.053,.07,1).multiplyScalar(w*1.83))
 cam.up.copy(vec(sin(tilt),cos(tilt),0));view(pos.toArray(),look.toArray(),37)
}
function sit(a,y){a.body.position.y=y/a.root.scale.x;a.legs.forEach(x=>x.rotation.x=-1.51)}
function run(a,t,power=1){
 let e=sin(t*13),q=power*e;
 a.body.position.y+=.182*power*abs(e);a.body.rotation.x=.19*power;
 for(let i=0;i<2;i++){a.legs[i].rotation.x=(i?1:-1)*q*.98;a.arms[i].rotation.x=(i?-1:1)*q-.14}
}
function pose(a,x,y,z,yaw,face,cry=0,mouth=false,gaze=0){
 a.root.visible=true;a.pose(x,y,z,yaw,face,cry,mouth,gaze);a.hands.forEach(fn=>fn(.54))
}
function raise(a,p=1){a.arms[1].rotation.set(-1.28*p,-.44*p,.18*p,'YXZ');a.head.rotation.x=.36*p}
function clockText(n){return '00:'+String(Math.max(0,Math.ceil(n))).padStart(2,'0')}
function roll(angle){cam.rotateZ(angle);cam.updateMatrixWorld()}
function arc(k){return 4*k*(1-k)}

