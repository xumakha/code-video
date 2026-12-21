import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const plan=await (await fetch('/out/skyfly/plan.json')).json()
const {track,shots,events}=plan
const st=new ExplainerStage({id:'skyfly',aspect:'9:16',duration:plan.frames/30,fps:30}), W=st.W,HH=st.H
const font=new FontFace('M','url(/valley-ta/Montserrat-Black.ttf)',{weight:'900'})
document.fonts.add(await font.load())

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(Math.round(W*scale),Math.round(HH*scale),false)
const cam=new T.PerspectiveCamera(44,W/HH,.009,510)
const pi=Math.PI,{sin,cos,abs}=Math,V=(...a)=>new T.Vector3(...a),cl=x=>Math.min(1,Math.max(0,x)),e=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,u)=>a+(b-a)*u
let t=0,night=1,frame=0
const ramp=(a,b)=>e((t-a)/(b-a)),pulse=(a,b,c,d)=>ramp(a,b)-ramp(c,d)
const geom=new Map(),mats=new Map(),cache=(map,key,make)=>{if(!map.has(key))map.set(key,make());return map.get(key)}
function mat(c){if(typeof c!=='string')return c;return cache(mats,c,()=>c[0]==='!'?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:'#'+c,roughness:.74}))}
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const G=(p,...a)=>put(p,new T.Group(),...a), mesh=(p,g,c,...a)=>put(p,new T.Mesh(g,mat(c)),...a)
function B(p,c,x,y,z,w,h,d,r=0){let g=cache(geom,[w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));return mesh(p,g,c,x,y,z)}
function ball(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,cache(geom,'sphere',()=>new T.SphereGeometry(1,20,14)),c,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,r,h,b=r){return mesh(p,cache(geom,['c',r,h,b].join(),()=>new T.CylinderGeometry(r,b,h,24)),c,x,y,z)}
function panel(p,c,x,y,z,w,h){return mesh(p,cache(geom,['p',w,h].join(),()=>new T.PlaneGeometry(w,h)),c,x,y,z)}
function paint(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
const radial=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [n,a] of [[0,1],[.32,.6],[.66,.14],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function pool(p,x,y,z,w,d,color=0x080921,opacity=.78){let o=panel(p,new T.MeshBasicMaterial({map:radial,transparent:true,color,opacity,depthWrite:false}),x,y,z,w,d);o.rotation.x=-pi/2;return o}
function glow(p,x,y,z,size,color=0xffbc61,opacity=.5){let o=put(p,new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,color,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
function tube(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),20,r,8),c)}
function light(p,c,i,x,y,z,d){return put(p,new T.PointLight(c,i,d,1.8),x,y,z)}
// The cast shares the joint layout of the series. Positive Z faces the audience.
const skin='ffb67e',gold='f6b641',white='fff9ec',ink='251d30',dark='17293c',wood='b96a40',oak='83432c',teal='127c79',mint='42dbbc',red='e33543',paper='fee5af'
const stage=new T.Scene(),parts=[],ring=(p,c,x,y,z,r,w)=>mesh(p,cache(geom,'ring'+r+','+w,()=>new T.TorusGeometry(r,w,8,36)),c,x,y,z)
let u,chapter,logIK=[],cast=[],sun,sky
const TAU=2*pi,R=pi/2,blue='1463ce',navy='102440',black='10111a',gray='788194',steel='b8cfdf',brown='6f402c',orange='ff6415',cream='fff4ce',yellow='ffd448'
function texMat(map,lit=true){return lit?new T.MeshStandardMaterial({map,roughness:.92}):new T.MeshBasicMaterial({map})}
function print(c,s,x,y,sz,col='#fff',w=2000){
 c.textAlign='center';c.textBaseline='middle';c.font='900 '+sz+'px M';c.fillStyle=col;c.fillText(s,x,y,w)
}
function plaque(p,str,x,y,z,w,h,bg='#172b45',fg='#fff',r=0){
 let tx=paint(640,Math.round(640*h/w),(c,a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);print(c,str,a/2,b*.512,b*.722,fg,a*.93)})
 let o=panel(p,texMat(tx),x,y,z,w,h);o.rotation.y=r;return o
}
function beam(p,c,a,b,d,w=d){
 let v=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 const o=B(p,c,...mid.toArray(),d,v.length(),w)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
const item=()=>{let g=G(stage);parts.push(g);return g}
function at(g,x,y,z,yaw=0,rx=0,rz=0,size=1){
 g.visible=true;g.position.set(x,y,z);g.rotation.set(rx,yaw,rz,'YXZ');g.scale.setScalar(size);return g
}
const on=(...gs)=>gs.forEach(g=>g.visible=true),local=(g,x=0,y=0,z=0)=>g.localToWorld(V(x,y,z))
const a2=(a,b)=>e((u-a)/(b-a)),bt=(a,b,c,d)=>a2(a,b)-a2(c,d),arc=(a,b)=>sin(pi*cl((u-a)/(b-a)))
function aim(x,y,z,a,b,c,fov=47){
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 cam.fov=st.isPortrait?fov:2*Math.atan(Math.tan(fov*pi/360)*.8)*180/pi
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function view(v,x,y,z,fov=47){aim(v.x+x,v.y+y,v.z+z,v.x,v.y,v.z,fov)}
const ballG=new T.IcosahedronGeometry(1,0)
function chunk(p,c,x,y,z,a,b=a,d=a){
 let m=mesh(p,ballG,c,x,y,z);m.scale.set(a,b,d);m.rotation.set(x*7+z,y*3+x,z*9);return m
}
function lock(p,c,start,bend,tip,w){
 const pts=[],faces=[]
 for(let j=0;j<4;j++){
 let d=j/3,v=start.clone().lerp(bend,d).lerp(bend.clone().lerp(tip,d),d),dir=tip.clone().sub(start).normalize()
 let ax=V(0,0,1).cross(dir);if(ax.length()<.05)ax.set(1,0,0)
 ax.normalize();const ay=dir.clone().cross(ax)
 for(let k=0;k<5;k++){
 const h=k*TAU/5,r=w*[.72,1,.59,.014][j]
 pts.push(...v.clone().addScaledVector(ax,r*cos(h)).addScaledVector(ay,r*sin(h)*.67).toArray())
 let a=j*5+k,b=j*5+(k+1)%5;if(j)faces.push(a-5,b-5,a,a,b-5,b)
 }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals();mesh(p,g,c,0,0,0)
}
function hairdo(p,palette,who){
 const [c,b,d]=palette
 ball(p,b,0,.195,-.03,.337,.176,.326)
 if(who==='G'||who==='D'){
 for(let i=-3;i<=3;i++)ball(p,i%2?b:c,i*.082,.197-abs(i)*.023,.166-.027*i*i,.115,.107,.138)
 ball(p,c,0,.338,-.2,.16,.154,.163)
 ring(p,gold,0,.255,-.157,.124,.021).rotation.x=R
 if(who==='D')ball(p,d,0,-.07,-.283,.31,.313,.108)
 return
 }
 for(let j=0;j<14;j++){
 let a=j*TAU/14,h=sin(j*7.32),r=.353+h*.036
 lock(p,palette[j%3],V(.03,.22,-.025),V(.31*sin(a),.385+h*.1,.29*cos(a)),V(r*sin(a)+.062,.185+.075*h-.122*(1-cos(a)),r*cos(a)),.145)
 }
 for(let i=-3;i<=3;i++){
 let f=i/3,y=.148+.052*cos(i*3.74)+(who==='F'?.044:0)
 lock(p,palette[(i+3)%3],V(.194*f-.08,.283,.045),V(.24*f-.054,.286,.366-abs(f)*.104),V(.272*f+.056,y,.342-abs(f)*.127),.091)
 }
 for(let i=-2;i<=2;i++)lock(p,palette[(i+4)%3],V(.127*i,.204,-.147),V(.115*i,.382,-.116),V(.129*i+.13,.399+.059*sin(i*13.93),.042+i*.066),.136)
}
function mask(p){
 let map=paint(512,320,()=>{}),ctx=map.image.getContext('2d'),prev=''
 let m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 mesh(p,new T.CylinderGeometry(.305,.305,.37,52,1,true,-1.14,2.28),m,0,-.017,0)
 return (mood,open,blink,gaze,who)=>{
 let id=[mood,open,blink,gaze].join('/')
 if(prev===id)return
 prev=id;ctx.clearRect(0,0,512,320)
 const c=ctx,oval=(x,y,w,h,col,edge=0,rot=0)=>{
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fill()
 if(edge){c.lineWidth=edge;c.stroke()}
 }
 c.strokeStyle='#151118';c.lineCap='round'
 const stroke=(a,b,d,e,f,g,w=9)=>{c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(d,e,f,g);c.stroke()}
 const upset=['sad','fear','cry'].includes(mood),angry=['angry','stern'].includes(mood),shock=['shock','fear'].includes(mood),happy=['smile','laugh'].includes(mood)
 for(let k of [-1,1]){
 let x=256+k*92,y=122
 if(blink||mood==='eyes'||mood==='laugh'||mood==='cry'){
 stroke(x-55,y,x,y+(mood==='laugh'?-57:31),x+55,y)
 }else{
 oval(x,y,shock?71:63,shock?68:56,'#fffdf1',7,-.13*k)
 oval(x+gaze*21-10*k,y+3,shock?8:12,shock?17:24,'#151118')
 if(angry){
 c.beginPath();c.moveTo(x-69*k,y-9);c.lineTo(x+68*k,y-54);c.stroke()
 }
 }
 const b=angry?-29:upset?31:mood==='confused'?k*31:4
 stroke(x-48*k,41-b,x,20-abs(b)*.56,x+48*k,41+b,11)
 if(mood==='cry')oval(x,181,15,52,'#53cafb',3)
 }
 let y=237+(who==='P'?17:0)
 if(open||shock||mood==='laugh'||mood==='cry'||mood==='blow'){
 let w=mood==='laugh'?87:mood==='blow'?16:shock?31:open===1?49:65,h=mood==='laugh'?59:shock?41:open*14+9
 oval(256,y,w,h,'#19101a',5)
 oval(256,y+h*.53,w*.62,h*.34,'#ec6469')
 if(happy||angry)oval(256,y-h*.55,w*.76,h*.29,'#fff')
 }else stroke(193,y,252,y+(happy?61:upset?-37:mood==='confused'?-17:0),319,y-(mood==='confused'?17:0),9)
 map.needsUpdate=true
 }
}
const silver=['e5eefb','aab8d2','ffffff'],blond=['ed9b22','ffcf34','fff071'],brun=['562a19','8e3a16','ae5427'],jet=['251f2b','151119','332c36']
function actor(who,shirt,trousers,hair,skinTone='ffd16c',scale=1,uniform=false){
 let root=G(stage),rig=G(root),body=G(rig),head=G(body,0,1.04,0),sh=pool(root,0,.01,0,1.84,1.09,0x18162b,.77)
 root.scale.setScalar(scale)
 let hero=who==='H',miner=who.startsWith('M')
 const fabric=shirt
 const torso=B(body,fabric,0,.38,0,.769,.758,.388,.012)
 let lim=[],specs=G(head)
 cyl(head,skinTone,0,0,0,.302,.356)
 cyl(head,skinTone,0,.203,0,.255,.054,.302)
 cyl(head,skinTone,0,-.203,0,.302,.054,.255)
 cyl(body,skinTone,0,.761,0,.167,.129)
 const update=mask(head)
 if(hair)hairdo(head,hair,who)

 if(hero){
 const tx=paint(256,256,c=>{
 c.fillStyle='#fff';c.beginPath();for(let [x,y] of [[142,3],[48,148],[116,128],[89,253],[220,81],[144,97],[199,3]])c.lineTo(x,y)
 c.fill()
 })
 panel(body,new T.MeshBasicMaterial({map:tx,transparent:true}),0,.402,.202,.515,.589)
 B(body,'fb5713',0,.404,-.326,.704,.748,.304,.081)
 B(body,'ff9022',0,.302,-.514,.623,.382,.101,.034)
 B(body,'bf350c',0,.372,-.566,.555,.033,.017)
 B(body,steel,.165,.323,-.587,.033,.116,.034)
 }
 if(miner){
 cyl(head,'eda812',0,.213,0,.39,.085)
 ball(head,yellow,0,.227,0,.337,.214,.336)
 B(head,'ffcc16',0,.339,0,.083,.237,.574,.029)
 cyl(head,navy,0,.286,.314,.094,.115).rotation.x=R
 cyl(head,'!ffffdf',0,.286,.38,.066,.039).rotation.x=R
 for(let j=-3;j<=3;j++)ball(head,j%2?brown:'542b21',j*.068,-.209+abs(j)*.017,.249-.012*j*j,.092,.127,.068)
 B(body,brown,0,.246,0,.655,.497,.401)
 B(body,oak,0,.24,.212,.365,.183,.032)
 }
 for(let k of [-1,1]){
 if(who==='F'){
 const r=G(head,.139*k,.002,.306);r.rotation.y=.239*k
 ring(r,black,0,0,0,.133,.013)
 if(k===1)B(head,black,0,.023,.342,.052,.022,.026)
 
B(head,black,k*.265,.055,.145,.019,.024,.264)
 }
 if(hero||miner){
 B(body,hero?orange:brown,k*.286,.574,.211,.072,.407,.041)
 B(body,hero?orange:brown,k*.286,.756,0,.073,.059,.437)
 B(body,hero?gray:gold,k*.286,.492,.237,.066,.058,.022)
 }
 let arm=G(body,k*.58,.579,0),elbow=G(arm,0,-.261,0),leg=G(rig,k*.196,.774,0),knee=G(leg,0,-.386,0)
 B(arm,miner?skinTone:fabric,0,.02,0,.377,.347,.378,.009)
 B(arm,skinTone,0,-.204,0,.371,.111,.373)
 B(elbow,skinTone,0,-.16,0,.37,.323,.369,.008)
 if(who==="F")B(elbow,fabric,0,-.055,0,.378,.115,.376)
 if(hero)B(arm,white,0,-.08,0,.381,.045,.384)
 if(false)B(arm,gold,k*.192,.013,0,.011,.117,.111)
 B(leg,trousers,0,-.192,0,.381,.389,.383,.008)
 B(knee,hero?skinTone:trousers,0,-.142,0,.378,.299,.379)

 if(hero)B(leg,'b39665',0,-.357,0,.384,.073,.387)
 if(who==='F')B(leg,'5684ce',0,-.361,0,.384,.042,.387)
 B(knee,hero?blue:black,0,-.301,.027,.386,.141,.457,.012)
 B(knee,white,0,-.363,.027,.387,.042,.464)
 B(knee,white,0,-.276,.255,.173,.029,.008)
 lim.push({arm,elbow,leg,knee,k})
 }

 if(!hero&&!miner&&who!=='F')for(let y of [.141,.588])B(body,white,0,y,0,.778,.04,.397)
 const a={who,root,rig,body,head,update,sh,lim,specs,scale}
 cast.push(a);return a
}
const plaid=texMat(paint(256,256,(c,w,h)=>{
 c.fillStyle='#d62727';c.fillRect(0,0,w,h)
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){
 c.fillStyle='#2b132986';c.fillRect(0,j*64-14,256,24)
 c.fillStyle='#ffddafbf';c.fillRect(0,j*64+12,256,3);c.transform(0,1,1,0,0,0)
 }
}))
const H=actor('H','161621','f0cd89',['1944a3','142576','2363c6']),F=actor('F',plaid,'2958a2',['f4610f','ff9b16','d0470a'],'ffce77',.966)
for(let j=0;j<4;j++)ball(F.body,white,0,.14+j*.146,.197,.018)
const M=actor('M','8e979e',brown,null,'dd8940',1.07),crew=[actor('M1','efce8f',brown,null,'ffd272'),actor('M2','87949a',navy,null,'ad6639')]
const folks=[actor('D','17b5be',navy,brun,'ffd173',.9),actor('villager','7546c0','e79b42',blond,'e58942'),actor('A','3c8f47',navy,silver),actor('E','e22a68',navy,jet,'ffcc7b',.85),actor('Q','ffb513',brown,brun,'c97149')]
const hand=(a,k)=>local(a.lim[k<0?0:1].elbow,0,-.237,0)
function person(a,x,z,yaw=0,mood='calm',o={}){
 let {root,body,rig,head,lim,specs,sh}=a
 let voice=track.find(l=>l.role===a.who&&t>=l.start&&t<l.end)
 let open=voice?Math.round(2.67*(voice.amp[Math.floor((t-voice.start)*30)]||0)):0
 const walk=o.walk??0,dist=o.d??0,run=o.run??0,sit=o.sit||0,step=TAU*dist/((1.533+.54*run)*a.scale),breath=sin(t*3.055+a.who.charCodeAt(0))
 at(root,x,o.y||0,z,yaw,0,0,a.scale)
 rig.position.set(0,.057*abs(sin(step))*walk+.082*run*walk*abs(sin(step))-.329*sit+.009*breath,0)
 body.position.y=.768
 body.rotation.set((o.lean||0)+.139*run*walk+.009*breath,o.spin||0,o.rock||0)
 head.rotation.set((o.nod||0)+.022*breath+(voice?.045*sin(10*t):0),(o.turn||0)+.031*sin(2.43*t),o.tilt||0,'YXZ')
 a.update(mood,open,((t+a.who.charCodeAt(0)*.244)%3.57<.109),o.look||0,a.who)
 sh.visible=!o.air;specs.visible=!o.bare
 for(let {k,arm,elbow,leg,knee} of lim){
 arm.position.set(k*.58,.579,0);arm.scale.y=1
 let w=walk*k*cos(step),up=walk*Math.max(0,-k*sin(step))
 leg.rotation.x=-(.592+.22*run)*w-.289*up-1.49*sit
 knee.rotation.x=(.469+run*.65)*up+1.49*sit
 let gesture=voice&&k===1?.32+.139*sin(8*t):0
 arm.rotation.set((.565+.33*run)*w-.054-.267*sit-gesture,0,k*(.055+.013*breath+gesture*.46))
 elbow.rotation.set(-.024-.535*run*walk-.4*gesture,0,0)
 }
 return a
}
function walk(a,x,z,yaw,d,mood='calm',o={}){return person(a,x,z,yaw,mood,{walk:1,d,...o})}
function lift(a,k,f,side=.25,bend=0){let {arm,elbow}=a.lim[k<0?0:1];arm.rotation.set(-f,0,k*side);elbow.rotation.x=-bend}
function reach(a,k,pt,w=1){
 if(w<=0)return
 let {arm,elbow}=a.lim[k<0?0:1],v=a.body.worldToLocal(pt.clone()).sub(arm.position)
 // Let the shoulder roll towards the grip before solving for elbow rotation.
 let roll=Math.min(.211,Math.max(0,v.length()-.516))*w
 if(roll>0){let shift=v.clone().setLength(roll);arm.position.add(shift);v.sub(shift)}
 arm.scale.y=1+w*Math.min(.23,Math.max(0,v.length()/.498-1))
 v.divideScalar(arm.scale.y)
 const down=V(0,-1,0),d=v.length(),axis=v.normalize(),r=.261,l=.237,f=Math.max(.029,Math.min(d,r+l-.0001))
 let perp=V(.32*k,-1,-.13);perp.addScaledVector(axis,-perp.dot(axis)).normalize()
 let m=(f*f+r*r-l*l)/(2*f),q=axis.clone().multiplyScalar(m).addScaledVector(perp,Math.sqrt(Math.max(0,r*r-m*m)))
 let qa=new T.Quaternion().setFromUnitVectors(down,q.clone().normalize()),qe=qa.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(down,axis.multiplyScalar(f).sub(q).normalize()))
 arm.quaternion.slerp(qa,w);elbow.quaternion.slerp(qe,w)
 if(w>.99)logIK.push([chapter.id,a.who,Math.max(0,d-r-l)])
}
function close(a,dist=2.006,angle=.166,dy=.035,y=-.026){
 let v=local(a.head,0,y,0),r=a.root.rotation.y+angle
 view(v,dist*sin(r),dy,dist*cos(r))
}
// Sets and lighting
import {mergeGeometries} from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
function bake(g){
 let buckets=new Map()
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert()
 g.traverse(m=>{
 if(!m.isMesh)return
 const a=buckets.get(m.material)||[]
 let ge=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 ge.applyMatrix4(inv.clone().multiply(m.matrixWorld));a.push(ge);buckets.set(m.material,a)
 })
 g.clear()
 for(let [color,geos] of buckets)mesh(g,mergeGeometries(geos),color,0,0,0)
 return g
}
function rnd(i){let s=sin(i*63.3299+264.25)*5728.72813;return s-Math.floor(s)}
function surface(col,mode=0){
 const tx=paint(512,512,(c,w,h)=>{
 c.fillStyle='#'+col;c.fillRect(0,0,w,h)
 if(mode){
 let m=mode===1?8:4
 for(let j=0;j<m;j++)for(let i=-1;i<=m;i++){
 let x=(i+(j%2)/2)*1024/m,y=j*512/m
 c.strokeStyle='#0b1b2930';c.lineWidth=4;c.strokeRect(x,y,1024/m,512/m)
 c.fillStyle=rnd(i+j*45)>.49?'#ffffff0c':'#20112512';c.fillRect(x,y,1024/m,512/m)
 }
 }
 for(let i=0;i<13000;i++){
 c.fillStyle=i%2?'#ffffff17':'#0b12211a';c.fillRect(512*rnd(i),512*rnd(i+52),mode===3?23:3,2)
 }
 });tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(5,4)
 return texMat(tx)
}
const brick=surface('ac6d53',1),cement=surface('9a9e9d',2),road=surface('464957'),boards=surface('b98054',3),grass=surface('77bb42'),paving=surface('b8b6ae',2)

sky=new T.HemisphereLight(0xfff7ec,0xbab2cc,1.75);stage.add(sky)
sun=new T.DirectionalLight(0xffe6bf,2.12);stage.add(sun,sun.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.1,far:39})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00038;sun.shadow.normalBias=.014
const rim=new T.DirectionalLight(0xfff9cf,1.566);rim.position.set(3,5,-6);stage.add(rim)
const lamp=light(stage,0xffb64e,0,0,0,0,8),flash=light(stage,0x498fff,0,0,0,0,5)
function tree(p,x,z,r=1){
 let g=G(p,x,0,z);g.scale.setScalar(r)
 cyl(g,brown,0,1.26,0,.095,2.52,.218)
 for(let i=0;i<6;i++)chunk(g,['417629','4fa933','7bbb30'][i%3],sin(i)*.56,2.44+i*.189,cos(i)*.56,.96,1,.93)
 pool(g,0,.014,0,3.52,2.1)
}
function garden(p,x,z){
 B(p,oak,x,.193,z,2,.392,.65,.035)
 for(let i=0;i<12;i++){
 let px=x-.84+i*.153,pz=z+.166*cos(32*i)
 chunk(p,i%2?'318240':'71b840',px,.515,pz,.241,.224,.212)
 if(i%3)ball(p,i%2?'fff99a':'ff6574',px,.695,pz,.092,.07,.092)
 }
}

// Sky, landscape and the single village model carried by the giant.
const C=c=>new T.Color(c),span=(a,b)=>cl((t-a)/(b-a))
const cloudTex=paint(2048,1024,(c,w,h)=>{
 for(let j=0;j<27;j++){
 let x=w*rnd(j),y=225+rnd(47+j)*270
 for(let i=0;i<11;i++){
 c.fillStyle='#fffcfb69';c.beginPath();c.ellipse(x+i*14,y+14*rnd(i*j),14+23*rnd(j+27*i),9+22*rnd(j+i),0,0,TAU);c.fill()
 }}
})
const colors={top:{value:C(0x1463ed)},bottom:{value:C(0xbdffff)},clouds:{value:cloudTex}}
const dome=mesh(stage,new T.SphereGeometry(378,60,40),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:colors,
 vertexShader:'varying vec3 v;varying vec2 tex;void main(){v=position;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`uniform vec3 top;uniform vec3 bottom;uniform sampler2D clouds;varying vec3 v;varying vec2 tex;
 void main(){float fy=normalize(v).y;float a=texture2D(clouds,tex).a;
 vec3 base=mix(bottom,top,smoothstep(-.18,.72,fy));gl_FragColor=vec4(mix(base,bottom*1.35,a*.88),1.);
 #include <colorspace_fragment>
 }`
}),0,0,0)
const world=G(stage),land=G(world),ridge=G(stage),island=G(land),settlement=G(land),quarry=G(land),upper=G(stage)
const cliff='685749',shale='5b5051',ridgeRock='796553',slate='3a4357',sand='dbb274'
function pine(p,x,y,z,s){
 let g=G(p,x,y,z);g.scale.setScalar(s)
 cyl(g,brown,0,.71,0,.157,1.42)
 for(let i=0;i<3;i++)mesh(g,new T.ConeGeometry(1.05-i*.163,1.852,7),['155944','207847','309154'][i],0,1.725+i*.631,0)
}
for(let i=0;i<53;i++){
 let a=i*2.39996,r=128+93*rnd(i+10),h=29+rnd(i*5)*73
 let g=G(ridge,r*sin(a),-65,r*cos(a))
 let base=mesh(g,new T.ConeGeometry(31+24*rnd(i),h,7),['406f79','45646f','537d83','375676'][i%4],0,h/2,0)
 if(h>74)mesh(g,new T.ConeGeometry(base.geometry.parameters.radius*.233,h*.237,7),'dbeffc',0,h*.884,0)
}
B(ridge,'254459',0,-55,0,490,3,490)
bake(ridge)
cyl(island,grass,0,-.392,0,21.388,.761,21.55)
cyl(island,cliff,0,-1.412,0,21.476,1.38,21.163)
for(let j=0;j<57;j++){
 let a=j*TAU/57,x=20.12*sin(a),z=20.12*cos(a)
 chunk(island,[shale,cliff,ridgeRock][j%3],x,-2.48,z,2.31,2.28,2.17)
 chunk(island,'609b2a',x,-.717,z,1.88,.719,1.443)
 if(j%2&&abs(x)>3.52)pine(island,x*.969,0,z*.962,.744+.339*rnd(j))
}
const walkMat=surface('dfc99f',2)
B(settlement,walkMat,0,-.072,1.39,5.652,.144,39.974)
B(settlement,paving,0,-.07,-7.388,35,.167,4.638)
B(settlement,walkMat,0,-.069,6.066,31,.154,3.485)
for(let i=-9;i<10;i++)for(let k of [-1,1])if(abs(i*2-6)>2&&abs(i*2+7)>2)
 B(settlement,'efddb3',2.822*k,.026,2*i,.173,.082,1.938)
function home(p,x,z,a,col,roof,kind=''){
 let g=G(p,x,0,z);g.rotation.y=a
 const shop=kind==='shop',school=kind==='school',w=school?9.63:5.381,h=school?5.789:3.898
 B(g,col,0,h/2,-2.262,w,h,4.524)
 for(let k of [-1,1]){
 B(g,white,k*(w/2-.086),h/2,.014,.205,h,.174)
 B(g,roof,k*(w*.25+.043),h+.383,-2.263,w*.57,.234,5.32).rotation.z=-k*.286
 B(g,roof,k*(w/2+.03),h/2,-2.25,.071,.204,4.61)
 }
 for(let k=0;k<9;k++)B(g,col,0,h+k*.099,-2.301,w*(1-k/9),.123,4.603)
 B(g,white,0,.206,.054,w,.412,.169)
 B(g,oak,0,1.253,.074,1.266,2.49,.157)
 B(g,'81bfe8',0,1.767,.159,.93,.996,.047)
 ball(g,yellow,.423,1.154,.17,.073)
 B(g,'ede3c8',0,.086,.304,1.827,.17,.676)
 for(let j=1;j<=(school?2:1);j++)for(let k of [-1,1])for(let b=0;b<=(school?1:0);b++){
 let px=k*(1.784+b*1.94),y=1.738+(j-1)*2.625
 B(g,white,px,y,.059,1.477,1.742,.189)
 B(g,'328dbd',px,y,.161,1.272,1.554,.047)
 B(g,white,px,y,.202,.067,1.517,.051)
 B(g,white,px,y+.11,.201,1.264,.07,.049)
 B(g,white,px,y-.897,.212,1.679,.122,.4)
 for(let q=0;q<3;q++)ball(g,k===1?red:yellow,px-.376+q*.34,y-.746,.327,.13,.111,.115)
 }
 if(shop){
 for(let i=0;i<12;i++)B(g,i%2?white:red,-2.413+.438*i,2.738,.586,.438,.094,1.307).rotation.x=.382
 plaque(g,'CỬA HÀNG',0,3.438,.132,3.153,.641,'#cc393a')
 }else if(kind==='36'){
 plaque(g,'36',.034,2.933,.161,1.266,.705,'#124a83','#fff59e')
 }else if(school){
 plaque(g,'TRƯỜNG HỌC',0,3.198,.164,4.084,.653,'#114693')
 B(g,white,0,6.23,-.173,2.07,1.803,1.463)
 cyl(g,navy,0,6.291,.643,.725,.191).rotation.x=R
 cyl(g,white,0,6.291,.754,.618,.036).rotation.x=R
 B(g,ink,0,6.514,.783,.071,.444,.019)
 B(g,ink,.132,6.212,.783,.343,.068,.02).rotation.z=-.451
 B(g,red,0,7.22,-.202,2.51,.228,1.94)
 }
 pool(g,0,.025,0,w*1.54,2.423)
}
home(settlement,4.3,-13.06,0,'ffcf71','c33929','school')
home(settlement,-4.838,-11.791,0,'67cdc6','1971bd','36')
home(settlement,-4.135,-2.575,R,'fca662','de422b','shop')
home(settlement,4.191,1.571,-R,'fdad59','af452e')
home(settlement,4.518,10.83,-R,'86d9de','3763aa')
home(settlement,-4.742,11.147,R,'ffc95f','d4462a')
home(settlement,-11.632,-.489,0,'faa99b','b13220')
home(settlement,-11.657,10.01,pi,'c1e085','529543')
const vacant=G(land)
home(vacant,12.44,8.86,pi,'ffe0ac','aa4434')
for(let k of [-1,1]){
 for(let [x,z,s] of [[3.73,3.423,1.15],[3.53,8.596,.864],[3.683,14.178,1.106],[7.342,4.561,1.091],[10.2,12.804,1.28],[16.7,4.872,1.175]]){
 tree(settlement,k*x,z,s)
 }
 for(let i=0;i<10;i++)B(settlement,cream,k*(4.282+i*.43),.393,15.19,.222,.804,.102)
 for(let j=0;j<2;j++)B(settlement,white,k*6.18,.255+j*.369,15.161,4.33,.086,.125)
 for(let j=0;j<4;j++)garden(settlement,k*(3.54+j*.231),[1.093,13.311,8.111,-5.09][j])
}
for(let j=0;j<63;j++){
 let x=3.16+13*rnd(j+407),z=-4.351+11.489*rnd(j+8);x*=j%2?1:-1
 if(z>4.11)continue
 for(let k of [-1,1])B(settlement,'588823',x+.025*k,.098,z,.043,.281,.051).rotation.z=k*.381
 ball(settlement,j%3?'fffde2':yellow,x,.242,z,.063,.059,.064)
}
for(let i=0;i<21;i++){
 let x=11.618+6.073*cos(i*.152-1.98),z=-6.833+6.535*sin(i*.152-1.98)
 if(z>-3.889||z>-5.65&&x>14.81)continue
 let h=1.314+4.13*rnd(i+117)
 chunk(quarry,i%2?'9c846a':'75614e',x,h*.146,z,2.79,h*.836,2.651)
}
B(quarry,'b7946d',11,.001,-6.76,12.1,.063,8.439)
for(let j=0;j<60;j++){
 const x=5.779+10*rnd(71+j),z=-9.716+7.008*rnd(96+j)
 if(abs(x-9.24)<1.21&&abs(z+6.09)<2.1)continue
 chunk(quarry,['665248','796c5f','bca68c'][j%3],x,.042,z,.14,.078,.115)
}
for(let k of [-1,1]){
 B(quarry,oak,6.097,.622,-9.914+k*.014,.102,1.233,.098)
 B(quarry,yellow,6.097,1.294,-9.91,2.361,.574,.084)
}
plaque(quarry,'MỎ ĐÁ',6.097,1.316,-9.853,2.225,.505,'#ffbf1f','#201924')
const boulder=G(quarry,9.452,.036,-6.731)
B(boulder,'81766b',0,.445,0,1.569,.89,1.368,.207)
for(let j=0;j<9;j++)chunk(boulder,j%2?'ad9884':'615a59',.74*cos(j*.698),.317,.574*sin(j*.698),.32,.391,.311)
for(let g of [island,settlement,quarry,vacant]){bake(g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}
const peb=item();chunk(peb,'62534c',0,.115,0,.287,.227,.236);chunk(peb,'8c7661',.121,.109,.057,.199,.133,.207)
const pebbles=Array.from({length:11},(_,i)=>{let a=item();chunk(a,i%2?'6a5852':'94775b',0,0,0,.064+.023*rnd(i),.058,.087);return a})
const apple=item()
for(let k of [-1,1])ball(apple,'e01a22',.056*k,0,0,.116,.146,.141)
cyl(apple,brown,.01,.145,0,.018,.104).rotation.z=-.27
ball(apple,'62c636',.078,.183,0,.085,.035,.044).rotation.z=.353
const specs=[],lensCol='4bc9fd'
function binoculars(){
 let a=item();specs.push(a)
 for(let k of [-1,1]){
 let g=G(a,k*.156,0,0);g.rotation.x=R
 cyl(g,navy,0,0,0,.122,.383,.081)
 for(let j of [-1,1])cyl(g,black,0,j*.166,0,j<0?.112:.134,.067)
 cyl(g,lensCol,0,.204,0,.107,.016)
 B(g,yellow,0,.105,0,.232,.034,.194)
 }
 B(a,slate,0,0,0,.208,.133,.14)
 return a
}
const binoc=binoculars(),binoc2=binoculars(),scope=item()
for(let i=-1;i<=1;i++)beam(scope,slate,V(.57*sin(i*2.094),.02,.57*cos(i*2.094)),V(0,1.45,0),.055)
const scopeTop=G(scope,0,1.445,0)
cyl(scopeTop,white,0,0,0,.168,1.432,.09);cyl(scopeTop,black,0,.671,0,.188,.103);cyl(scopeTop,lensCol,0,.743,0,.16,.033)
const truck=item(),tires=[]
B(truck,'272d34',0,.736,0,5,.439,2.062)
B(truck,'ffa510',1.678,1.354,0,1.721,1.413,2.13,.05)
B(truck,'234562',1.711,1.693,0,1.733,.688,2.143,.064)
B(truck,yellow,1.68,2.099,0,1.812,.169,2.182)
B(truck,'ce631f',-.841,1.337,0,3.243,1.12,2.176)
for(let k of [-1,1]){
 for(let j=0;j<6;j++)B(truck,yellow,-2.337+.556*j,1.36,k*1.102,.073,1.136,.041)
 for(let x of [-1.998,-.765,1.839]){
 let g=G(truck,x,.517,k*1.037)
 cyl(g,black,0,0,0,.518,.307).rotation.x=R
 cyl(g,steel,0,0,.155*k,.281,.081).rotation.x=R
 B(g,slate,0,0,.208*k,.355,.08,.02)
 tires.push(g)
 }
 B(truck,'!fffec6',2.557,1.09,k*.788,.033,.212,.394)
}
for(let i=0;i<10;i++)chunk(truck,i%2?'5f5e6a':'888190',-2.113+rnd(i)*2.483,1.883,.607*cos(i*3),.517,.373,.412)
pool(truck,0,.044,0,6.72,3.436)
const pick=item()
cyl(pick,'85401d',0,.17,0,.058,1.738)
cyl(pick,'bf7637',0,.093,0,.061,.362)
B(pick,steel,0,.992,0,.2,.222,.232,.034)
for(let k of [-1,1]){
 beam(pick,slate,V(0,.981,0),V(.423*k,.965,0),.148,.164)
 mesh(pick,new T.ConeGeometry(.113,.467,5),steel,.569*k,.866,0).rotation.z=-k*2.069
}
const dust=Array.from({length:19},(_,i)=>{const a=item();chunk(a,i%3?'c9aa7a':'796452',0,0,0,.061,.046,.052);return a})
function crumbs(x,y,z,age){
 for(let [i,p] of dust.entries()){
 const h=age-rnd(i)*.091,v=2.63+1.494*rnd(i+38)
 if(h<0||h>v/5)continue
 at(p,x+cos(i*2.4)*h*2.77,y+h*v-5*h*h,z+h*sin(i*2.4)*2.55,i*h,h,0,1.5*(1-h*5/v)**.4)
 }
}
const drill=item(),sliding=G(drill),bit=G(sliding)
world.add(drill)
for(let k of [-1,1]){
 B(drill,black,k*1.715,.596,0,1.183,1.119,4.15,.329)
 for(let j=0;j<5;j++)cyl(drill,gray,2.315*k,.58,1.546-.768*j,.306,.099).rotation.z=R
 B(drill,gold,k*.681,3.463,0,.284,6.626,.59)
 for(let j=0;j<6;j++)B(drill,black,k*.681,1.623+.85*j,0,.29,.286,.62)
 B(drill,'fc9613',k*1.372,1.482,0,1.122,.78,3.242)
}
B(drill,'ec8609',0,6.638,0,2.068,.521,.935)
B(drill,yellow,1.658,2.917,0,1.401,2.572,2.224)
B(drill,'204164',1.667,3.28,0,1.42,1.303,2.248)
B(drill,orange,1.68,3.277,1.17,.094,1.344,.064)
B(drill,'fa9f12',1.647,4.253,0,1.562,.213,2.491)
B(sliding,orange,0,3.717,.541,1.572,1.266,1.513)
for(let i=0;i<4;i++)B(sliding,black,-.572+.381*i,3.694,1.312,.18,.919,.03).rotation.z=-.233
cyl(sliding,gray,0,4.85,.641,.273,1.491)
cyl(bit,slate,0,1.872,.685,.33,2.706)
mesh(bit,new T.ConeGeometry(.351,.892,12),steel,0,.207,.685).rotation.x=pi
for(let j=0;j<30;j++)B(bit,steel,.324*sin(j*.733),.51+j*.085,.685+.324*cos(j*.733),.386,.111,.129,.019).rotation.set(-.139,j*.733,-.29)
for(let o of bit.children)o.position.z-=.685
bit.position.z=.685
const fiss=item(),rifts=[]
let last=V(0,0,0)
for(let i=0;i<16;i++){
 let tip=V(rnd(i)*.784-.43,0,-i*.741-.41)
 let r=beam(fiss,'251525',last,tip,.114,.125);rifts.push(r);last=tip
}

// Wildlife. Anchors use the moving head joint even on the smallest creature.
const animals=[]
function animal(id,hp){
 let g=item(),head=G(g),legs=[],wings=[]
 let a={id,hp,g,head,legs,wings};animals.push(a)
 const eye=(x,y,z)=>{for(let k of [-1,1])B(head,black,k*x,y,z,.054,.073,.044)}
 if(id==='bug'){
 head.position.set(0,.335,.127)
 ball(head,'131322',0,0,0,.095,.091,.094)
 ball(g,black,0,.353,-.012,.081,.09,.122)
 ball(g,'282535',0,.387,-.196,.064,.067,.159).rotation.x=.255
 for(let i=0;i<3;i++)cyl(g,'ffd872',0,.365+.013*i,-.117-.055*i,.066,.017).rotation.x=1.83
 const wing=new T.MeshStandardMaterial({color:0x9adffa,transparent:true,opacity:.64,roughness:.23,depthWrite:false})
 for(let k of [-1,1]){
 ball(head,'f8f3dc',.061*k,.012,.045,.043,.045,.04)
 ball(head,black,.066*k,.015,.077,.023)
 tube(head,black,[[.024*k,.053,.033],[.085*k,.124,.128],[.108*k,.124,.154]],.008)
 let w=G(g,.035*k,.427,-.011);wings.push(w)
 ball(w,wing,.112*k,.093,-.148,.084,.038,.224).rotation.set(.454,-k*.567,0)
 beam(w,'bde4fc',V(),V(.209*k,.179,-.284),.007)
 for(let i=0;i<3;i++){
 let l=G(g,0,.32,.026-.07*i);legs.push(l)
 const joint=V(.135*k,-.086,(1-i)*.074)
 beam(l,black,V(),joint,.017);beam(l,black,joint,V(k*.21,-.314,(1-i)*.176),.013)
 }
 }
 beam(head,black,V(0,-.033,.059),V(0,-.314,.206),.026)
 mesh(head,new T.ConeGeometry(.014,.072,6),black,0,-.316,.206).rotation.x=pi-.45
 
}else if(id==='cow'){
 B(g,white,0,.779,0,.789,.792,1.536,.057)
 for(let k of [-1,1]){
 B(g,black,k*.384,.853,.391,.027,.462,.364)
 B(g,black,k*.384,.646,-.421,.028,.522,.539)
 B(g,black,k*.383,1.041,-.183,.032,.264,.285)
 B(head,black,k*.332,.154,.01,.197,.165,.185).rotation.z=k*.363
 cyl(head,'d7bb8b',k*.224,.342,0,.024,.197,.083)
 for(let z of [-.532,.551]){
 let l=G(g,k*.238,.49,z)
 B(l,white,0,-.194,0,.225,.411,.224)
 B(l,black,0,-.415,0,.227,.135,.227);legs.push(l)
 }
 }
 head.position.set(0,.999,.874);B(head,white,0,0,0,.651,.601,.569,.033)
 B(head,'ef9e93',0,-.134,.309,.573,.263,.194,.036)
 for(let k of [-1,1])B(head,black,k*.162,-.139,.414,.078,.044,.016)
 eye(.17,.064,.289)
 B(g,brown,0,.699,-.801,.052,.724,.06)
 }else{
 let bird=id==='bird',co=bird?'4287d9':white
 B(g,co,0,.315,0,.363,.337,.442,.03)
 head.position.set(0,.51,.183)
 B(head,co,0,0,0,.329,.333,.316,.028)
 B(head,yellow,0,-.031,.189,.217,.076,.137)
 if(!bird){
 B(head,red,0,.187,0,.113,.146,.236,.014)
 B(head,red,0,-.133,.161,.086,.126,.071)
 }
 eye(.098,.048,.154)
 for(let k of [-1,1]){
 let w=G(g,.171*k,.407,0);B(w,bird?navy:'e8ebf1',k*(bird?.249:.055),0,0,bird?.537:.141,bird?.097:.221,.262,.029);wings.push(w)
 let l=G(g,k*.092,.192,0);B(l,yellow,0,-.082,0,.057,.179,.048);B(l,yellow,0,-.171,.034,.095,.045,.143);legs.push(l)
 }
 }
 if(id!=='bug')pool(g,0,.009,0,.783,1.062)
 return a
}
const hen=animal('hen',10),cow=animal('cow',200),bug=animal('bug',1),birds=[animal('bird',8),animal('bird',8),animal('bird',8)]
const wall=item()
B(wall,brick,0,.373,0,4.22,.746,.919)
B(wall,cement,0,.789,0,4.36,.105,1.03)
const peak=G(upper)
mesh(peak,new T.ConeGeometry(21,47,9),ridgeRock,0,-8,0)
mesh(peak,new T.ConeGeometry(6,13.4,9),'f5fbff',0,8.91,0)
for(let i=0;i<43;i++){
 const y=-12+17*rnd(i),r=(15.55-y)*.433,a=2.399*i
 pine(peak,r*cos(a),y,r*sin(a),1.211+.42*rnd(112+i))
}
bake(peak)
// The giant's root also carries every village building. Its face is below the rim.
const giant=G(world),torso=G(giant),mountHead=G(giant,0,-6.56,17.24),chin=G(mountHead,0,-2.1,.48)
const shoulders=[],hips=[],irises=[],brows=[],debris=[]
const granite='4c4450',basalt='282536',rockHi='867061',moss='527337'
function slab(p,x,y,z,w,h,d,c=granite,r=.43){
 return B(p,c,x,y,z,w,h,d,r)
}
slab(torso,0,-8,-.312,33,14,29,granite,3)
slab(torso,0,-14,-1,22,10,18,shale,2.8)
for(let i=0;i<34;i++){
 const a=i*TAU/34
 chunk(torso,[granite,shale,ridgeRock][i%3],16*sin(a),-6.859,13*cos(a),4.3,5.5,4.084)
}
for(let j=0;j<7;j++)slab(torso,0,-12.16-j*.874,9.23,17-j,.729,3.902,j%2?slate:granite,.21)
slab(mountHead,0,0,0,15.213,9.8,10.184,granite,1.65)
slab(mountHead,0,.433,4.548,12.964,4.531,1.844,basalt,.612)
slab(mountHead,0,-1.032,5.479,2.012,3.679,2.483,rockHi,.561)
slab(chin,0,-.855,4.577,11.842,1.671,2.275,basalt,.413)
slab(chin,0,-1.994,3.88,12.663,2.131,3.55,shale,.577)
for(let i=-3;i<=3;i++)slab(chin,i*1.344,-1.13,5.247,1.012,.591,.684,rockHi,.106)
for(let k of [-1,1]){
 let arm=G(giant,k*16.055,-6,7.149),hip=G(giant,k*7.833,-16.417,-6.541)
 shoulders.push(arm);hips.push(hip)
 slab(arm,k*2.842,-5,0,9.221,15,10.781,granite,1.427)
 slab(arm,k*3.645,-15,2.557,8.957,11,10,shale,1.54).rotation.x=-.312
 slab(arm,k*3.645,-20.24,5.723,9,6.37,8.668,granite,1.44)
 for(let i=0;i<4;i++)slab(arm,k*(.642+i*1.905),-21.26,9.593,1.776,4.335,2.329,rockHi,.502)
 for(let j=0;j<12;j++){
 let x=k*(1.867+5*rnd(j+13)),y=.277+1.392*rnd(j+1),z=7.09*rnd(j+2)-3
 chunk(arm,j%2?moss:ridgeRock,x,y,z,3.081,2.11,2.58)
 if(j%3===0)pine(arm,x,y+1,z,1.637)
 }
 for(let j=0;j<6;j++)chunk(arm,j%2?granite:slate,k*7.172,-3-j*2.981,2.288,2.738,3,3.688)
 slab(hip,0,-4.5,-1,10,13.6,11.557,granite,1.507).rotation.x=.217
 slab(hip,0,-9.2,-1.1,10.269,8.8,12.166,shale,1.923)
 slab(hip,0,-9.633,-9.933,9.189,7.75,17.353,granite,1.473)
 slab(hip,0,-9.437,-18.273,10.094,8.022,6.489,rockHi,1.629)
 const iris=G(mountHead,k*3.536,.387,5.626);irises.push(iris)
 slab(iris,0,0,0,4.247,2.546,.729,'fff4c6',.544)
 slab(iris,-k*.314,0,.397,1.516,2.237,.314,'261e20',.312)
 slab(iris,-k*.544,.462,.594,.477,.478,.183,'!ffffff',.078)
 slab(mountHead,k*3.686,-.977,5.447,3.938,.351,.621,'ad6049',.151)
 let brow=slab(mountHead,k*3.843,1.993,5.467,6.449,1.736,2.026,rockHi,.355);brows.push(brow)
 slab(mountHead,k*6.57,-.962,4.584,2.47,4.813,3.255,shale,.793)
 for(let j=0;j<2;j++){
 let horn=mesh(mountHead,new T.ConeGeometry(1.578-.276*j,3.438-j,6),ridgeRock,k*(6.63+j*1.142),4.34-j*1.37,1.725-j*1.534)
 horn.rotation.z=-k*(.709+j*.224)
 }
 bake(arm);bake(hip)
}
for(let j=0;j<14;j++){
 let x=(rnd(j+1)-.5)*13.9,z=rnd(j+21)*6
 chunk(mountHead,j%2?moss:ridgeRock,x,4.582,z,2.74,1.169,1.886)
 if(j%3===2)pine(mountHead,x,5,z,1.11)
}
bake(torso)
for(let j=0;j<63;j++){
 let g=item()
 if(j%8===0)pine(g,0,0,0,1.312)
 else chunk(g,j%3?ridgeRock:moss,0,0,0,.74+rnd(j),.88+rnd(12+j),1.589)
 debris.push(g)
}
const ground=item(),fingers=[],palm=item(),movingArm=item(),elbowRock=G(movingArm)
cyl(ground,grass,0,-1,0,138,2)
pool(ground,0,.081,0,83,68,0x231729,1)
for(let j=0;j<149;j++){
 let x=(rnd(344+j)-.5)*161,z=(rnd(1122+j)-.604)*123
 if(Math.abs(x)<49&&Math.abs(z)<40)continue
 pine(ground,x,0,z,1.164+rnd(77+j)*1.211)
 chunk(ground,cliff,x,0,z,1.12,1.63,1.859)
}
bake(ground)
const armBones=[0,1].map((i)=>{
 const a=G(movingArm)
 slab(a,0,0,0,8.151,1,8.445,i?granite:shale,.467)
 for(let k=0;k<9;k++){
 const c=chunk(a,k%3?rockHi:moss,3.528*cos(2.39*k),rnd(k+66)*.84-.42,3.511*sin(2.39*k),1.637,.144,1.683)
 c.rotation.set(0,k,0)
 }
 bake(a)
 return a
})
slab(elbowRock,0,0,0,9.633,8.469,9.624,granite,1.717)
slab(palm,0,0,0,10.768,4.566,13.992,shale,1.299)
slab(palm,1.412,1.075,0,8.731,3.612,13.111,granite,1.052)
for(let j=0;j<4;j++){
 let z=-4.91+j*3.261,g=G(palm,-4.115,-.114,z),l=[6.378,8.635,8.083,6.871][j]
 slab(g,-l*.257,0,0,l*.624,3.216,2.974,granite,.697)
 slab(g,-l*.809,-.158,0,l*.636,3.042,2.903,rockHi,.718)
 slab(g,-l*.938,1.168,0,2.631,.648,2.373,'b19477',.305)
 chunk(g,moss,-1.432,1.509,.074,1.836,.78,1.313)
 fingers.push(g)
}
slab(palm,-1.913,-.862,7.726,7.572,3.26,3.632,granite,.712).rotation.y=.501
for(let j=0;j<21;j++){
 const x=rnd(885+j)*7.315-3.74,z=rnd(953+j)*10.376-4.923
 chunk(palm,j%3?moss:ridgeRock,x,2.206,z,1.993,1,1.931)
 if(j%5===0)pine(palm,x,2.743,z,.928)
}
palm.traverse(o=>{if(o.isMesh)o.castShadow=true})
const cloudShade=pool(stage,0,.095,0,23,25,0x120d24,.77)
parts.push(cloudShade)
const rubble=Array.from({length:59},(_,j)=>{
 let b=item()
 B(b,[brick,paper,'d45538','ebb785','6fbced',oak][j%6],0,0,0,.35+rnd(j+29)*1.411,.196+.987*rnd(j),.322+rnd(j+67)*.752,.067)
 return b
})
function destruction(){
 if(t<105.669)return
 for(const [i,g] of rubble.entries()){
 const dt=t-105.669,a=i*2.399,d=1.412+rnd(i)*2.657,vy=.53+rnd(71+i)*6.63,y0=.876+rnd(i+83)*3.27
 const fall=(vy+Math.sqrt(vy*vy+19.62*y0))/9.81,f=Math.min(fall,dt)
 const bounce=cl((dt-fall)*3.227)
 at(g,12.44+d*sin(a)*(f+.311),.252+y0+vy*f-4.905*f*f+.233*sin(pi*bounce),10.496+d*cos(a)*(f+.343),i+f*2,3.746*f+a,2*f+bounce)
 }
}
function armRig(height){
 const raise=pulse(101.642,104.027,157.443,161.027),swipe=pulse(104.055,106.091,106.633,109.363)
 const over=pulse(106.814,111.703,155.019,158.736),drop=pulse(143.2,150.201,155.319,157.637)
 const tick=sin(19.635*t)*pulse(106.51,111,134,134.33)
 const high=18.726-drop*6.091+.131*tick
 let p=V(20.069,-height+3.029,13.761)
 p.y-=6.78*ramp(159.07,163.19)
 p.lerp(V(25.429,11.737,13.822),raise)
 p.lerp(V(21.532,3.017,10.251),swipe)
 p.lerp(V(16.853+2.52*(1-ramp(111,136)),high,-4.987),over)
 at(palm,p.x,p.y,p.z,1.572*(1-raise)+.103*swipe,0,(1-raise)*.228+.132*swipe+.127*over*(1-drop))
 for(let i=0;i<4;i++)fingers[i].rotation.z=.147*(1-drop)+.036*sin(t*2+i)+.165*swipe
 on(movingArm)
 let elbow=V(25.251+9.47*raise,-15.511+18.933*raise,12.713-12.579*over)
 elbowRock.position.copy(elbow)
 let joints=[V(14.7,-8.27,5.323),elbow,local(palm,3.651,0,0)]
 for(let j=0;j<2;j++){
 let a=armBones[j],v=joints[j+1].clone().sub(joints[j])
 a.position.copy(joints[j]).addScaledVector(v,.5)
 a.scale.y=v.length()+1.786
 a.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
 }
 if(raise>.7){at(cloudShade,p.x-4,.101,p.z,-.15,-R);cloudShade.material.opacity=.314+.459*drop}
 destruction()
}
function titan(){
 quarryOn()
 const liftUp=pulse(89.01,99.218,157.83,163.233),height=10.733+19.396*liftUp
 at(ground,0,-height,0)
 giant.visible=true
 shoulders[1].visible=false
 shoulders[0].position.y=-height+23.24-3.81*(1-liftUp)-16.622*ramp(159.3,163.041)
 shoulders[0].rotation.set(-.385*(1-liftUp),0,-.318*(1-liftUp))
 let appear=pulse(91.85,97.526,157.278,162.57),ache=pulse(99.325,102.556,150.05,155.872)
 let jolt=(.5+.5*cos(TAU*(t-71.6)/.32))*pulse(95.278,100.413,134.082,134.573)
 const yawn=pulse(156.114,157.8,158.46,159.895)
 mountHead.position.set(0,-16.672+10.338*appear+9.31*ramp(159.156,163.187)+.211*jolt,15.226+5.383*appear+5.982*ramp(159.13,163.017))
 mountHead.rotation.set(.072+.158*ache+.046*jolt-.39*yawn,.428*ache,-.1*ache+.033*jolt)
 chin.position.y=-2.133-2.226*yawn-.622*ache-.182*jolt
 for(let i=0;i<2;i++){
 let k=2*i-1
 const open=pulse(96.331,98.775,156.05,157.658)*(1-.358*ache-.339*jolt)
 irises[i].scale.y=Math.max(.071,open)
 irises[i].rotation.z=-k*.249*ache
 brows[i].rotation.z=-k*(.083+.286*ache+.063*jolt)
 brows[i].position.y=2.273-.606*ache+.142*sin(3*t)
 }
 for(let [i,g] of debris.entries()){
 let a=i*2.399,age=t-89.565-7.252*rnd(i+4)
 if(age<0||age>3.612)continue
 let y=-1+age*(2.914+rnd(91+i)*2)-5.563*age*age
 at(g,(20.77+age*3.122)*sin(a),y,(21.3+age*4.59)*cos(a),age*i*.162,age*1.395,age*.527)
 }
 armRig(height)
}
// Direction in seconds and metres
let wideBoss,roll,bar,zoomGlass,hud,quake,shadow,blinkState
function town(){world.visible=true;giant.visible=false;world.position.set(0,0,0);world.rotation.set(0,0,0);at(drill,13.311,.036,-5.741);sliding.position.y=1.164;bit.rotation.y=0;kill.position.y=.185;lever.rotation.x=-.681}
function first(){
 town()
 const d=Math.min(8.06,3.129*u),z=-4.46+d+1.08*a2(2.51,3.292),fall=a2(2.46,3.233),sit=a2(4.124,5.169)
 at(peb,.163,0,3.623)
 walk(H,.149,z,0,d,u<2.44?'smile':u<3.118?'shock':u<5.793?'cry':'confused',{run:1-fall,walk:1-fall,lean:.031,turn:.19*sit,nod:.258*bt(5,5.33,6.13,6.6)-.546*a2(6.195,6.774),air:u>2.833&&u<4.761})
 H.rig.rotation.x=R*(fall-sit)
 H.rig.position.y+=.359*(fall-sit)-.696*sit+.224*arc(2.367,3.229)
 for(let k of [-1,1]){
 let {leg,knee}=H.lim[k<0?0:1]
 leg.rotation.x-=1.449*sit;knee.rotation.x=.479*arc(2.396,3.529)+.089*sit
 if(u>2.417)lift(H,k,2.824*bt(2.416,3.097,3.878,5.089)+.831*sit,.558*fall-.472*sit)
 }
 reach(H,1,local(H.lim[1].knee,0,.053+.075*sin(t*14),.046),sit)
 if(u<2.122)aim(1.449-.763*a2(.14,1.98),1.424,z+4.359,.138,1.301,z,50)
 else if(u<2.727)aim(1.38,.351,4.527,.204,.386,3.492,54)
 else if(u<3.266)aim(1.937,1.456,7.69,.159,1.245-.545*fall,4.431,52)
 else if(u<4.455)view(local(H.head),.907,.731,2.009,52)
 else aim(.891,1.196,z+3.272,.218,.965,z+.367,51)
 quake=.053*pulse(3.212,3.236,3.3,3.513)
}
function healing(){
 town()
 if(u<4.031){
 let take=a2(.088,1.143),bite=bt(1.413,2.208,2.535,3.084)
 person(H,.12,4.712,.111-.517*(1-take),u>2.353?'smile':'calm',{turn:.326*(1-take),nod:.322-.274*bite-.65*a2(2.537,3.071)})
 let v=local(H.body,.577,.39,-.39).lerp(local(H.body,.464,.586,.458),take).lerp(local(H.head,0,-.158,.381),bite)
 at(apple,...v.toArray(),.23,0,-.124,.985-.964*a2(2.18,2.586))
 reach(H,1,v.clone().add(V(.131,-.085,-.096)),1-a2(2.543,3.52))
 if(u<1.015)aim(1.556,1.597,3.563,.246,1.316,4.661,58)
 else close(H,2.395+.171*a2(2.335,3.13),.308,.129)
 }else if(u<5.834){
 let x=(u-4.96)*1.779
 at(hen.g,x,.013,5.637,R-.258)
 hen.legs.forEach((l,i)=>l.rotation.x=.645*cos(18*u+i*pi))
 hen.wings.forEach((w,i)=>w.rotation.z=.68*cos(22*u+i*pi))
 hen.head.position.y=.515+.042*sin(17*u)
 aim(x+.656,.633,7.659,x,.469,5.631,44)
 }else if(u<7.973){
 at(cow.g,-4.726,.009,3.251,.914)
 cow.head.rotation.x=.476+.318*sin(t*6)
 cow.head.position.y=.712+.124*sin(t*6)
 aim(-4.313,1.356,7.377,-4.318,1.026,3.645,53)
 }else{
 person(H,0,4.46,0,'confused',{turn:.341,nod:.42})
 lift(H,1,1.504,.068)
 const a=hand(H,1),swat=a2(9.137,9.715)
 lift(H,-1,1.194+.652*swat,.216-1.335*swat)
 let v=a.clone().add(V(-.282+.457*a2(7.879,9.487)+swat*.5,.33+.034*sin(t*13)+.443*swat,.144))
 buzz(v,1.429)
 if(u<9.126)view(v,-.052,.163,.926-.254*a2(7.9,9.11),52)
 else aim(.816,1.844,7.343,.159,1.503,4.823,56)
 }
}
function buzz(v,yaw,size=.293){
 at(bug.g,...v.toArray(),yaw,0,0,size)
 bug.wings.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.14+.636*sin(82*t)))
 bug.legs.forEach((m,i)=>m.rotation.x=.049*sin(t*14+i))
}
function drive(x,z){
 at(truck,x,.028,z)
 tires.forEach(w=>w.rotation.z=-x/.511)
}
function crowd(f=1){
 for(let [i,p] of folks.entries()){
 let x=[-3.414,-1.89,1.621,3.66,-4.78][i],z=[-8.21,-7.94,-8.31,-7.592,-6.083][i]
 walk(p,x,z,.36*sin(i*3.471),t*(1-f),f>.4?'shock':'smile',{walk:1-f,nod:-.624*f,turn:.383*sin(t*.54+i)*f})
 }
}
function school(){
 town()
 let d=Math.min(u,3.785)*1.18,z=3.667-d,f=a2(2.972,3.978),shock=bt(1.16,1.822,2.713,3.215)
 walk(H,.821,z,pi,d,f>.226?'shock':'smile',{walk:1-f,nod:-.907*f,turn:.268*(1-f)})
 walk(F,-.878,z-.209,pi,d,f>.365?'confused':'smile',{walk:1-f,nod:-.839*f,turn:-.265})
 if(u<3.065)drive(-10.263+u*5.645,-3.721)
 quake=shock*.047
 if(u<1.18)aim(-.862,1.542,z-4.841,0,1.31,z,55)
 else if(u<2.69)aim(2.399,1.209,z+3.668,0,1.54,-2.972,64)
 else if(u<5.884){
 let tilt=a2(3.444,5.945)
 aim(.382,.931,z-4.421,0,1.455+tilt*6.375,z,63)
 bar=-.081+.408*a2(3.196,4.761)
 }else if(u<7.52){
 H.root.visible=F.root.visible=false
 crowd(a2(5.89,6.486));aim(.629,1.184,-2.187,.21,1.757,-8.033,65);bar=.121
 }else{
 aim(.371,.416,5.736,0,2.321,-3.214,69)
 crowd();bar=.209
 }
}
function search(){
 town()
 person(F,.878,-1.468,-.379,'confused',{turn:.832*sin(2*u),nod:-.471+.129*sin(t*2)})
 person(H,-.875,-1.478,.267,'confused',{nod:-.385-.12*sin(2.31*u),turn:.26*sin(1.94*u)})
 let f=bt(.292,1.017,4.743,5.393)
 let pt=local(H.body,-.587,.403,-.254).lerp(local(H.head,0,0,.475),a2(.295,1.166)).lerp(local(H.body,-.407,.13,.418),a2(4.557,5.119))
 at(binoc,...pt.toArray(),.267+.26*sin(1.94*u),-.421*f)
 for(let k of [-1,1])reach(H,k,local(binoc,k*.232,-.041,0),k<0?1:bt(.797,1.131,4.75,5.278))
 if(u<1.472)close(F,2.421,.172,-.108)
 else if(u<2.732)close(H,2.644,.211,.232)
 else if(u<4.912){
 H.root.visible=F.root.visible=binoc.visible=false
 zoomGlass=true
 aim(0,5.06,1.049,-6.84+13.78*a2(2.69,5.093),11.985,-6.29,42)
 }else if(u<7.955){
 H.root.visible=binoc.visible=false
 at(wall,1.302,.01,-4.781)
 let v=a2(5.023,6.401)
 walk(F,1.198,-3.516-1.249*v,.116-2.128*v,1.34*v,'confused',{y:v*.825+.392*arc(5.01,6.444),turn:.775*sin(t*3),nod:-.512,walk:1-v})
 lift(F,1,1.33+.889*v,.399)
 aim(1.797-2.58*v,1.532,1.018-v*1.419,1.134,1.364+.616*v,-4.484,58)

 }else{aim(.241,1.11,3.073,0,1.431,-1.467,61);bar=.117}
}
const minePos=[8.336,-6.131]
function worker(a,x,z,hit,low=false){
 const swing=pulse(hit-1.37,hit-.549,hit-.371,hit-.24),strike=pulse(hit-.382,hit,hit+.171,hit+.982)
 person(a,x,z,1.214,hit>t?'stern':'confused',{y:.033,nod:.16+.292*strike,lean:.074+.422*strike-.206*swing,sit:low?.719*strike:0})
 // Swing a solid shaft about the grip; the outer pick point comes to rest on the impact plane.
 let theta=.71-.821*swing+(low?1.046:.627)*strike
 let pos=V(x+.541+.097*strike-.192*swing,1.238+.397*swing+(low?-.293:.241)*strike,z-.123)
 at(pick,...pos.toArray(),-.142,0,-theta)
 for(let k of [-1,1])reach(a,k,local(pick,0,k*.228-.047,0))
 if(t>=hit&&t<hit+.769)crumbs(x+(low?1.241:1.536),low?.065:.923,z-.023,t-hit)
 quake=.037*pulse(hit-.011,hit+.003,hit+.092,hit+.319)
}
function miner(){
 town()
 const time=t<43.682?events[2][0]:events[3][0]
 worker(M,...minePos,time)
 walk(F,4.56+.974*a2(0,1.783),-4.848,.993,a2(0,1.79),'confused',{walk:1-a2(1.48,1.855),nod:-.415})
 walk(H,5.176+1.04*a2(0,1.41),-4.06,.622,a2(0,1.41),'shock',{turn:.614*sin(t*2),nod:-.662*a2(3.514,4.293)})
 bar=.124
 if(u<1.434)aim(7.563,2.361,-1.277,6.791,1.36,-5.326,89)
 else if(u<3.279)aim(9.983,1.384,-3.109,8.713,1.481,-6.322,63)
 else if(u<4.491)aim(10.302,1.241,-4.85,9.294,1.125,-6.625,59)
 else if(u<5.679)close(H,2.631,.127,-.401)
 else if(u<7.237)aim(7.553,1.733,-2.771,8.912,1.524,-6.441,55)
 else if(u<8.784)aim(9.949,1.434,-4.346,9.759,1.384,-6.319,61)
 else aim(7.21,.581,-3.48,8.827,2.226,-6.469,68)
}
function test(){
 town()
 let clock=u;u*=1.426
 if(u<3.055){
 person(M,8.172,-5.739,-.715,'confused',{turn:-.412})
 let d=cl(u/1.676)*3.235
 walk(H,3.703+d,-5.847+.74*a2(.05,1.16),1.762,d,'shock',{run:1-a2(1.09,1.669),walk:1-a2(1.17,1.77)})
 lift(H,-1,1.994*bt(.051,.567,1.562,1.994),.218+.167*sin(13*t))
 let p=V(7.751,1.325,-5.386).lerp(V(7.376,1.305,-5.004),a2(1.811,2.647))
 at(pick,...p.toArray(),0,0,.118)
 reach(M,-1,p,1-a2(2.097,2.679));reach(H,1,p,a2(1.391,2.124))
 aim(5.101+d*.712,1.387,-1.916,4.442+d*.934,1.433,-5.26,69)
 }else{
 u=clock
 const step=bt(4.855,5.062,5.937,6.163),dash=a2(4.841,6.087)
 const x=6.67+1.71*dash,z=-4.01-.044*dash
 person(F,5.09+1.65*dash,-4.66,.741,'shock',{turn:.258,nod:.125-.646*bt(4.333,4.61,5.087,5.31)})
 if(step>0){
 walk(H,x,z,1.417,1.71*dash,'stern',{run:step})
 let p=hand(H,1)
 at(pick,...p.toArray(),0,0,-.19-.229*sin(10*t))
 }else worker(H,x,z,t<53.25?events[4][0]:events[5][0],true)
 if(u<7.745)aim(x+1.633,.859,-1.862,x+.592,1.31,z,77)
 else{
 H.head.rotation.y=-1.63;H.body.rotation.y=-1.51;pick.rotation.z=.225
 aim(7.432,1.476,-1.332,7.545,1.513,-4.159,78)
 }
 }
 bar=.107
}
function listen(){
 town()
 let kneel=a2(.52,1.976)
 let down=a2(.013,.699)
 at(pick,7.885-.673*down,.958-.821*down,-3.317,0,1.57*down,.27+.91*down)
 person(H,7.469,-4.245,0,u>5?'shock':'confused',{sit:kneel,lean:.068*kneel,nod:.114,rock:-.242*kneel,tilt:-1.224*kneel,y:-.386*kneel})
 H.body.rotation.z=-1.565*kneel
 H.head.rotation.z=.188*kneel
 H.rig.position.y+=.262*kneel
 person(F,9.425,-4.94,-.712,u>5?'shock':'confused',{nod:.294,lean:.734*a2(3.779,5.091),sit:.88*a2(3.679,5.238)})
 let pulseA=0
 for(let a of beats)pulseA+=pulse(a,a+.062,a+.083,a+.214)
 for(let [i,p] of pebbles.entries())at(p,8.754+.65*sin(2.4*i),.104+.076*pulseA*(.5+rnd(i)), -3.956+.362*cos(i*3.403),i,.488*pulseA)
 if(u<1.971)aim(8.775,1.251,-1.728,8.361,1.178,-4.662,77)
 else if(u<4.256)view(local(H.head),.312,.18,1.701,58)
 else if(u<6.329)aim(8.915,.309,-2.822,8.736,.215,-3.975,54)
 else if(u<8.131)close(F,2.121,.216,-.173)
 else view(local(H.head),.129,.222,1.569,55)
 quake=.022*pulseA
}
const beats=Array.from({length:14},(_,i)=>59.897+Math.floor(i/2)*1.047+(i%2)*.223)
function drilling(){
 town()
 let d=cl((u-.269)/5.956)*7.502
 walk(H,4.063+d,-3.374,1.983,d,'fear',{run:1,turn:-.682,walk:1-a2(5.41,6.2)})
 for(let k of [-1,1])lift(H,k,2.612+.23*sin(t*14),.761+.333*k*sin(t*14))
 let go=a2(2.831,5.289)
 sliding.position.y=1.164-1.582*go
 bit.rotation.y=56*u*go
 crew.forEach((a,i)=>{person(a,11.211+i*4.38,-4.479,i?-1.098:.924,u>6?'shock':'calm',{nod:.287});lift(a,i?-1:1,1.047)})
 quake=.049*go;bar=.12
 if(u<.53)aim(9.632,2.066,2.101,12.937,2.681,-5.268,62)
 else if(u<2.637)close(H,2.34,-.483,-.128)
 else if(u<4.424)aim(11.135,2.32,-1.317,13.249,2.89,-5.743,77)
 else if(u<7.033){
 let age=(t-71.6)%.32
 if(t>=71.6)crumbs(13.313,.046,-4.911,age)
 aim(13.916,1.014,-1.367,13.199,1.52,-5.001,57)
 }else if(u<8.804){
 let f=a2(7.112,8.899)
 for(let [i,b] of birds.entries()){
 at(b.g,-3.961+f*(2.522+i*.653),3.742+f*(1.4+i*.583),3.36+i*.296,i%2?1.689:.72)
 b.wings.forEach((w,j)=>w.rotation.z=sin(22*t+j*pi)*.919)
 }
 aim(-.275,2.995,7.84,-3.74+f*2.01,3.828+f*1.156,3.33,54)
 }else{
 at(fiss,0,.031,3.96);rifts.forEach((r,i)=>r.visible=i<3+(u-8.84)*6)
 aim(.017,2.32,6.972,0,.11,-1.662,58)
 crowd()
 }
}
// Loose objects move in the same downslope direction in the school and the street.
const rail=item(),classroom=item(),desks=[],cars=[],can=item()
for(let i=-5;i<=5;i++){
 B(rail,oak,.731*i,.621,0,.124,1.268,.125,.023)
 B(rail,cream,.731*i,1.262,0,.151,.112,.14)
}
for(let j of [.526,1.087])B(rail,wood,0,j,0,7.543,.159,.169)
B(classroom,boards,0,-.121,0,13,.246,12)
B(classroom,'ffcb86',0,2.632,-4,13,5.332,.21)
B(classroom,oak,0,2.125,-3.81,5.854,2.617,.131)
B(classroom,'194835',0,2.128,-3.70,5.717,2.498,.092)
plaque(classroom,'12 + 8 = 20',0,2.35,-3.615,3.29,.63,'#194835')
for(let k of [-1,1]){
 B(classroom,cream,k*4.519,2.558,-3.711,2.189,3.611,.13)
 B(classroom,'77c0fc',k*4.519,2.558,-3.617,2.097,3.531,.113)
 for(let j of [-1,0,1])B(classroom,white,k*4.519,2.558+j,-3.511,2.161,.085,.105)
}
for(let i=0;i<6;i++){
 const g=G(classroom),chair=G(classroom)
 for(let k of [-1,1])for(let l of [-1,1]){
 B(g,slate,k*.733,.469,.33*l,.087,.973,.087)
 B(chair,slate,k*.369,.288,.302*l,.087,.592,.087)
 }
 B(g,wood,0,.981,0,1.719,.138,.981,.042)
 B(g,oak,0,.699,.332,1.49,.457,.099)
 B(g,i%2?teal:orange,.327,1.097,.145,.432,.092,.477).rotation.y=.36
 B(chair,'db9d59',0,.604,0,.856,.154,.808,.029)
 B(chair,wood,0,1,.375,.832,.779,.131,.031)
 desks.push([g,chair])
}
for(let k of [0,1]){
 let g=item(),col=k?'ffb214':'128ee1'
 B(g,col,0,.691,0,3.592,.784,1.71,.129)
 B(g,col,-.19,1.312,0,2.143,.907,1.571,.165)
 B(g,'20364b',-.164,1.334,0,2.135,.562,1.619,.074)
 B(g,col,-.329,1.335,0,.111,.643,1.637)
 for(let m of [-1,1]){
 for(let j of [-1,1]){
 cyl(g,black,1.131*j,.391,.791*m,.418,.277).rotation.x=R
 cyl(g,steel,1.131*j,.391,.931*m,.217,.043).rotation.x=R
 }
 B(g,'!ffedac',1.766,.864,.573*m,.088,.22,.341)
 }
 pool(g,0,.027,0,4.953,2.451);cars.push(g)
}
cyl(can,'146859',0,0,0,.416,1.125,.341)
for(let j of [-.477,0,.477])cyl(can,'268066',0,j,0,.423,.043)
cyl(can,'25423c',0,.562,0,.456,.113)
B(can,slate,0,.642,0,.268,.119,.139)
function motor(){
 sliding.position.y=-.418+1.672*ramp(146.692,155.115)
 bit.rotation.y=42*(Math.min(134.278,t)-67)
}
function quarryOn(){town();motor();bar=.107}
function quakeScene(){
 quarryOn()
 quake=.033+.042*arc(.086,10.55)
 roll=-.218*a2(0,2.362)
 let slide=cl((u-.08)/2.339)**2
 if(u<2.576){
 at(cars[0],-.324-3.642*slide,.005,-6.793)
 at(cars[1],3.852-3.641*slide,.005,-6.884)
 at(can,1.34-5.35*slide,.473,-4.637,-.256,R,9.84*slide)
 aim(-2.416-1.279*slide,1.221,-.882,-1.9*slide,1.238,-5.692,65)
 }else if(u<4.048){
 world.visible=false;bar=null
 at(classroom,0,0,0)
 desks.forEach(([g,ch],i)=>{
 let x=(i%3-1)*2.592+.896,z=-2+Math.floor(i/3)*2.561
 let d=cl((u-2.571-rnd(i)*.26)/1.14)**2
 at(g,x-2.063*d,0,z,.073*d)
 at(ch,x+.199-2.562*d,0,z+1.108,d*(.45+.57*rnd(i)))
 })
 aim(1.024-a2(2.61,4.076),1.718,4.323,0,1.311,-1.24,68)
 }else if(u<5.673){
 crew.forEach((a,i)=>{
 let d=(u-4.045)*2.5
 walk(a,11.445+i*1.186-d,-4.25+1.2*i,-1.305,d,'fear',{run:1})
 lift(a,1,2.473,.61)
 })
 aim(11.879-(u-4.045)*2.13,1.114,-.341,11.79-(u-4.045)*2.21,1.586,-4.25,65)
 }else{
 let d=a2(6.639,10.896)
 at(rail,0,0,18.237)
 for(let [i,a] of [H,F].entries()){
 let x=i?.859:-.834
 person(a,x-.233+.111*sin(8*u),17.688,0,'fear',{rock:.161,nod:-.25+.186*d,turn:i?-.287:.287})
 for(let k of [-1,1])reach(a,k,V(x+k*.564,1.123,18.13))
 }
 upper.visible=true;peak.position.set(0,-11*d,42.96+52*d)
 if(u<7.714)aim(.433,1.27,22.146,0,1.323,17.936,61)
 else{
 roll=-.218+.131*d
 bar=null
 aim(-.547,1.844+d*2.017,13.278-d*2.415,0,1.376,21.745,58)
 }
 }
}
function rise(){
 titan()
 roll=-.087*(1-a2(0,4.584));quake=.073*arc(.01,10.147)
 if(u<2.313){
 at(rail,0,0,18.237)
 for(let [i,a] of [H,F].entries()){
 const x=i?.859:-.834
 person(a,x,17.688,0,'shock',{nod:.41-.241*u})
 for(let k of [-1,1])reach(a,k,V(x+k*.564,1.123,18.13))
 }
 aim(1.051,2.19,22.271+u*.836,0,1.314,17.841,53)
 }else if(u<4.627){
 let f=a2(2.3,4.71)
 aim(-35-6*f,-9.542-5*f,29.17,-19.763,-9.188-6.781*f,12.739,65)
 }else{
 const f=a2(4.526,12.951)
 aim(-10.73+30.931*f,3.825+15.26*f,46.273+54.917*f,0,-4.772-6*f,20.236-16.263*f,59)
 wideBoss=u>6.046
 }
}
function faceShot(dist,dx=0){
 let pos=local(mountHead,0,-.323,4.369)
 view(pos,dx+sin(t)*2,2.741,dist,57)
 bar=null
}
function reaching(){
 titan()
 let hit=a2(2.043,3.783)
 if(u<1.73)faceShot(35.178,9.397)
 else if(u<5.48){
 aim(9.374,1.281,-.091,13.716,7.841-5.174*hit,10.472,67)
 quake=.102*arc(3.543,4.487)
 }else if(u<6.917){
 for(let i=0;i<3;i++){
 let d=(u-5.45)*3.141
 walk(folks[i],-1.561+i*1.443,6.4+d-i*.624,.037,d,'fear',{run:1})
 lift(folks[i],i%2?1:-1,2.426,.271)
 }
 aim(.09,1.141,10.768+(u-5.45)*3.131,0,1.311,6.432+(u-5.45)*3.131,62)
 }else if(u<7.789){
 aim(13.774,.687,-2.614,13.314,.788,-5.029,59)
 crumbs(13.284,.022,-4.921,(t-71.6)%.32)
 }else if(u<8.735)faceShot(31.541,12.714)
 else{
 let f=a2(8.663,10.979)
 aim(6.185,1.381,-1.661,13.31,4.015+9.477*f,-5.453,74)
 }
}
// The same arm pose and mosquito rig are reused on the porch the next morning.
function armAndBug(swat,leave,hover,descend=0){
 let a=H.lim[1]
 a.arm.position.set(.542,.519,.206)
 a.arm.rotation.set(-1.563,-.776,0,'YXZ')
 a.elbow.rotation.set(.023,0,-.247)
 const top=local(a.elbow,0,-.216,.19)
 let pt=top.clone().add(V(-.091-.392*hover+.648*leave,.017*descend+.319*hover+.409*leave+.014*sin(t*20)*(hover+leave),.019+.14*hover+.126*leave))
 buzz(pt,1.481-1.437*leave,.294)
 let b=H.lim[0]
 b.arm.position.set(-.508,.616,.177)
 b.arm.rotation.set(-.351-swat*2.311+descend*.239,.432*swat,-.1+.267*swat,'YXZ')
 b.elbow.rotation.set(-.226+.511*swat+descend*.511,0,.156+.946*swat)
 return top
}
function insight(){
 titan()
 bar=null
 const hover=1-a2(.045,1.086),up=a2(1.653,2.552),lower=a2(2.653,3.347),look=bt(3.388,4.327,4.976,5.442)+a2(12.851,14.628)
 person(H,.283,1.624,0,u<1.081?'calm':u<3.518?'shock':u<13.161?'confused':'sad',{nod:.392-.986*look,turn:.286+.295*look,look:1})
 let top=armAndBug(up,0,hover,lower)
 if(u<1.125){
 let v=local(bug.g,0,.094,0)
 view(v,.209,.279,1.042-.331*a2(0,1.091),56)
 }else if(u<3.793){
 aim(.794,1.777,4.253,.179,1.624,1.849,55)
 }else if(u<4.899){
 H.root.visible=bug.g.visible=false
 aim(6.58,1.419,-1.629,13.615,10.443+5.63*a2(3.79,4.95),-5.345,72)
 }else if(u<6.289){
 // Pair A. Align the two piercing tips along the same vertical axis.
 view(top,.012,.039,.393-.084*a2(4.88,6.34),56)
 }else if(u<7.487){
 H.root.visible=bug.g.visible=false
 motor()
 aim(13.328,.274,-3.121,13.312,.059,-5.024,56)
 crumbs(13.385,.036,-4.879,(t-71.6)%.32)
 }else if(u<8.537){
 // Pair B. Replay the bite at the same scale as the red meter insert.
 close(H,2.592,.249,.104)
 }else if(u<9.477){
 H.root.visible=bug.g.visible=false
 faceShot(32.631,9.781);bar=.217
 }else if(u<10.843){
 // Pair C. Both hands stay suspended above the point of impact.
 aim(-1.081,1.499,3.898,.019,1.856,1.923,54)
 }else if(u<12.557){
 H.root.visible=bug.g.visible=false
 aim(10.413,1.359,3.021,13.311,8.89,-5.165,84)
 }else if(u<14.711){H.root.visible=bug.g.visible=false;faceShot(33.467,11.521)}
 else close(H,2.453,.263,-.224)
}
// The emergency stop and hydraulic lever are separate controls.
const consoleBox=G(drill,1.696,2.961,1.502)
B(consoleBox,slate,0,-.247,.026,1.501,.463,.653,.051)
B(consoleBox,steel,0,.007,.03,1.516,.068,.673,.023)
B(consoleBox,black,.301,.047,0,.446,.067,.552)
const lever=G(consoleBox,.306,.064,.035)
cyl(lever,steel,0,.283,0,.045,.579)
B(lever,'185597',0,.599,0,.331,.198,.181,.041)
cyl(consoleBox,yellow,-.376,.079,.018,.229,.103)
const kill=cyl(consoleBox,'ed1427',-.376,.185,.018,.192,.136)
plaque(consoleBox,'STOP',-.339,-.224,.357,.672,.288,'#c31522')
B(drill,slate,1.644,1.786,2.062,1.966,.189,1.295,.036)
for(let i=0;i<5;i++)B(drill,steel,1.651,.302+i*.338,2.621,.971,.089,.213)
for(let j of [-1,1])B(drill,slate,1.651+j*.527,.921,2.626,.091,1.972,.18)
const lockout=item(),porchSet=item()
B(lockout,oak,0,1.13,0,.154,2.32,.15)
cyl(lockout,red,0,2.12,.084,.991,.124).rotation.x=R
cyl(lockout,cream,0,2.12,.159,.862,.078).rotation.x=R
B(lockout,oak,-.038,2.046,.218,.112,1.374,.096).rotation.z=-.726
B(lockout,slate,.356,2.432,.264,.888,.195,.156,.033).rotation.z=.843
B(lockout,red,0,2.12,.391,1.871,.174,.086).rotation.z=-.79
plaque(lockout,'CẤM ĐÀO ĐẤT',0,.758,.105,2.865,.488,'#ffdb44','#231629')
for(let k of [-1,1]){
 B(lockout,wood,k*2.059,.606,-.25,.161,1.201,.143)
 for(let j=0;j<10;j++)B(lockout,j%2?red:cream,k*(.231+j*.448),.936,-.249,.45,.263,.131)
}
B(porchSet,boards,0,.228,0,4.11,.445,1.341,.016)
B(porchSet,oak,0,.131,.824,4.113,.247,.432,.019)
function rescue(){
 titan()
 const climb=ramp(131.917,133.49),run=ramp(129.977,132.027)
 const strike=pulse(133.427,134.254,134.685,135.142)
 const pull=ramp(142.891,144.981)
 kill.position.y=.185-.077*strike
 lever.rotation.x=-.146+pull*1.011
 let z=-2.554-.764*climb
 walk(F,9.326+5.68*run,z,1.511+1.631*climb,run*4.58+2.211*climb,t<134.5?'stern':'fear',{walk:1-ramp(133.033,133.446),run:1-climb,y:1.882*climb+.137*arcTime(131.954,133.47),nod:.293-.525*pulse(134.51,135.69,137.11,138.41),turn:.911*pulse(134.539,135.54,137.033,138.022)})
 reach(F,1,local(kill,0,.151,0),strike)
 reach(F,-1,local(lever,0,.615,0),ramp(141.217,142.62))
 const d=3.717*ramp(129.88,132.276)
 walk(H,7.689+d-.7*run,-3.682,1.656-1.375*ramp(143.594,146.127),d,t>=148.12&&t<155.82?'eyes':t>=156.361?'confused':'fear',{walk:1-ramp(131.847,132.345),run:1-ramp(131.667,132.325),nod:.261-.974*ramp(137.712,139.762),turn:.388})
 lift(H,-1,1.896*pulse(139.266,140.32,141.576,142.394),.323)
 const protect=pulse(147.375,148.592,155.614,156.797)
 if(protect>0)for(let k of [-1,1]){
 lift(H,k,3.236*protect,-.23*protect,.201*protect)
 H.lim[k<0?0:1].elbow.rotation.z=-k*1.317*protect
 }
}
function arcTime(a,b){return sin(pi*cl((t-a)/(b-a)))}
function stop(){
 rescue()
 if(u<2.111)aim(10.33+4.994*a2(0,2.111),1.459,.89,8.568+4.612*a2(0,2.1),1.303,-3.193,78)
 else if(u<3.654)aim(13.924,2.486,-.153,14.833,1.662+1.633*a2(2.113,3.67),-3.546,62)
 else if(u<4.699)view(local(kill),-.888,1.115,.67,49)
 else if(u<7.571){
 bar=null
 aim(12.993,4.43,-4.14,15.08,3.614,-3.374,52)
 }else if(u<8.872){
 aim(13.76,.415,-2.898,13.311,.427,-5.05,55)
 }else if(u<10.827){
 bar=null;close(H,2.214,-.29,.091)
 }else if(u<11.978){
 aim(10.163,1.79,-.824,12.546,3.212,-3.61,71)
 }else{
 bar=null
 view(local(lever,0,.494,0),1.039,.913,.274,59)
 }
}
function retract(){
 rescue()
 if(u<1.17){bar=null;view(local(lever,0,.371,0),1.293,.914,.306,55)}
 else if(u<2.481)aim(10.24,1.747,.566,13.241,5.873,-4.741,84)
 else if(u<3.984){bar=null;close(H,2.646,.193,-.465)}
 else if(u<5.003){
 aim(16.393,3.93,-4.125,15.124,3.38,-3.493,64)
 bar=null
 }else if(u<6.386){
 aim(13.985,.758,-2.441,13.311,.42,-5.044,57)
 crumbs(13.311,.312,-4.947,(u-5.006)%.431)
 }else if(u<6.986){
 bar=null;close(H,2.913,.315,.778,.249)
 }else{
 bar=null
 const f=a2(6.978,11.97)
 if(u>9.476){aim(9.281,1.583,-.218,13.385,2.034,-4.944,85);return}
 aim(13.875-f*.63,7.474-f*.473,4.446-f*.212,13.05,6.019,-5.028,73)
 }
}
function sleep(){
 titan()
 if(u<1.832){rescue();bar=null;close(H,2.913,.316,.291,.214)}
 else if(u<4.151)faceShot(33.533,2.372)
 else if(u<8.266){
 wideBoss=true
 const f=a2(4.133,8.46)
 aim(-26+11*f,16.847-f*5.167,104.196,0,-8.723+5.84*f,1,59)
 }else{
 bar=null
 for(let [i,a] of [H,F].entries()){
 person(a,i?.836:-.779,4.329,i?-.488:.506,u>9.523?'smile':'confused',{sit:1,nod:.389-.627*a2(8.483,10.781),turn:i?-.292:.292})
 a.rig.position.y-=.234
 for(let o of a.lim)o.knee.rotation.x=.087
 }
 aim(.32,1.453,8.312-.426*a2(8.492,11),0,.847,4.225,63)
 }
}
function porch(){
 town();drill.visible=false
 if(u<2.617){
 at(lockout,10.379,0,-3.997)
 aim(9.216+.537*u,1.918,.216-.144*u,10.326,1.457,-4.183,66)
 }else{
 at(porchSet,-4.706,.024,-10.686)
 const flyIn=1-a2(3.199,4.946),leave=a2(8.82,10.611),swat=bt(5.027,5.811,6.114,7.093)
 const look=bt(6.479,7.443,7.75,8.394)
 person(H,-4.722,-10.188,.008,u<3.992?'smile':u<6.823?'confused':u<8.531?'calm':u<9.388?'blow':'smile',{sit:1,nod:.351-.961*look-.431*leave,turn:.161+leave*.38})
 for(let a of H.lim)a.knee.rotation.x=.069
 const top=armAndBug(swat,leave,flyIn)
 const chew=bt(2.517,2.999,3.336,4.166)
 const spot=local(H.head,0,-.137,.439).lerp(V(-5.501,.646,-10.472),1-chew)
 at(apple,...spot.toArray(),.134)
 if(u<4.191){reach(H,-1,spot);bug.g.visible=false}
 if(u<4.347)aim(-4.087,1.502,-6.292,-4.723,1.303,-10.158,52)
 else if(u<5.282)view(top,.231,.248,.782,53)
 else if(u<6.646)aim(-5.19,1.566,-7.715,-4.793,1.663,-10.02,56)
 else if(u<8.536)close(H,2.415,.272,-.072)
 else{
 const v=local(bug.g,0,.151,0).lerp(local(H.head),.33+.263*leave)
 view(v,.364,.088,1.758+.848*leave,56)
 }
 }
}
function cover(){
 town()
 person(H,-.267,1.03,.193,'shock',{tilt:-.132,nod:-.218})
 person(F,.924,.405,-.242,'fear',{nod:-.425});lift(F,-1,2.774,.306)
 aim(.77,1.069,4.524,.227,1.824,1.013,58)
 bar=.137
}
const directs=[first,healing,school,search,miner,test,listen,drilling,quakeScene,rise,reaching,insight,stop,retract,sleep,porch]
for(let a of cast)a.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
for(let a of [drill,truck,...animals.map(a=>a.g)])a.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
function direct(sec){
 t=thumb?26.221:sec;chapter=shots.find(s=>s.end>t)||shots.at(-1);u=t-chapter.start
 logIK=[];hud=[];bar=null;zoomGlass=false;quake=0;H.rig.rotation.set(0,0,0)
 giant.visible=false;upper.visible=false;world.visible=false;roll=0;wideBoss=false;vacant.visible=t<105.669
 for(let g of parts)g.visible=false
 for(let a of cast)a.root.visible=false
 if(thumb)cover();else directs[chapter.id-1]()
 if(roll){cam.rotation.z+=roll;cam.updateMatrixWorld()}
 if(quake){
 cam.position.x+=quake*sin(t*76)*.537
 cam.position.y+=quake*sin(t*89.6)*.671
 cam.rotation.z+=.155*quake*cos(65*t)
 cam.updateMatrixWorld()
 }
 dome.position.copy(cam.position)
 const redSun=(.126*ramp(21.52,38)+.26*ramp(41,70)+.51*ramp(74,106))*(1-ramp(153.5,164.7))
 shadow=.443*pulse(144,149.92,155.2,157.46)
 colors.top.value.copy(C(0x0865f4)).lerp(C(0x34153f),redSun).lerp(C(0x050322),shadow)
 colors.bottom.value.copy(C(0xbfeeff)).lerp(C(0xff583a),redSun).lerp(C(0x311c5d),shadow)
 stage.fog=new T.FogExp2(colors.bottom.value,t>=89&&t<166?.00381:t>79?.011:.019)
 sky.color.copy(C(0xfffaff)).lerp(C(0xffb39f),redSun)
 sky.intensity=(2.49-.792*redSun)*(1-.542*shadow)
 sun.color.copy(C(0xfff2d8)).lerp(C(0xff8562),redSun)
 sun.intensity=(2.313-.537*redSun)*(1-.88*shadow)
 rim.color.copy(C(0xfff5cd)).lerp(C(0xff572e),redSun).lerp(C(0xbd79ff),shadow)
 rim.intensity=1.4+1.4*redSun+shadow
 let v=H.root.visible?H.root.position:M.root.visible?M.root.position:cam.position
 sun.position.copy(v).add(V(-5,10,6));sun.target.position.copy(v)
 lamp.position.set(0,18,49);lamp.color.set(0xff7952);lamp.intensity=0
}

const shade=st.ctx.createRadialGradient(W*.5,HH*.43,W*.21,W*.5,HH*.51,Math.max(W,HH)*.694)
shade.addColorStop(0,'#1b113200');shade.addColorStop(1,'#10082466')
function title(txt,x,y,size,color,width){
 st.drawText(txt,x,y,{size,color,maxWidth:width,weight:900,family:'M',align:'center',baseline:'middle',strokeWidth:size*.123,strokeColor:'#101016',shadowBlur:6,shadowColor:'#120f1f'})
}
const accents=/thanh máu|mất máu|năm máu|hồi máu|khổng lồ|trừ một máu|một điểm|tim đập|dừng lại|đừng khoan|rung chuyển|con muỗi|máy khoan|hàng nghìn|động đất|quái vật|trên lưng|nhanh lên|rút nó ra|hết đau|giấc ngủ|đập bẹp/i
function subtitles(){
 let line=track.find(o=>t>=o.start&&t<o.end)
 if(!line)return
 let cue=line.cues.find(([x,y])=>t>=x&&t<y)
 if(!cue)return
 const c=st.ctx,txt=cue[2],y=st.isPortrait?HH*.775:st.safe.bottom-53
 let size=st.isPortrait?73:61
 c.font='900 '+size+'px M'
 let width=Math.min(st.safe.w-22,c.measureText(txt).width)
 size*=width/c.measureText(txt).width
 c.font='900 '+size+'px M'
 const key=txt.match(accents)
 if(!key)title(txt,W/2,y,size,'#fff',width+2)
 else{
 let x=(W-width)/2
 for(let s of [txt.slice(0,key.index),key[0],txt.slice(key.index+key[0].length)]){
 let w=c.measureText(s).width
 if(s.trim())title(s.trim(),x+w*.5+c.measureText(' ').width*((s.startsWith(' ')?1:0)-(s.endsWith(' ')?1:0))*.5,y,size,s===key[0]?'#ff3436':'#fff',w+3)
 x+=w
 }
 }
}
function tag(c,s,x,y,sz,color,max=W*.94){
 c.save();c.font='900 '+sz+'px M';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#130e21';c.lineWidth=sz*.151;c.strokeText(s,x,y,max);c.fillStyle=color;c.fillText(s,x,y,max);c.restore()
}
function rect(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function meter(c,x,y,w,h,f,colors,flash=0){
 let [hi,mid,lo]=colors,l=x-w/2,b=y-h/2
 c.save();c.shadowColor=lo;c.shadowBlur=h*.266;c.shadowOffsetY=4
 rect(c,l-h*.088,b-h*.091,w+h*.176,h*1.182,h*.176,'#131326')
 c.shadowBlur=0;c.shadowOffsetY=0
 rect(c,l,b,w,h,h*.093,'#471e32')
 const g=c.createLinearGradient(0,b,0,b+h)
 g.addColorStop(0,hi);g.addColorStop(.48,mid);g.addColorStop(.52,lo);g.addColorStop(1,mid)
 rect(c,l,b,f*w,h,h*.091,g)
 rect(c,l+h*.08,b+h*.049,f*w-h*.16,h*.107,h*.054,'#ffffff96')
 for(let k=1;k<10;k++)rect(c,l+k*w/10,b,h*.038,h,0,'#170d202b')
 if(flash>0)rect(c,l,b,f*w,h,h*.083,'rgba(255,230,185,'+flash*.73+')')
 c.restore()
}
const reds=['#ff7164','#f8273a','#be0820'],greens=['#83ff67','#10dd59','#00984c'],purples=['#ff91ff','#c338f9','#651ad9']
function hudDraw(){
 const c=st.ctx,s=st.isPortrait?1:.751
 if(zoomGlass){
 c.save();c.fillStyle='#0c0b16';c.beginPath();c.rect(0,0,W,HH);c.arc(W/2,HH*.456,.478*Math.min(W,HH),0,TAU,true);c.fill('evenodd')
 c.strokeStyle='#122238b9';c.lineWidth=5;c.translate(W/2,HH*.456)
 for(let j=0;j<4;j++){
 c.rotate(R);c.beginPath();c.moveTo(0,21);c.lineTo(0,489);c.stroke()
 for(let k=1;k<=10;k++)c.fillRect(-13,k*39,26,4)
 }
 c.restore();return
 }
 let blocks=[],faces=[],visible=[]
 const proj=v=>{let p=v.clone().project(cam);return {x:(p.x+1)*W*.5,y:(1-p.y)*HH*.5,z:p.z}}
 function trackHead(obj,r,life,id){
 const v=local(obj),{x,y,z}=proj(v)
 if(z<0||z>=1||x<0||x>W||y>HH||y<0)return
 const rad=r*HH*cam.projectionMatrix.elements[5]/(-2*v.clone().applyMatrix4(cam.matrixWorldInverse).z)
 if(id==='bug'&&t>=168&&t<169.762)return
 if(rad<7&&id!=='bug')return
 const w=Math.min((id==='bug'?254:373)*s,Math.max((id==='bug'?223:141)*s,rad*3.23)),h=.183*w
 faces.push({x,y,w:rad*1.87,h:rad*1.79})
 visible.push({x,y:y-rad*(id==='bug'?2.69:1.562)-h*.73,w,h,id,life})
 }
 for(let a of cast)if(a.root.visible)trackHead(a.head,.307*a.scale,a===M||crew.includes(a)?150:100,a.who)
 for(let a of animals)if(a.g.visible)trackHead(a.head,a===bug?.034:a===cow?.418:.203,a.hp,a.id)
 const ty=bar*HH
 if(bar!==null&&bar>0&&bar<1){
 let narrow=wideBoss
 let w=narrow?(st.isPortrait?.729:.462)*W:W*1.48
 let h=(narrow?76:91)*s,y=ty
 if(t>=121.537&&t<122.477){w=Math.min(W*.711,643);h=w*.139}
 let count=1000000,flash=0
 for(let [sec,id,damage] of events)if(id==='B'&&t>=sec){
 count+=damage;flash=Math.max(flash,1-(t-sec)*5.7)
 }
 let cx=W*.5
 if(narrow){
 const v=proj(local(mountHead,0,6.54,2))
 cx=Math.min(W-w*.515,Math.max(w*.515,v.x))
 y=Math.max(HH*.112,Math.min(.167*HH,v.y-5.28*h))
 }
 c.save();c.globalAlpha=1-ramp(159.4,163.06)
 meter(c,cx,y,w,h,count/1000000,reds,flash*.69)
 blocks.push({x:cx,y,w,h:h*1.324})
 if(narrow){
 for(let k of [-1,1]){
 let xx=cx+k*w*.5
 c.save();c.translate(xx,y);c.rotate(.785);rect(c,-h*.372,-h*.372,h*.744,h*.744,3,'#251323');rect(c,-h*.238,-h*.238,h*.476,h*.476,4,'#ffcf4c');c.restore()
 }
 tag(c,'LEVEL 999',cx,y-h*1.266,67*s,'#ffe785')
 }
 for(let [sec,id,damage] of events)if(id==='B'&&t>=sec&&t<sec+(damage===-1?.987:.565)){
 let age=t-sec,x=damage===-1?W*.5:W*(.35+.30*(Math.round((sec-71.6)/.32)%2))
 c.save();c.globalAlpha*=1-ramp(sec+(damage===-1?.624:.365),sec+(damage===-1?.987:.565))
 tag(c,String(damage),x,y+h*(.642+1.112*e(age*3.5)),(108+19*sin(pi*cl(age*4)))*s,'#ff4343')
 c.restore()
 }
 c.restore()
 }
 const hit=(a,b)=>abs(a.x-b.x)<(a.w+b.w)*.507&&abs(a.y-b.y)<(a.h+b.h)*.52
 visible.sort((a,b)=>b.w-a.w)
 for(let a of visible){
 let {id,life,w,h}=a,y=Math.max(h*.84,a.y)
 a.x=Math.min(W-w*.55,Math.max(w*.55,a.x))
 let placed=false
 for(let step of (id==='bug'?[0,-1,-2,-3,-4,-5,-6,1]:[0,-1,1,-2,2,3,-3])){
 a.y=y+step*h*1.359
 if(a.y<h*.676||a.y>HH*.943||[...blocks,...faces].some(b=>hit(a,b)))continue
 placed=true;break
 }
 if(!placed&&id==='bug'){
 for(const dx of [-1,1]){
 let x=cl(visible.find(b=>b.id==='bug').x/W)*W+dx*w*.981
 if(x>w*.52&&x<W-w*.52&&![...blocks,...faces].some(b=>hit({x,y,w,h},b))){a.x=x;a.y=y;placed=true;break}
 }
 }
 if(!placed)continue
 blocks.push(a)
 let x=a.x; y=a.y
 let hp=id==='H'?(t>=3.233&&t<10.434?95:t>=114.108&&t<166?99:100):life
 if(id==='H'&&t>=120.487&&t<121.537){
 x=W*.5;y=HH*.217;w=Math.min(W*.711,643);h=w*.139;hp=t<120.692?100:99
 }
 meter(c,x,y,w,h,hp/life,greens)
 if(id==='H'&&t>=120.692&&t<121.528)tag(c,'-1',x,y-h*(.739+1.06*ramp(120.692,121.5)),108*s,'#ff3638')
 tag(c,hp+'/'+life,x,y+2,h*.809,'#fff',w*.899)
 hud.push([id,hp,x,y])
 for(let [sec,who,value] of events)if(who!=='B'&&who===id&&t>=sec&&t<sec+1.323){
 let age=t-sec
 c.save();c.globalAlpha=1-ramp(sec+.867,sec+1.323)
 tag(c,(value>0?'+':'')+value,x,Math.max(.04*HH,y-h*(1.628+1.766*e(age))),s*(104+28*sin(pi*cl(age*2.693))),value>0?'#55ff7c':'#ff3638')
 c.restore()
 }
 }
}
function render(sec){
 direct(sec);renderer.render(stage,cam)
 const c=st.ctx
 c.drawImage(renderer.domElement,0,0,W,HH);c.fillStyle=shade;c.fillRect(0,0,W,HH)
 if(shadow){c.fillStyle='rgba(12,5,40,'+.318*shadow+')';c.fillRect(0,0,W,HH)}
 hudDraw()
 if(thumb){
 title('THANH MÁU',W*.5,HH*.782,118,'#ffffff',938)
 title('KHỔNG LỒ',W*.5,HH*.851,117,'#ffda39',939)
 }else{
 subtitles()

 }
}
st.start(render)
const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height
window.snap=(sec,png=false)=>{
 st.seekTo(sec);out.getContext('2d').drawImage(st.canvas,0,0,out.width,out.height)
 return out.toDataURL(png?'image/png':'image/jpeg',.958).split(',')[1]
}
window.inspectFilm=()=>{
 const issues=[],contacts={},values={}
 for(let f=0;f<plan.frames;f++){
 direct(f/30)
 for(let [k,name,miss] of logIK)if((contacts[k]?.miss??-1)<miss)contacts[k]={name,miss,time:t}
 if(!cam.position.toArray().every(Number.isFinite))issues.push(f)
 }
 return {contacts,issues}
}
