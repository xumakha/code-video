import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const plan=await (await fetch('/out/skyhp/plan.json')).json()
const {track,shots,events}=plan
const st=new ExplainerStage({id:'skyhp',aspect:'9:16',duration:plan.frames/30,fps:30}), W=st.W,HH=st.H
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
 if(blink||mood==='laugh'||mood==='cry'){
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
 if(open||shock||mood==='laugh'||mood==='cry'){
 let w=mood==='laugh'?87:shock?31:open===1?49:65,h=mood==='laugh'?59:shock?41:open*14+9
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
 const r=G(head,.128*k,.002,.296);r.rotation.y=.239*k
 for(let j of [-1,1]){
 B(r,black,j*.12,0,0,.022,.203,.032,.009)
 B(r,black,0,j*.098,0,.256,.023,.032,.008)
 }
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
const folks=[actor('D','17b5be',navy,brun,'ffd173',.9),actor('B','7546c0','e79b42',blond,'e58942'),actor('A','3c8f47',navy,silver),actor('E','e22a68',navy,jet,'ffcc7b',.85),actor('Q','ffb513',brown,brun,'c97149')]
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
home(settlement,12.44,8.86,pi,'ffe0ac','aa4434')
for(let k of [-1,1]){
 for(let [x,z,s] of [[3.73,3.423,1.15],[3.53,8.596,.864],[3.683,14.178,1.106],[8.552,4.021,1.491],[10.2,12.804,1.28],[13.282,3.672,1.175]]){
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
for(let g of [island,settlement,quarry]){bake(g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}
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
 if(id==='ant'){
 for(let i=0;i<3;i++)ball(g,i===0?'371f1d':'211820',0,.127,.211*i-.231,.121-i*.017,.102,.136)
 head.position.set(0,.126,.199)
 for(let k of [-1,1]){
 tube(head,black,[[.047*k,.026,0],[.11*k,.163,.06],[.168*k,.184,.16]],.011)
 ball(head,white,.048*k,.027,.091,.024)
 for(let i=0;i<3;i++){
 let l=G(g,0,.121,(i-1)*.097)
 tube(l,'251516',[[0,0,0],[.166*k,.048,(i-1)*.057],[.267*k,-.117,(i-1)*.12]],.014)
 legs.push(l)
 }
 }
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
 pool(g,0,.009,0,.783,1.062)
 return a
}
const hen=animal('hen',10),cow=animal('cow',200),ant=animal('ant',1),birds=[animal('bird',8),animal('bird',8),animal('bird',8)]
const bridge=item(),deck=G(bridge,0,0,39.66)
for(let i=0;i<26;i++){
 const z=-(i+.5)*.726
 B(deck,boards,0,-.086,z,4.191,.162,.677)
 for(let k of [-1,1]){
 B(deck,steel,1.68*k,.001,z,.113,.012,.073)
 if(i%4===0)B(deck,brown,1.862*k,.369,z,.182,1.467,.184)
 }
}
for(let k of [-1,1]){
 B(deck,brown,k*1.696,-.313,-9.44,.248,.353,18.894)
 for(let i=0;i<6;i++)tube(deck,'b98347',[[k*1.865,.964,-.363-i*2.904],[k*1.865,.783,-1.816-i*2.904],[k*1.865,.964,-3.267-i*2.904]],.039)
}
bake(deck)
const cliffTop=G(upper),stairs=G(upper)
B(stairs,cliff,0,-19.001,41,10,38,2.873)
for(let i=0;i<55;i++){
 let y=.344*i,z=41.7+.779*i
 B(stairs,i%2?'98816c':'af9275',0,y-.341,z,4.414,.681,.859)
 B(stairs,cliff,0,y-20.39,z,7.664,39.969,.839)
 for(let k of [-1,1]){
 chunk(stairs,i%3===0?ridgeRock:cliff,k*3.278,y-.781,z,1.567,1.954,1.611)
 if(i%8===5)pine(stairs,3.242*k,y,z,1.432)
 }
}
const summit=18.576
B(cliffTop,cliff,0,summit-34.196,89,14.717,68,10.645)
B(cliffTop,grass,0,summit-.116,89,14.808,.226,10.689)
for(let k of [-1,1])for(let i=0;i<8;i++){
 let x=k*(5.24+.738*sin(i)),z=83+i*1.67
 chunk(cliffTop,ridgeRock,x,summit-1.383,z,2.318,2.553,2.513)
 if(i%2)pine(cliffTop,x,summit+.741,z,1.66)
}
for(let g of [stairs,cliffTop]){
 bake(g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
}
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
 let arm=G(giant,k*16.055,-6,1),hip=G(giant,k*7.833,-16.417,-.51)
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
 slab(hip,0,-4.8,0,9.018,14.912,11.631,granite,1.784)
 slab(hip,0,-14.486,0,8.322,11.814,10.84,shale,1.597)
 slab(hip,0,-20,2.423,10.88,5,17.91,granite,1.682)
 for(let j=-1;j<=1;j++)slab(hip,j*3.326,-20.688,10.112,3.201,3.38,4.57,ridgeRock,.643)
 const iris=G(mountHead,k*3.536,.387,5.626);irises.push(iris)
 slab(iris,0,0,0,4.247,1.746,.729,'!ff280c',.344)
 slab(iris,0,0,.397,2.567,.787,.214,'!fff384',.092)
 glow(iris,0,0,.633,9,0xff2d00,.92)
 let brow=slab(mountHead,k*3.843,1.993,5.467,6.449,1.736,2.026,rockHi,.355);brows.push(brow)
 slab(mountHead,k*6.57,-.962,4.584,2.47,4.813,3.255,shale,.793)
 for(let j=0;j<3;j++){
 let horn=mesh(mountHead,new T.ConeGeometry(1.95-.276*j,5.987-j,6),ridgeRock,k*(6.63+j*1.142),4.34-j*1.37,1.725-j*1.534)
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
function awaken(){
 let rise=ramp(103.15,114.779),run=ramp(117.994,120.64),d=Math.max(0,t-118.683)
 let fear=pulse(116.45,117.49,119.613,120.846),step=d*3.757
 giant.visible=t>=103.012
 const dist=11*d*run
 world.position.set(-.389*dist,34.28*rise+run*abs(sin(step))*2.556,-.9*dist)
 world.rotation.set(.056*run,-2.793*ramp(117.919,120.741),.043*sin(step)*run)
 mountHead.position.y=-19.517+12.827*ramp(106.456,110.56)+1.6*fear
 mountHead.position.z=11.586+5.965*ramp(106.589,110.056)
 mountHead.rotation.set(.424*(1-ramp(108.34,110.726))-.226*fear,-.822*pulse(115.754,116.85,118.546,120.115),-.124*fear)
 chin.position.y=-2.1-1.451*fear
 for(let i=0;i<2;i++){
 let k=2*i-1,move=k*run*cos(step)
 shoulders[i].rotation.set(-.106+.665*move,.128*k,k*(.116+.813*pulse(103.854,107.824,108.946,112.987)+.492*fear))
 shoulders[i].position.y=-15+8.514*ramp(103.728,107.553)
 hips[i].rotation.x=-.561*move
 irises[i].scale.y=Math.max(.001,ramp(110.178,110.97)*(1+fear*.638))
 irises[i].rotation.z=k*(.201-.63*fear)
 brows[i].rotation.z=k*(.224-.759*fear)
 brows[i].position.y=1.855+1.367*fear
 }
 for(let [i,g] of debris.entries()){
 let a=i*2.399,age=t-103.39-7.42*rnd(i+4)
 if(age<0||age>3.55)continue
 let y=34.28*e((t-age-103.15)/11.629)+.4+age*(2.6+rnd(91+i)*2)-5.67*age*age
 at(g,(20.5+age*3.72)*sin(a),y,(21.3+age*4.59)*cos(a),age*i*.162,age*1.395,age*.527)
 }
}

// Direction in seconds and metres
let bar,zoomGlass,hud,quake,shadow,blinkState
function town(){world.visible=true;giant.visible=false;world.position.set(0,0,0);world.rotation.set(0,0,0);at(drill,13.311,.036,-5.741);sliding.position.y=1.164;bit.rotation.y=0}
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
 at(peb,.163,0,3.623)
 let x=.123+.041*(u-8)
 at(ant.g,x,.287,3.648,1.012,0,0,.138)
 ant.legs.forEach((l,i)=>l.rotation.y=.412*sin(i*pi+t*14))
 let r=.393-.219*a2(7.97,9.08)
 aim(x+.044,.333+r*.467,3.65+r,x,.313,3.651,54)
 }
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
 H.root.visible=F.root.visible=binoc.visible=false;crowd()
 let p=folks[2]
 at(scope,1.476,0,-7.389);scopeTop.rotation.set(.982,.371*sin(t),0,'YXZ')
 reach(p,-1,V(1.221,1.439,-7.533))
 let v=local(folks[1].head,0,.026,.451)
 at(binoc2,...v.toArray(),-.213,-.626)
 for(let k of [-1,1])reach(folks[1],k,local(binoc2,k*.25,0,0))
 let x=-1.888+3.39*a2(5.708,7.233)
 aim(x,1.275,-4.111,x,1.569,-7.867,59)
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
 person(H,6.216,-4.06,.622,'shock',{turn:.614*sin(t*2),nod:-.662*a2(3.514,4.293)})
 bar=.124
 if(u<1.434)aim(6.51,2.335,-2.049,8.546,1.43,-6.41,67)
 else if(u<3.279)aim(9.983,1.384,-3.109,8.713,1.481,-6.322,63)
 else if(u<4.491)aim(10.302,1.241,-4.85,9.294,1.125,-6.625,59)
 else if(u<5.679)close(H,2.631,.127,-.401)
 else if(u<7.237)aim(7.553,1.733,-2.771,8.912,1.524,-6.441,55)
 else if(u<8.784)aim(9.949,1.434,-4.346,9.759,1.384,-6.319,61)
 else aim(7.21,.581,-3.48,8.827,2.226,-6.469,68)
}
function test(){
 town()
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
 let time=t<55.262?events[4][0]:events[5][0]
 worker(H,7.672,-4.06,time,true)
 person(F,6.136,-4.435,.741,'shock',{turn:.258,nod:.125-.646*bt(5.433,5.82,6.389,7.063)})
 if(u<6.712||u>7.51&&u<9.625){
 aim(9.46,.859,-1.862,8.25,1.31,-4.214,76)
 }else if(u<7.511)close(F,2.596,-.13,-.289)
 else{
 H.head.rotation.y=-1.61;H.body.rotation.y=-1.46
 aim(6.817,1.273,-1.853,6.931,1.423,-4.159,70)
 }
 }
 bar=.102
}
function listen(){
 town()
 let kneel=a2(.747,2.346)
 person(H,7.469,-4.245,0,'confused',{sit:kneel,lean:.068*kneel,nod:.114,rock:-.242*kneel,tilt:-1.224*kneel,y:-.386*kneel})
 H.body.rotation.z=-1.565*kneel
 H.head.rotation.z=.188*kneel
 H.rig.position.y+=.262*kneel
 person(F,9.425,-4.94,-.712,'confused',{nod:.294,lean:.734*a2(3.779,5.091),sit:.88*a2(3.679,5.238)})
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
const beats=[61.216,61.441,62.269,62.493,63.32,63.544,64.372,64.596,65.424,65.648,66.476,66.70,67.528,67.752,68.58,68.804]
function drilling(){
 town()
 let d=cl((u-.269)/5.956)*7.502
 walk(H,4.063+d,-3.147,1.983,d,'fear',{run:1,turn:-.682,walk:1-a2(5.41,6.2)})
 for(let k of [-1,1])lift(H,k,2.612+.23*sin(t*14),.761+.333*k*sin(t*14))
 let go=a2(3.026,5.096)
 sliding.position.y=1.164-1.199*go
 bit.rotation.y=56*u*go
 crew.forEach((a,i)=>{person(a,11.211+i*4.38,-4.479,i?-1.098:.924,u>6?'shock':'calm',{nod:.287});lift(a,i?-1:1,1.047)})
 quake=.049*go;bar=.12
 if(u<1.475)aim(9.632,2.066,2.101,12.937,2.681,-5.268,62)
 else if(u<2.637)close(H,2.34,-.483,-.128)
 else if(u<4.424)aim(11.135,2.32,-1.317,13.249,2.89,-5.743,77)
 else if(u<7.033){
 let age=(t-74.1)%.567
 if(t>=74.1)crumbs(13.313,.046,-4.911,age)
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
function rush(){
 town();on(bridge)
 let d=cl(u/5.817)*21.533,z=20.052+d,shake=.056+.069*a2(2,5.214)
 deck.rotation.x=-1.542*(a2(6.039,7.76)**1.54)+shake*.178*sin(14*t);deck.rotation.z=.031*sin(13*t)
 if(u<7.913){
 for(let [i,a] of [H,F].entries())walk(a,i?.842:-.761,z-.282*i+Math.max(0,u-5.81)*.812,0,d+Math.max(0,u-5.81)*1.02,'fear',{run:1,turn:-.152,walk:1-a2(6.21,7.147),y:.05})
 if(u<1.846)aim(.496,1.422,z+4.588,0,1.328,z,58)
 else if(u<5.137)aim(-.358,1.819,z-4.288,0,1.223,z+.376,61)
 else aim(12.362,5.981,34.145,0,-1.506,39.716,55)
 }else{
 let f=(u-7.913)*4.424,z=43.029+f,y=(z-41.7)*.4416
 for(let [i,a] of [H,F].entries())walk(a,i?.815:-.787,z-i*.387,0,f*1.151,'fear',{run:1,nod:-.266,lean:.165,y:y-i*.14+.113})
 aim(-1.21,y+2.26,z-5.158,0,y+1.524,z+1.08,58)
 }
 quake=.032;bar=u<1.846?.124:null
}
function topPose(end=false){
 let rest=pulse(91.937,92.401,93.556,94.543),pivot=ramp(92.926,94.427),look=ramp(plan.shadowAt+.184,plan.shadowAt+1.955)
 for(let [i,a] of [H,F].entries()){
 let d=cl((t-91)/1.583)*3.12,z=83.473+d-.404*i
 let yaw=(i?-1:1)*(pi*(i?ramp(91.852,92.801):pivot)-pi*look)
 walk(a,i?1.103:-1.103,z,yaw,d,end?'fear':t<93.422?'confused':t<103?'shock':'fear',{walk:1-ramp(91.742,92.581),y:summit+.015,turn:(i?-.474:.474)*pulse(119.214,119.968,123.418,124.918),nod:(.129-.276*ramp(103,112))-.687*look,lean:i?0:rest*(.814+.063*sin(9*t)),sit:i?0:rest*.414})
 if(!i)for(let k of [-1,1])reach(H,k,local(H.lim[k<0?0:1].knee,0,.171,.175),rest)
 }
 lift(F,1,1.593*pulse(92.241,93.049,96.018,97.034),.222)
}
function overlook(){
 town();on(bridge);deck.rotation.set(-1.458,0,0)
 topPose()
 if(u<1.711)aim(.438,20.121,91.612,0,19.847,85.237,60)
 else if(u<2.436)view(local(H.head,0,-.284,.04),-1.462,1.01,2.286,56)
 else if(u<3.224)aim(.462,20.617,83.571,1.106,20.279,86.05,51)
 else{
 let f=a2(3.224,4.583)
 aim(3.811*(1-f),21.098+.404*f,90.553+.29*u,1.014*(1-f),19.44-10.826*f,86.461-86.461*f,54+.647*u)
 if(f>.284)bar=.211
 }
}
function reveal(){
 town();awaken();topPose(true);on(bridge);deck.rotation.set(-1.458,0,0)
 let f=a2(0,12.87),tilt=a2(1.336,11.89)
 aim(-1.735*sin(pi*f),21.491+2.859*f,92.056+3.776*f,0,9.124+10.467*tilt,0,58.264+10.529*f)
 quake=.022+.037*arc(0,12.61)
 bar=.137
}
function ending(){
 town();awaken();topPose(true);on(bridge);deck.rotation.set(-1.458,0,0)
 if(u<2.12){
 H.root.visible=F.root.visible=false
 let v=local(mountHead,0,.184,5)
 view(v,-12.612+.995*u,2.816,35.2,59)
 }else if(u<6.024){
 aim(0,24.45,95.53,-7.73*a2(3.726,5.237),16.256,0,67)
 quake=.061*arc(2,6.02);bar=.145
 }else if(t<plan.shadowAt){
 aim(1.932,20.421,83.139,.837,20.299,86.249,52)
 }else{
 let f=ramp(plan.shadowAt+1.728,128.764)
 aim(.021,20.143-1.42*f,91.814,0,19.957+16.864*f,86.449,57+f*7)
 }
}
function cover(){
 town()
 person(H,-.267,1.03,.193,'shock',{tilt:-.132,nod:-.218})
 person(F,.924,.405,-.242,'fear',{nod:-.425});lift(F,-1,2.774,.306)
 aim(.77,1.069,4.524,.227,1.824,1.013,58)
 bar=.137
}
const directs=[first,healing,school,search,miner,test,listen,drilling,rush,overlook,reveal,ending]
for(let a of cast)a.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
for(let a of [drill,truck,deck,...animals.map(a=>a.g)])a.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
function direct(sec){
 t=thumb?26.221:sec;chapter=shots.find(s=>s.end>t)||shots.at(-1);u=t-chapter.start
 logIK=[];hud=[];bar=null;zoomGlass=false;quake=0;H.rig.rotation.set(0,0,0)
 giant.visible=false;upper.visible=t>79.946;world.visible=false
 for(let g of parts)g.visible=false
 for(let a of cast)a.root.visible=false
 if(thumb)cover();else directs[chapter.id-1]()
 if(quake){
 cam.position.x+=quake*sin(t*76)*.537
 cam.position.y+=quake*sin(t*89.6)*.671
 cam.rotation.z+=.155*quake*cos(65*t)
 cam.updateMatrixWorld()
 }
 dome.position.copy(cam.position)
 const redSun=.174*ramp(21.52,38)+.316*ramp(41,70)+.51*ramp(74,111)
 shadow=ramp(plan.shadowAt,plan.shadowAt+2.61)
 colors.top.value.copy(C(0x0865f4)).lerp(C(0x34153f),redSun).lerp(C(0x050322),shadow)
 colors.bottom.value.copy(C(0xbfeeff)).lerp(C(0xff583a),redSun).lerp(C(0x311c5d),shadow)
 stage.fog=new T.FogExp2(colors.bottom.value,t>=90?.00381:t>79?.011:.019)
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
const accents=/thanh máu|mất máu|năm máu|hồi máu|khổng lồ|trừ một máu|một điểm|tim đập|dừng lại|đừng khoan|rung chuyển|một triệu|thức tỉnh|quái vật|đánh thức|chạy trốn/i
function subtitles(){
 let line=track.find(o=>t>=o.start&&t<o.end)
 if(!line)return
 let cue=line.cues.find(([x,y])=>t>=x&&t<y)
 if(!cue)return
 const c=st.ctx,txt=cue[2],y=st.isPortrait?HH*(.775+.086*pulse(103,107,116,118)):st.safe.bottom-53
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
 if(rad<7)return
 const w=Math.min(373*s,Math.max(141*s,rad*3.23)),h=.183*w
 faces.push({x,y,w:rad*1.87,h:rad*1.79})
 visible.push({x,y:y-rad*1.562-h*.73,w,h,id,life})
 }
 for(let a of cast)if(a.root.visible)trackHead(a.head,.307*a.scale,a===M||crew.includes(a)?150:100,a.who)
 for(let a of animals)if(a.g.visible)trackHead(a.head,a===ant?.014:a===cow?.418:.203,a.hp,a.id)
 const ty=bar*HH
 if(bar!==null&&bar>0&&bar<1){
 let narrow=t>=94&&!thumb
 let w=narrow?(st.isPortrait?.847:.595)*W:W*1.48
 let h=(narrow?76:94)*s,y=ty
 let count=999886,flash=0
 for(let [sec,id,damage] of events)if(id==='B'&&t>=sec){
 count+=damage;flash+=Math.max(0,1-(t-sec)*3.952)
 }
 if(t>=103&&!thumb){
 const p=proj(world.position);y=Math.min(HH*.295,Math.max(HH*.115,p.y-HH*.359))
 if(t>116)y=.121*HH
 }
 let cx=t>=118&&narrow?Math.max(.35*W,proj(world.position).x):W*.5
 if(narrow&&t>=103)w*=1-.396*ramp(118.65,122)
 meter(c,cx,y,w,h,count/1000000,reds,flash)
 blocks.push({x:cx,y,w,h:h*1.324})
 if(narrow){
 for(let k of [-1,1]){
 let xx=cx+k*w*.5
 c.save();c.translate(xx,y);c.rotate(.785);rect(c,-h*.372,-h*.372,h*.744,h*.744,3,'#251323');rect(c,-h*.238,-h*.238,h*.476,h*.476,4,'#ffcf4c');c.restore()
 }
 if(t>95.265)tag(c,'LEVEL 999',cx,y-h*1.266,62*s,'#ffe785')
 if(t>96.013)tag(c,'HP: '+count.toLocaleString('en-US')+' / 1,000,000',cx,y+1,47*s,'#fff',w*.866)
 if(t>100.51&&t<110.87)tag(c,'AWAKENING...',cx,y+h*1.388,54*s,cos(t*7)>0?'#ffdc65':'#fff')
 }
 for(let [sec,id,damage] of events)if(id==='B'&&t>=sec&&t<sec+.998){
 let age=t-sec,x=W*(t>70?.325+((events.findIndex(a=>a[0]===sec)%2)*.35):.506)
 c.save();c.globalAlpha=1-ramp(sec+.624,sec+.998)
 tag(c,String(damage),x,y+h*(.382+1.157*e(age*2.396)),(121+37*sin(pi*cl(age*3)))*s,'#ff4343')
 c.restore()
 }
 }
 const hit=(a,b)=>abs(a.x-b.x)<(a.w+b.w)*.507&&abs(a.y-b.y)<(a.h+b.h)*.52
 visible.sort((a,b)=>b.w-a.w)
 for(let a of visible){
 let {id,life,w,h}=a,y=Math.max(h*.84,a.y)
 a.x=Math.min(W-w*.55,Math.max(w*.55,a.x))
 let placed=false
 for(let step of [0,-1,1,-2,2,3,-3]){
 a.y=y+step*h*1.359
 if(a.y<h*.676||a.y>HH*.943||[...blocks,...faces].some(b=>hit(a,b)))continue
 placed=true;break
 }
 if(!placed)continue
 blocks.push(a)
 let x=a.x; y=a.y
 let hp=id==='H'&&t>=events[0][0]&&t<events[1][0]?95:life
 meter(c,x,y,w,h,hp/life,greens)
 tag(c,hp+'/'+life,x,y+2,h*.809,'#fff',w*.899)
 hud.push([id,hp,x,y])
 for(let [sec,who,value] of events)if(who===id&&t>=sec&&t<sec+1.323){
 let age=t-sec
 c.save();c.globalAlpha=1-ramp(sec+.867,sec+1.323)
 tag(c,value>0?'+5':'-5',x,Math.max(.04*HH,y-h*(1.628+1.766*e(age))),s*(104+28*sin(pi*cl(age*2.693))),value>0?'#55ff7c':'#ff3638')
 c.restore()
 }
 }
 if(t>=127.327&&!thumb){
 let f=ramp(127.327,128.511),y=HH*(-.166+.575*f),h=203*s
 c.save();c.shadowColor='#cd1bff';c.shadowBlur=87
 meter(c,W*.5,y,W*2.753,h,1,purples)
 tag(c,'LEVEL ???',W*.5,y,132*s,'#fff')
 c.restore()
 }
}
function render(sec){
 direct(sec);renderer.render(stage,cam)
 const c=st.ctx
 c.drawImage(renderer.domElement,0,0,W,HH);c.fillStyle=shade;c.fillRect(0,0,W,HH)
 if(shadow){c.fillStyle='rgba(12,5,40,'+.318*shadow+')';c.fillRect(0,0,W,HH)}
 hudDraw()
 if(thumb){
 title('MỘT TRIỆU',W*.5,HH*.782,118,'#ffffff',938)
 title('ĐIỂM MÁU?!',W*.5,HH*.851,117,'#ffda39',939)
 }else{
 subtitles()
 if(t>=129.863){c.fillStyle='#000';c.fillRect(0,0,W,HH)}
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
 for(let f=0;f<3900;f++){
 direct(f/30)
 for(let [k,name,miss] of logIK)if((contacts[k]?.miss??-1)<miss)contacts[k]={name,miss,time:t}
 if(!cam.position.toArray().every(Number.isFinite))issues.push(f)
 }
 return {contacts,issues}
}
