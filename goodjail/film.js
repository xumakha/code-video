import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const plan=await (await fetch('/out/goodjail/plan.json')).json()
const {track,shots,events}=plan
const st=new ExplainerStage({id:'goodjail',aspect:'9:16',duration:plan.frames/30,fps:30}), W=st.W,HH=st.H
const font=new FontFace('M','url(/valley-ta/Montserrat-Black.ttf)',{weight:'900'})
document.fonts.add(await font.load())

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(Math.round(W*scale),Math.round(HH*scale),false)
const cam=new T.PerspectiveCamera(44,W/HH,.028,140)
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
function headphones(p){
 const g=G(p)
 let band=ring(g,black,0,.008,0,.282,.043);band.rotation.x=R
 for(let k of [-1,1]){
 const ear=G(g,k*.262,-.067,.159)
 ear.rotation.y=k*.751
 for(let [c,z,r,h] of [[black,0,.132,.116],[gray,.067,.104,.032],[black,.085,.089,.011],[orange,.095,.06,.011]]){
 cyl(ear,c,0,0,z,r,h).rotation.x=R
 }
 B(ear,white,0,0,.104,.053,.017,.01)
 }
 return g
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
 let police=who==='P',hero=who==='H',elder=who==='G'
 const fabric=uniform?blue:shirt
 const torso=B(body,fabric,0,.38,0,.769,.758,.388,.012)
 let lim=[],specs=G(head)
 cyl(head,skinTone,0,0,0,.302,.356)
 cyl(head,skinTone,0,.203,0,.255,.054,.302)
 cyl(head,skinTone,0,-.203,0,.302,.054,.255)
 cyl(body,skinTone,0,.761,0,.167,.129)
 const update=mask(head)
 if(hair)hairdo(head,hair,who)
 const ears=headphones(body);ears.position.set(0,.792,.041)
 for(let k of [-1,1]){
 if(who==='F'||elder){
 ring(head,black,k*.126,-.002,.282,.109,.011).rotation.y=k*.294
 B(head,black,k*.27,.002,.131,.013,.016,.233)
 }
 if(police){
 B(specs,'090e1c',k*.124,.005,.287,.251,.174,.067,.034).rotation.y=k*.297
 B(specs,'3d485d',k*.126,.046,.325,.124,.017,.009).rotation.z=.39
 B(specs,black,k*.278,.047,.131,.022,.035,.265)
 ball(head,black,k*.066,-.091,.303,.084,.025,.023).rotation.z=-k*.223
 }
 let arm=G(body,k*.58,.579,0),elbow=G(arm,0,-.261,0),leg=G(rig,k*.196,.774,0),knee=G(leg,0,-.386,0)
 B(arm,fabric,0,.02,0,.377,.347,.378,.009)
 B(arm,police||elder?fabric:skinTone,0,-.204,0,.371,.111,.373)
 B(elbow,skinTone,0,-.16,0,.37,.323,.369,.008)
 if(elder||police||uniform)B(elbow,fabric,0,-.055,0,.378,.115,.376)
 if(hero&&!uniform)B(arm,white,0,-.08,0,.381,.045,.384)
 if(police)B(arm,gold,k*.192,.013,0,.011,.117,.111)
 B(leg,trousers,0,-.192,0,.381,.389,.383,.008)
 B(knee,trousers,0,-.142,0,.378,.299,.379)
 if(hero&&!uniform){
 B(leg,'57616b',k*.199,-.217,0,.054,.221,.278,.011)
 B(leg,'a8a6a4',k*.221,-.151,0,.034,.068,.283)
 }
 B(knee,black,0,-.301,.027,.386,.141,.457,.012)
 B(knee,white,0,-.363,.027,.387,.042,.464)
 B(knee,white,0,-.276,.255,.173,.029,.008)
 lim.push({arm,elbow,leg,knee,k})
 }
 if(hero&&!uniform)for(let y of [.26,.38,.5])B(body,white,0,y,0,.775,.043,.396)
 if(uniform||police){
 B(body,police?black:'113f97',0,.069,0,.795,.081,.414)
 B(body,steel,0,.069,.216,.127,.071,.024)
 B(body,police?navy:'1051aa',-.211,.396,.196,.207,.169,.022)
 B(body,police?steel:'51a5ff',-.211,.456,.211,.212,.027,.018)
 B(body,police?'3c5265':'54abfd',0,.416,.197,.018,.566,.008)
 for(let j=0;j<4;j++)ball(body,steel,.028,.237+j*.117,.203,.014)
 for(let k of [-1,1])B(body,police?'243c63':'0a4987',k*.101,.676,.203,.18,.093,.025).rotation.z=.553*k
 if(uniform){
 let num=({H:'36',F:'03',A:'08',D:'25',T:'17',W:'52',Z:'21'})[who]||'12'
 plaque(body,num,.211,.454,.206,.241,.161,'#ffefd3','#122440')
 plaque(body,num,0,.42,-.199,.493,.306,'#0848a5','#f7f7ff',pi)
 }else{
 cyl(body,gold,.206,.486,.209,.095,.038).rotation.x=R
 plaque(body,'CS',.206,.492,.24,.12,.062,'#ffc347','#102734')
 B(body,navy,.291,.081,.198,.159,.177,.102,.018)
 }
 }else if(elder){
 B(rig,brown,0,.492,0,.821,.607,.487,.019)
 for(let j=0;j<4;j++)ball(body,gold,0,.16+j*.14,.202,.022)
 }else if(!hero){
 for(let y of [.096,.61])B(body,who==='X'?gray:white,0,y,0,.776,.051,.395)
 }
 if(who==='X'){
 cyl(head,black,0,.188,0,.33,.184);B(head,black,0,.116,.302,.505,.041,.289,.018)
 cyl(head,'282639',0,-.146,0,.311,.16)
 }
 const a={who,root,rig,body,head,update,sh,lim,specs,ears,scale,uniform}
 cast.push(a);return a
}
let H=actor('H',orange,'737986',silver),J=actor('H',blue,'1854a5',silver,undefined,1,true),P=actor('P',navy,'1a293e',null,'b77042',1.088),Gma=actor('G','9f1e38',brown,silver,'ffcd81',.877),F=actor('F',blue,'184e9c',blond,undefined,1.023,true)
let X=actor('X',black,black,null),Y=actor('Y','11a469',navy,jet),L=actor('L','d52c65','442a57',brun,'f9c67b',.937),Kid=actor('C','ffb51a','694426',brun,'ffd171',.68)
let A=actor('A',blue,navy,silver,'eea263',1.045,true),D=actor('D',blue,navy,brun,'ffd57b',.975,true),Tee=actor('T',blue,navy,jet,'bd6f41',1,true),Warden=actor('W',blue,navy,blond,undefined,.943,true),Z=actor('Z',blue,navy,brun,undefined,.971,true),U=actor('U','762334',black,jet,'e4a064',1.1),N=actor('N','50437c','2c2941',brun)
const hand=(a,k)=>local(a.lim[k<0?0:1].elbow,0,-.237,0)
function person(a,x,z,yaw=0,mood='calm',o={}){
 let {root,body,rig,head,lim,specs,sh,ears}=a
 let voice=track.find(l=>l.role===a.who&&t>=l.start&&t<l.end)
 let open=voice?Math.round(2.67*(voice.amp[Math.floor((t-voice.start)*30)]||0)):0
 const walk=o.walk??0,dist=o.d??0,run=o.run??0,sit=o.sit||0,step=TAU*dist/((1.533+.54*run)*a.scale),breath=sin(t*3.055+a.who.charCodeAt(0))
 at(root,x,o.y||0,z,yaw,0,0,a.scale)
 rig.position.set(0,.057*abs(sin(step))*walk+.082*run*walk*abs(sin(step))-.329*sit+.009*breath,0)
 body.position.y=.768
 body.rotation.set((o.lean||0)+.139*run*walk+.009*breath,o.spin||0,o.rock||0)
 head.rotation.set((o.nod||0)+.022*breath+(voice?.045*sin(10*t):0),(o.turn||0)+.031*sin(2.43*t),o.tilt||0,'YXZ')
 a.update(mood,open,((t+a.who.charCodeAt(0)*.244)%3.57<.109),o.look||0,a.who)
 sh.visible=!o.air;ears.visible=a===H||!!o.ears;specs.visible=!o.bare
 for(let {k,arm,elbow,leg,knee} of lim){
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
 const down=V(0,-1,0),d=v.length(),axis=v.normalize(),r=.261,l=.237,f=Math.max(.029,Math.min(d,r+l-.0001))
 let perp=V(.32*k,-1,-.13);perp.addScaledVector(axis,-perp.dot(axis)).normalize()
 let m=(f*f+r*r-l*l)/(2*f),q=axis.clone().multiplyScalar(m).addScaledVector(perp,Math.sqrt(Math.max(0,r*r-m*m)))
 let qa=new T.Quaternion().setFromUnitVectors(down,q.clone().normalize()),qe=qa.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(down,axis.multiplyScalar(f).sub(q).normalize()))
 arm.quaternion.slerp(qa,w);elbow.quaternion.slerp(qe,w)
 if(w>.99)logIK.push([chapter.id,a.who,Math.max(0,d-r-l)])
}
function close(a,dist=1.567,angle=.166,dy=.035,y=-.113){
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
function skyMap(top,base,stars=false){
 let tx=paint(2048,1024,(c,w,h)=>{
 let grd=c.createLinearGradient(0,124,0,532);grd.addColorStop(0,top);grd.addColorStop(1,base)
 c.fillStyle=grd;c.fillRect(0,0,w,h)
 for(let j=0;j<29;j++){
 let x=w*rnd(j),y=220+rnd(47+j)*253
 for(let i=0;i<9;i++){
 c.fillStyle=stars?'#8298ee0f':'#fffff538';c.beginPath();c.ellipse(x+i*16,y+13*rnd(i*j),19+28*rnd(j+27*i),9+20*rnd(j+i),0,0,TAU);c.fill()
 }}
 if(stars)for(let j=0;j<550;j++){c.fillStyle='#efffff';c.fillRect(w*rnd(j),rnd(j+568)*512,1+j%2,1+j%2)}
 })
 tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;return tx
}
const skies=[skyMap('#647593','#e2ded0'),skyMap('#007ded','#aff7ff'),skyMap('#090e35','#5c77bf',true)]
sky=new T.HemisphereLight(0xfff7ec,0xbab2cc,1.75);stage.add(sky)
sun=new T.DirectionalLight(0xffe6bf,2.12);stage.add(sun,sun.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.1,far:39})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00038;sun.shadow.normalBias=.014
const rim=new T.DirectionalLight(0xfff9cf,1.566);rim.position.set(3,5,-6);stage.add(rim)
const lamp=light(stage,0xffb64e,0,0,0,0,8),flash=light(stage,0x498fff,0,0,0,0,5)
function moodLight(which,warm=0){
 let dark=which===2
 stage.background=skies[which];stage.fog=new T.FogExp2(dark?0x394976:which?0xbae4ed:0xa6adb4,dark?.041:.025)
 sky.color.set(dark?0xb7caff:which?0xfffceb:0xfff7eb);sky.intensity=dark?1.84:2.274
 sun.color.set(dark?0xd4dcff:0xffedcf);sun.intensity=dark?1.17:which?2.17:2.12
 sun.position.set(-5,10,6);sun.target.position.set(0,0,0)
 rim.color.set(dark?0x91acff:0xffefcd);rim.intensity=dark?2.04:1.41
 lamp.position.set(-1,3.25,1);lamp.color.set(0xffbb69);lamp.intensity=warm;flash.intensity=0
}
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
function house(p,x,z,idx){
 let col=[brick,'696e76','a38469','988f7a'][idx%4]
 B(p,col,x,3.37,z-2.05,5.43,6.74,4.1)
 for(let y of [3.177,6.67])B(p,steel,x,y,z,5.45,.18,.343)
 for(let k of [-1,0,1]){
 B(p,navy,x+k*1.54,4.855,z,.995,1.735,.059)
 B(p,idx%3&&k?'56667c':'a98b65',x+k*1.54,4.855,z+.043,.872,1.61,.047)
 B(p,navy,x+k*1.54,4.91,z+.068,.036,1.66,.023)
 B(p,navy,x+k*1.54,4.91,z+.071,.928,.054,.028)
 }
 B(p,'243344',x,1.187,z,4.91,2.417,.129)
 for(let k=-2;k<=2;k++){
 B(p,gray,x+k*1.146,1.236,z+.081,.093,2.456,.144)
 if(k!==2&&k!==0)B(p,'566876',x+.564+k*1.146,1.344,z+.071,1.047,2.256,.041)
 }
 for(let i=0;i<8;i++){
 let pos=V(x+1.68,1.359,z+.128),end=V(x+1.68+.546*sin(i*2.4),1.359+.962*cos(i*2.4),z+.13)
 beam(p,steel,pos,pos.clone().lerp(end,.54).add(V(.086,.063,0)),.019)
 beam(p,steel,pos.clone().lerp(end,.54).add(V(.086,.063,0)),end,.016)
 }
 for(let i=0;i<2;i++)B(p,boards,x-.037,.91+i*.594,z+.137,2.429,.227,.122).rotation.z=.38*(i?1:-1)
 for(let i=0;i<10;i++)B(p,i%2?'793f34':cream,x-2.23+.496*i,2.425,z+.432,.493,.123,.816).rotation.x=.266
 plaque(p,['TẠP HÓA','NHÀ MAY','TIỆM BÁNH','TẠP HÓA'][idx%4],x,2.864,z+.125,3.33,.523,'#384045','#eedbc2')
}
function trash(g,x,z){
 cyl(g,'1f615d',x,.433,z,.335,.872,.266)
 cyl(g,teal,x,.89,z,.363,.08)
 for(let i=0;i<8;i++)B(g,teal,x+.313*sin(i*pi/4),.494,z+.313*cos(i*pi/4),.025,.679,.026)
}
const street=item()
B(street,road,0,-.113,0,59,.216,26)
for(let i=-7;i<8;i++)B(street,'dfbb54',3*i,0,.42,1.76,.012,.078)
for(let k of [-1,1]){
 B(street,paving,0,.027,k*6.03,51,.149,4.367)
 B(street,gray,0,.083,k*3.85,51,.174,.177)
 for(let i=0;i<7;i++){
 let g=G(street,(i-3)*5.568,.106,k<0?-6.62:13.22);g.rotation.y=k<0?0:pi;house(g,0,0,i)
 }
}
for(let i=-4;i<=4;i++)B(street,'c7c2b0',0,.013,i*.784,2.873,.012,.431)
for(let i=0;i<74;i++){
 let x=rnd(i)*23-11.5,z=(i%2?1:-1)*(2.53+3.22*rnd(99+i))
 B(street,[paper,brown,'9ec3c0',gray][i%4],x,abs(z)>3.8?.138:.039,z,.088+.284*rnd(i*3),.046,.161).rotation.set(i*.056,i*1.73,.21)
}
for(let i of [-10,-3.42,3.8,8.6]){
 cyl(street,'3a4551',i,2.346,-4.178,.061,4.5,.116)
 B(street,ink,i,4.472,-3.676,.094,.106,1.07)
 B(street,'!ffdb80',i,4.41,-3.216,.441,.092,.711)
 if(i!==3.8)trash(street,i+.55,-4.774)
 for(let j=0;j<3;j++)chunk(street,'2b3035',i-.36-j*.35,.343,-4.724+j*.15,.379,.344,.448)
}
bake(street)
const patrol=item(),wheels=[],lamps=[]
function car(g,c,cop=false){
 B(g,c,0,.63,0,4.46,.691,1.96,.103)
 B(g,navy,0,.788,0,4.451,.277,1.991)
 B(g,ink,0,.373,0,4.572,.158,1.977,.032)
 B(g,'233751',-.232,1.259,0,2.515,.801,1.816,.119)
 B(g,c,-.216,1.677,0,2.632,.114,1.868,.051)
 for(let k of [-1,1]){
 for(let j of [-1,1]){
 const wh=G(g,1.461*k,.405,j*.974)
 cyl(wh,black,0,0,0,.407,.208).rotation.x=R
 cyl(wh,gray,0,0,j*.116,.242,.032).rotation.x=R
 for(let i=0;i<5;i++)B(wh,steel,.149*sin(i*TAU/5),.149*cos(i*TAU/5),j*.14,.074,.092,.021).rotation.z=-i*TAU/5
 wheels.push(wh)
 }
 for(let i=-1;i<=1;i++)B(g,c,-.241+i*1.161,1.356,k*.901,.091,.62,.055)
 B(g,'!fff8c4',2.23,.744,k*.691,.051,.188,.46)
 if(cop)plaque(g,'CẢNH SÁT',-.255,.773,k*1.002,1.472,.246,'#102440','#fff',k<0?pi:0)
 if(cop)lamps.push(B(g,k<0?'!f32836':'!295aff',-.176,1.813,.387*k,.318,.161,.726,.035))
 }
 pool(g,0,.01,0,6.37,3.441)
}
car(patrol,'eef0ea',true)
const sedan=item();car(sedan,'a82d28')
function drive(g,x,z,yaw=0){
 at(g,x,0,z,yaw);wheels.forEach(w=>w.rotation.z=-x/.41)
 if(g===patrol){
 let f=sin(t*23)>0
 lamps.forEach((l,i)=>l.material=mat(!!i===f?(i?'!566dff':'!ff3434'):(i?'173298':'950e16')))
 flash.position.set(x,2,z+1);flash.intensity=6;flash.color.set(f?0x195dff:0xff1929)
 }
}
const gate=item(),gates=[],windowBar=item(),sign=item()
function security(p,x,y,z){
 let arm=G(p,x,y,z)
 B(arm,navy,0,0,.216,.11,.13,.569)
 B(arm,steel,0,.181,.421,.387,.323,.761,.027).rotation.x=.387
 cyl(arm,black,0,.028,.8,.124,.159).rotation.x=1.97
 cyl(arm,'305578',0,-.01,.88,.079,.026).rotation.x=1.97
 ball(arm,'!ff3923',.14,.086,.812,.021)
}
function wire(p,x,y,z,n){
 for(let j=0;j<n;j++){
 let post=G(p,x+j*1.74,y,z)
 beam(post,black,V(0,0,0),V(0,.75,.58),.047)
 for(let i=1;i<=3;i++){
 B(post,black,.87,i*.242,i*.19,1.759,.022,.024)
 for(let s of [-1,1])B(post,black,.81,i*.242,i*.19,.021,.189,.026).rotation.z=.754*s
 }
 }
}
for(let k of [-1,1]){
 B(gate,cement,k*8.11,2.863,0,11.447,5.725,.784)
 B(gate,'465568',k*8.11,5.814,0,11.52,.183,1)
 for(let j=0;j<4;j++)B(gate,'606b78',k*(2.578+j*3.1),2.958,0,.436,5.916,1.192)
 B(gate,'636977',k*6.052,6.75,0,2.177,2.454,2.09)
 B(gate,'293955',k*6.052,7.121,0,2.37,.869,2.292)
 for(let j of [-1,0,1])B(gate,'!ffde89',k*6.052+.71*j,7.131,1.159,.584,.65,.03)
 B(gate,navy,k*6.052,7.762,0,2.78,.251,2.573)
 security(gate,k*2.59,3.49,.628)
 let g=G(gate);gates.push(g)
 for(let i=0;i<10;i++){
 let mid=k<0&&i>=1&&i<=5,xx=k*(.119+.238*i)
 B(g,'27364a',xx,mid?.721:2.136,0,.23,mid?1.44:4.27,.207)
 if(mid)B(g,'27364a',xx,3.228,0,.23,2.09,.207)
 }
 for(let y of [.343,1.346,2.263,3.873]){
 B(g,'48566a',k*1.195,y,0,2.387,.133,.309)
 for(let j=0;j<5;j++)ball(g,gray,k*(.174+j*.499),y,.159,.045,.045,.026)
 }
 B(g,'657689',k*.058,2.122,0,.108,4.247,.321)
 for(let i=0;i<4;i++)B(g,yellow,k*(.366+i*.53),.741,.114,.26,.367,.031).rotation.z=-.384
}
B(gate,cement,0,5.05,0,4.855,1.566,.955)
B(gate,navy,0,5.871,0,5.66,.229,1.134)
plaque(sign,'NHÀ TÙ',0,5.032,.519,4.284,.997,'#273442','#fff2c9')
B(windowBar,'343f51',0,0,0,1.239,.726,.125)
for(let i=0;i<6;i++)B(windowBar,gray,-.465+.189*i,0,.069,.089,.269,.046)
wire(gate,-12,5.902,0,14)
const apron=item();B(apron,paving,0,-.131,4,34,.261,16)
for(let i=-4;i<=4;i++)B(apron,'e0c062',i*.786,.009,3,.421,.014,.22).rotation.y=.426
function entry(f=0,hatch=0,outside=true){
 on(gate,sign,windowBar)
 gates.forEach((g,i)=>g.position.x=(i?1:-1)*f*2.383)
 at(windowBar,-.834-f*2.383-.988*hatch,1.812,hatch*.235-.051)
 if(outside)on(apron)
}
const yard=item(),camp=G(yard)
B(camp,grass,0,-.119,-8,30,.213,18)
B(camp,paving,0,-.047,-6.9,3.253,.095,14)
B(camp,'bb6547',-4.496,.002,-7.556,5.645,.023,8.665)
for(let x of [-7.181,-1.808])B(camp,white,x,.016,-7.56,.058,.013,8.47)
ring(camp,white,-4.536,.017,-7.55,1.134,.035).rotation.x=R
B(camp,steel,-4.38,1.626,-11,.13,3.25,.13)
B(camp,white,-4.38,3.277,-10.836,2.278,1.34,.093)
B(camp,red,-4.38,3.063,-10.776,.92,.608,.031)
B(camp,white,-4.38,3.063,-10.751,.805,.51,.032)
ring(camp,'fa3c17',-4.38,2.818,-10.34,.383,.04).rotation.x=R
for(let i=0;i<12;i++)beam(camp,white,V(-4.38+.38*sin(i*pi/6),2.81,-10.34+.38*cos(i*pi/6)),V(-4.38+.28*sin(i*pi/6+.74),2.353,-10.34+.28*cos(i*pi/6+.74)),.016)
for(let k of [-1,1]){
 B(camp,cement,k*10,2.917,-8,.56,5.83,16)
 for(let j=0;j<4;j++){
 let x=k*(1.9+j*2.267)
 B(camp,'fdd497',x,3.032,-15,2.292,6.079,2.21)
 for(let y of [1.433,4.388]){
 B(camp,white,x,y,-13.842,1.633,2.281,.18)
 B(camp,'366b84',x,y,-13.711,1.401,2.012,.133)
 B(camp,white,x,y,-13.603,.081,2.016,.12)
 B(camp,white,x,y+.276,-13.609,1.402,.075,.121)
 }
 B(camp,oak,x,6.19,-14.653,2.297,.284,3.366)
 }
 for(let j=0;j<3;j++)tree(camp,k*(j===0?4.676:8.197),-1.898-j*5.141,1.25)
 garden(camp,k*2.95,-2.8);garden(camp,k*2.949,-12.05)
}
for(let j=0;j<4;j++)garden(camp,6.32,-4-j*1.833)
for(let x of [2.1,4.23])B(camp,black,x,.318,-7.48,.102,.636,.478)
B(camp,boards,3.17,.592,-7.49,2.953,.13,.59)
B(camp,boards,3.17,.962,-7.826,2.953,.484,.096)
bake(camp);camp.traverse(m=>{if(m.isMesh)m.receiveShadow=true})
const hoop=item()
ball(hoop,'ff7330',0,0,0,.25)
for(let i=0;i<3;i++)ring(hoop,black,0,0,0,.25,.011).rotation.set(i===0?R:0,i===1?R:0,0)
const book=item();for(let k of [-1,1]){
 B(book,'d0472e',.164*k,0,0,.347,.426,.06).rotation.y=.376*k
 B(book,paper,.164*k,.008,-.027,.321,.396,.06).rotation.y=.376*k
}
const cell=item(),door=item(),hall=item(),blanket=item(),cafe=item()
function room(p,sz){
 B(p,boards,0,-.113,0,21,.219,19)
 B(p,'ffe2ac',0,2,-sz,18,4.83,.17)
 B(p,'498177',0,.567,-sz+.113,18,1.138,.125)
 for(let i=-2;i<=2;i++){
 let x=i*2.986
 B(p,white,x,2.182,-sz+.136,2.414,2.289,.14)
 B(p,p===cell?'24395d':'67cfff',x,2.182,-sz+.214,2.205,2.094,.067)
 B(p,white,x,2.182,-sz+.259,.079,2.104,.06)
 B(p,white,x,2.412,-sz+.261,2.209,.067,.06)
 for(let j=0;j<6;j++)chunk(p,j%2?'478140':'60ae35',x-.78+j*.322,1.362,-sz+.299,.284,.384,.037)
 B(p,oak,x,1.089,-sz+.324,2.459,.119,.372)
 }
 for(let k of [-1,1])B(p,cream,k*6,2,0,.2,4.4,12)
}
room(cafe,4.8);room(cell,3.55)
function table(p,x,z){
 B(p,boards,x,.863,z,5.142,.123,1.286,.034)
 for(let k of [-1,1]){
 for(let i of [-1,1])B(p,navy,x+2.352*k,.41,z+i*.514,.119,.83,.117)
 B(p,teal,x,.448,z+1.074*k,4.98,.135,.497)
 }
}
table(cafe,0,.155);table(cafe,0,-2.726)
for(let i=-2;i<=2;i++){
 let a=i*1.012
 B(cafe,steel,a,.942,.171,.928,.049,.713,.043)
 cyl(cafe,white,a,1,.206,.272,.067)
 for(let j=0;j<3;j++)ball(cafe,['fa8936','89b93b','ffd073'][j],a+.146*cos(j*2.17),1.07,.186+.117*sin(j*2.17),.085,.083,.096)
 cyl(cafe,'91d7fc',a+(i===1?.608:.329),1.113,-.036,.088,.296)
 cyl(cafe,'1677b7',a+(i===1?.608:.329),1.262,-.036,.07,.01)
}
const loaf=item(),pitch=item(),stream=item()
ball(loaf,'ce7124',0,0,0,.277,.115,.143)
for(let i=-1;i<=1;i++)B(loaf,'ffca7b',.126*i,.096,0,.042,.024,.143,.011).rotation.y=-.351
cyl(pitch,'5cceef',0,0,0,.133,.401,.174)
ring(pitch,steel,.188,0,0,.091,.031)
cyl(pitch,white,0,.208,0,.188,.051)
cyl(stream,'!96deff',0,0,0,.018,1)
for(let k of [-1,1]){
 let x=k*1.831
 B(cell,oak,x,.352,-.525,1.561,.416,2.973)
 B(cell,white,x,.606,-.52,1.603,.227,2.99,.066)
 B(cell,'e5eeff',x,.803,-1.618,1.132,.22,.616,.108)
 B(cell,'31a4a3',x,.744,.357,1.572,.103,1.237,.039)
}
B(blanket,'247d88',0,0,0,1.544,.166,1.27,.064)
B(blanket,'6adfcd',0,.085,-.498,1.544,.017,.105)
B(cell,boards,0,.875,-2.65,1.973,.165,.788)
for(let k of [-1,1])B(cell,brown,k*.866,.435,-2.65,.123,.873,.682)
for(let i=0;i<5;i++)B(cell,boards,-3.369,.292+.563*i,-2.496,1.281,.082,.503)
for(let j=0;j<4;j++)for(let i=0;i<8;i++)B(cell,[teal,oak,navy,red,paper][(i+j*3)%5],-3.865+.141*i,.546+j*.563,-2.42,.131,.41-.124*rnd(i+j),.295)
B(hall,paving,0,-.104,0,19,.205,29)
for(let k of [-1,1])for(let i=0;i<6;i++){
 let z=3-i*3.342
 B(hall,'87a9a6',k*1.782,1.926,z, .288,3.858,1.938)
 B(hall,cream,k*1.782,3.283,z-1.67,.302,1.164,1.44)
 B(hall,teal,k*2.28,1.362,z-1.636,.123,2.712,1.365).rotation.y=k*.865
 plaque(hall,'3'+i,k*1.614,1.838,z-.501,.476,.32,'#1b4249','#fff',-k*R)
 B(hall,'!ffe2a1',k*1.639,2.661,z,.267,.448,.271)
}
B(hall,'406077',0,2,-15,4,4,.126)
B(door,'246568',.787,1.347,0,1.582,2.72,.122)
B(door,'184a56',.787,1.913,.067,.895,.391,.037)
plaque(door,'36',.787,1.913,.088,.63,.306,'#184a56','#ffdf94')
B(door,steel,1.397,1.193,.164,.273,.067,.173)
const wall=item()
B(wall,cement,0,1.847,0,24,3.71,.662);B(wall,'8a96a2',0,3.715,0,24,.174,.884)
B(wall,grass,0,-.115,3,24,.223,6)
B(wall,road,0,-.115,-5,32,.22,10)
for(let k of [-1,1]){
 for(let i of [-1,1])B(wall,orange,i*.464,1.902,k*.597,.083,3.876,.103)
 for(let j=0;j<11;j++)B(wall,steel,0,.242+.33*j,k*.595,.884,.059,.121)
}
let wireStrip=G(wall);wireStrip.rotation.y=pi;wire(wireStrip,-11,3.79,.208,13)
for(let i of [-6,-2,1.438,5]){
 let g=G(wall,i,0,0);g.rotation.y=pi;security(g,0,3.459,.39)
}
for(let i=-2;i<=2;i++)house(wall,i*5.52,-9.443,i+2)
for(let g of [cafe,hall,cell,wall]){
 bake(g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
}
// Small objects that change hands
const cane=item(),bag=item(),wallet=item(),cuffs=item(),bangles=[],file=item(),seal=item(),pad=item(),inside=item(),kit=item()
cyl(cane,brown,0,-.457,0,.036,.903);B(cane,oak,0,0,0,.142,.101,.29,.037)
ring(bag,brown,0,.142,0,.171,.023);B(bag,'ad3120',0,-.063,0,.481,.337,.184,.034);B(bag,gold,0,-.05,.11,.106,.084,.031)
B(wallet,oak,0,0,0,.321,.232,.081,.018);B(wallet,'44211c',.117,0,.043,.076,.081,.019)
B(wallet,'9bd666',0,.111,0,.217,.069,.011)
const metal=new T.MeshStandardMaterial({color:0xacc4d8,roughness:.31,metalness:.17})
for(let k of [-1,1]){
 const half=mesh(cuffs,new T.TorusGeometry(.268,.038,10,40,pi),metal,k*.396,0,0)
 bangles.push(half)
 const bottom=mesh(cuffs,half.geometry,metal,k*.396,0,0);bottom.rotation.z=pi
 B(cuffs,metal,k*.174,0,0,.148,.126,.101,.013);ball(cuffs,black,k*.177,0,.054,.024)
}
for(let i=-1;i<=1;i++)ring(cuffs,metal,i*.071,0,0,.056,.016).rotation.x=i?0:R
function lockAt(a,amount,display=true){
 let v=local(a.body,0,.484,.466)
 if(display)at(cuffs,v.x,v.y,v.z,a.root.rotation.y,a.body.rotation.x,0,a.scale)
 for(let k of [-1,1])reach(a,k,local(a.body,.396*k,.484,.466))
 bangles.forEach((m,i)=>{m.rotation.x=(1-amount)*1.48;m.position.y=.019*(1-amount)})
 return v
}
function snap(a,amount){
 let v=lockAt(a,amount),ang=a.root.rotation.y
 view(v,1.214*sin(ang),1.18,1.214*cos(ang),83-6*amount)
}
const sideCuffs=new T.Group()
for(let k of [-1,1])ring(sideCuffs,steel,0,k*.126,0,.112,.022)
P.body.add(sideCuffs);sideCuffs.position.set(.401,.062,.246)
B(inside,'2f3d54',0,.609,-.432,3.74,1.067,.377,.082)
B(inside,'17273e',0,.396,0,3.77,.385,1.463)
B(inside,'17273e',0,2.193,0,3.766,.224,2.484)
for(let k of [-1,1]){
 B(inside,gray,k*1.744,1.219,-.44,.163,2.342,.16)
 B(inside,navy,k*1.744,.506,0,.161,1.187,2.195)
}
for(let i=-6;i<=6;i++)B(inside,gray,i*.274,1.59,-.635,.031,1.163,.039)
B(inside,navy,0,1.959,-.617,3.751,.119,.035)
B(file,oak,0,0,0,1.104,1.388,.063,.051)
B(file,paper,0,0,.041,1.022,1.301,.034)
B(file,steel,0,.626,.087,.378,.162,.052,.015)
plaque(file,'HỒ SƠ   •   36',0,.428,.064,.954,.163,'#f7eedc','#152c44')
const art=paint(480,319,(c,w,h)=>{
 c.fillStyle='#a4d5e8';c.fillRect(0,0,w,h)
 c.fillStyle='#4e5569';c.fillRect(0,208,w,111)
 c.fillStyle='#eff6ff';for(let i=0;i<4;i++)c.fillRect(116,215+i*29,239,17)
 for(let j=0;j<2;j++){
 c.save();c.translate(155+j*157,112+j*26);c.scale(1-j*.19,1-j*.19)
 c.fillStyle='#18283d';c.fillRect(-46,62,39,68);c.fillRect(7,62,39,59)
 c.fillStyle=j?'#aa3035':'#ff6412';c.fillRect(-50,-6,100,89);c.fillRect(-74,0,148,33)
 c.fillStyle='#ffd47a';c.fillRect(-33,-71,66,64)
 c.fillStyle='#191529';for(let k of [-1,1])c.fillRect(k*14-4,-49,7,16)
 c.fillStyle='#fdfbff';c.fillRect(-38,-78,76,22)
 if(!j)for(let i=0;i<3;i++)c.fillRect(-48,23+i*14,96,6)
 else{c.fillRect(-12,-94,29,19);c.fillStyle='#553327';c.fillRect(66,36,9,122)}
 c.restore()
 }
})
panel(file,texMat(art),0,.023,.063,.935,.584)
const verdict=plaque(file,'CHUNG THÂN',0,-.416,.067,.964,.217,'#be2420','#fff');verdict.rotation.z=.092
B(seal,'8f1918',0,0,0,.998,.247,.119,.017);cyl(seal,brown,0,0,.228,.079,.36).rotation.x=R;ball(seal,red,0,0,.42,.194,.134,.126)
const planArt=paint(640,464,()=>{}),pen=item()
B(pad,paper,0,0,0,1.199,.884,.025)
panel(pad,texMat(planArt),0,0,.016,1.172,.861)
cyl(pen,yellow,0,0,0,.02,.495).rotation.z=-.708
function drawPlan(f){
 const c=planArt.image.getContext('2d')
 c.fillStyle='#fff7db';c.fillRect(0,0,640,464)
 for(let i=0;i<13;i++){c.fillStyle='#bddfe5';c.fillRect(0,i*37,640,2)}
 print(c,'KẾ HOẠCH VƯỢT NGỤC',320,47,37,'#212c42',554)
 c.strokeStyle='#182e42';c.lineWidth=8;c.strokeRect(282,131,76,256)
 c.beginPath();c.arc(124,206,32,0,TAU);c.stroke()
 function ln(x,y,z,w){c.beginPath();c.moveTo(x,y);c.lineTo(z,w);c.stroke()}
 ln(124,243,124,324);ln(124,324,85,381);ln(124,324,165,381);ln(79,259,173,259)
 for(let x of [179,222])ln(x,388,x+67,147)
 for(let i=0;i<6;i++)ln(183+i*11,371-i*38,226+i*11,371-i*38)
 c.strokeStyle='#dd321c';c.beginPath()
 for(let i=0;i<101*f;i++)c.lineTo(134+i*3.82,278-186*sin(pi*i/100))
 c.stroke();if(f>.98){ln(516,278,454,261);ln(516,278,525,211)}
 planArt.needsUpdate=true
}
B(kit,blue,0,0,0,.856,.73,.269,.028)
for(let k of [-1,1])B(kit,blue,.531*k,.146,0,.233,.389,.281,.018).rotation.z=k*.371
plaque(kit,'37',.18,.116,.14,.312,.179,'#fff3ca','#132444')
B(kit,navy,0,.316,.128,.254,.1,.031)
const bike=item(),chain=item(),bin=item(),stolen=item(),beatsPhones=headphones(stolen),blaze=item(),flames=[],frags=[]
trash(bin,0,0)
for(let k of [-1,1]){
 ring(bike,black,k*.648,.422,0,.387,.047);ring(bike,steel,k*.648,.422,0,.342,.022)
 for(let i=0;i<8;i++)beam(bike,gray,V(k*.648,.422,0),V(k*.648+.342*sin(i*pi/4),.422+.342*cos(i*pi/4),0),.011)
}
const framePTS=[[-.648,.422],[-.14,.851],[.443,.879],[.648,.422],[.443,.879],[0,.397],[-.648,.422],[0,.397],[-.171,.964]]
for(let i=1;i<framePTS.length;i++)beam(bike,i===3?steel:yellow,V(...framePTS[i-1],0),V(...framePTS[i],0),.066)
B(bike,black,-.18,.997,0,.29,.089,.134,.03)
B(bike,steel,.397,1.017,0,.059,.328,.066);B(bike,black,.412,1.198,0,.104,.073,.642)
for(let x of [-.648,0]){
 cyl(bike,'364153',x,.418,.082,x?.069:.139,.075).rotation.x=R
 ring(bike,steel,x,.418,.132,x?.067:.136,.022)
}
const links=[]
for(let j=0;j<2;j++)for(let i=0;i<12;i++)links.push(B(chain,black,0,0,0,.059,.03,.039))
function chainOn(f){
 links.forEach((l,i)=>{
 const r=(i%12)/11,k=i<12?1:-1
 l.position.set(-.648+.648*r,.418+k*(.068+.074*r)-(1-f)*(.126*sin(pi*r)+.218*r),.154+.038*(1-f))
 l.rotation.z=k*.131-(1-f)*(.514*cos(pi*r)+.335)
 })
}
for(let i=0;i<33;i++)flames.push(chunk(blaze,i%3===0?'!ff510f':i%3===1?'!ffbd16':'!ff7923',0,0,0,.4))
for(let i=0;i<23;i++){let g=item();chunk(g,'bce8f5',0,0,0,.06,.164,.016);frags.push(g)}
function fire(){
 at(blaze,-4.67,1.14,-5.896)
 for(let [i,g] of flames.entries()){
 let r=(rnd(i)+t*.712)%1
 g.position.set(3.61*rnd(7+i)-1.75+.17*sin(7*t+i),r*4.964,.116*cos(8*t+i))
 g.scale.set(.529*(1-r),(.312+sin(pi*r)*.875),.493*(1-r))
 }
 lamp.color.set(0xff3c00);lamp.position.set(-4.6,2.31,-4.514);lamp.intensity=34+sin(18*t)*5
}
// The gate, the outside street and the main table each have a fixed axis.
function start(){
 on(street)
 let w=1-a2(2.08,2.65),d=Math.min(2.4,u)*1.253,z=1.03+d,y=.116*a2(2.02,2.32)
 walk(H,-.659,z,0,d,u<2.37?'smile':u<5.81?'confused':'shock',{y,walk:w,turn:.48*a2(2.25,2.79)-.872*a2(3.1,3.745)+1.195*a2(6.333,7.113),nod:.362*bt(4.513,5,6.39,6.899)})
 walk(Gma,.853,z-.056,0,d,u<2.61?'smile':'shock',{walk:w,y,lean:.106,turn:-.624*a2(2.62,3.51)})
 lift(Gma,1,.414,.092)
 let tip=hand(Gma,1)
 at(cane,tip.x,y+.916+.09*abs(sin(d*4)),tip.z+.075)
 let bond=V(.091,1.164+y,z+.379)
 reach(Gma,-1,bond.clone().add(V(.082,-.089,0)),1-a2(3.09,3.841))
 reach(H,1,bond.clone().add(V(-.116,0,0)),1-a2(3.09,3.841))
 let brake=a2(1.186,3.054)
 drive(patrol,-9.6+9.012*brake,1.061)
 if(u>2.97){
 let approach=a2(3.12,4.716)
 walk(P,-1.21-.932*approach,2.148+2.323*approach,.421+1.212*approach,approach*2.63,'stern',{y:y*approach,walk:1-a2(4.33,4.816),nod:.383*approach})
 sideCuffs.visible=u<4.212
 if(u>4.196){
 let a=a2(4.218,5.184),v=local(H.body,0,.484,.466),m=local(P.body,.362,.124,.284).lerp(v,a)
 at(cuffs,m.x,m.y,m.z,0,.568*(1-a),0,.464+.536*a)
 lockAt(H,a2(5.264,5.642),false)
 reach(P,-1,m.clone().add(V(-.653,.132,.014)),bt(4.167,4.747,5.781,6.495))
 }
 }
 if(u<2.194)aim(.186,1.574,z+5.53-.242*u,.087,1.182,z,54)
 else if(u<3.115)aim(4.525,1.249,3.49,-.22,1.059,1.064,58)
 else if(u<4.53)aim(-1.37,1.514,7.45,-1.21,1.433,3.91,58)
 else if(u<6.039)snap(H,a2(5.264,5.642))
 else if(u<6.771)close(Gma,1.624,-.451)
 else close(H,1.84-.221*(u-6.77),.376,.059)
}
function unfair(){
 on(street)
 let d=cl((u-.254)/3.54)*8.77,xx=-3.61+d
 person(H,-.871,1.07,-2.882,'shock',{turn:-.622+.862*a2(1.24,3.17)})
 lockAt(H,1)
 person(P,1.389,-1.105,-.61,'stern',{turn:-.334+.416*a2(3.18,4.23),look:-.76})
 lift(P,-1,1.271*a2(4.69,5.385),.199,.236)
 if(u<4.82){
 person(L,-.636,-3.496,.62,u<1.28?'calm':'shock',{turn:.43*a2(1.273,2.08)})
 walk(X,xx,-2.624,R,d,'angry',{run:1})
 let b=hand(L,1),v=hand(X,1),f=a2(1.45,1.78)
 reach(X,1,b,bt(1.168,1.407,1.564,1.877))
 let pos=b.lerp(hand(X,1),f)
 at(bag,pos.x,pos.y-.202,pos.z+.051,.373+.418*sin(d*3))
 lift(L,1,.496*a2(1.33,1.79),.352)
 }else{
 let bent=bt(4.609,5.668,5.916,6.735),pass=a2(6.537,7.66)
 person(Y,-.81,-2.62,.677,u>8?'shock':'smile',{lean:.959*bent,sit:bent,nod:.225*bent,turn:-.52*a2(8,8.643)})
 person(L,.771,-2.51,-.754,'smile',{nod:.196*sin(6*u)*pass})
 let pos=V(-.146,.166,-2.034).lerp(V(-.366,1.123,-2.09),a2(5.723,6.736)).lerp(V(.166,1.144,-1.933),pass)
 reach(Y,1,pos,bt(4.897,5.6,7.423,8.201))
 reach(L,-1,pos,a2(6.656,7.549))
 at(wallet,pos.x,pos.y,pos.z+.086,-.207,1.367*(1-a2(5.79,6.597)))
 }
 if(u>3.512||u<2.956)H.root.visible=cuffs.visible=false
 if(u<2.955)P.root.position.x+=.563
 if(u<2.956)aim(-.45+1.862*cl((u-1)/1.9),1.804,.815,-.566+2.644*a2(1.32,2.84),1.187,-2.951,59)
 else if(u<3.516)close(H,1.613,.453)
 else if(u<4.82)close(P,1.928,-.155)
 else if(u<6.78)aim(-.56,1.052,.062,-.454,.784+.382*a2(5.767,6.706),-2.349,57)
 else if(u<8.51)aim(-.192,1.51,1.92,0,1.217,-2.456,55)
 else close(P,2.371,-.627,-.269,-.293)
}
function sentence(){
 if(u<6.185){
 on(street,inside)
 person(H,-.711,.019,0,'fear',{sit:1,turn:-.99*a2(5.25,6.11),y:.134})
 person(Y,.809,.04,0,'sad',{sit:1,y:.132,tilt:-.123})
 lockAt(H,1)
 if(u>=1.835&&u<4.425)inside.visible=H.root.visible=Y.root.visible=cuffs.visible=false
 if(u<1.835)aim(-.325,1.166,3.95,.02,1.151,0,57)
 else if(u<4.425){
 person(P,0,2.356,0,'calm',{nod:.4})
 at(file,0,1.16,3.063,0,-.462)
 let f=bt(2.684,3.327,3.411,3.848),p=local(file,.489*(1-f),-.411+.864*(1-f),.133+.604*(1-f))
 at(seal,p.x,p.y,p.z,0,-.462,-.092)
 reach(P,-1,local(file,-.539,0,0))
 reach(P,1,p)
 verdict.visible=u>=3.266;view(local(file,0,-.034,0),0,1.213,2.109,57-5*f)
 }else close(H,1.703-.184*arc(4.43,5.62),-.239)
 }else{
 entry();drive(patrol,.05,5.93-1.087*(u-6.185),R)
 aim(.672,1.307+1.092*a2(6.2,9),12.686-u*.364,0,3.515,0,63)
 }
}
function games(){
 let d=u*2.95,h=abs(sin(d))
 person(Tee,-4.043,-7.647,-2.764,'smile',{nod:.133})
 lift(Tee,-1,.89*h,.313)
 at(hoop,-3.317,.277+1.023*h,-7.863,0,d,d)
 person(Warden,3.101,-7.35,0,'smile',{sit:1,nod:.26,y:.132})
 at(book,3.114,1.201,-6.819,.062,-.337);for(let k of [-1,1])reach(Warden,k,local(book,k*.328,0,0))
 person(Z,4.997,-4.164,1.194,'smile',{lean:.331+.074*sin(d),nod:.286});lift(Z,1,.89)
}
function welcome(){
 moodLight(1);entry(a2(.711,4.022));on(yard)
 let d=cl((u-1.245)/5.841)*6.089
 walk(H,0,1.953-d,pi,d,u<5?'fear':'confused',{walk:bt(1.187,1.55,6.658,7.082),turn:.557*sin(2.271*u)})
 games()
 let x=-2.605+1.214*(u-6.185)
 walk(F,x,-5.876,1.27-.817*bt(6.89,7.358,8.851,9.496),x,'smile',{turn:-.486})
 lift(F,-1,2.663,.341+.326*sin(10*u),.322)
 if(u>=5.56&&u<8.988)H.root.visible=false
 if(u>=8.988)F.root.visible=false
 if(u<5.56){
 let l=a2(1.34,5.56)
 aim(.487,1.573+l*2.241,5.83-d,0,1.764-l*.715,-1.04-d,55+l*8)
 }else if(u<6.597){F.root.visible=false;aim(-3.847,2.546,-3.423,-4.043,1.437,-8.431,56)}
 else if(u<7.374)aim(2.74,1.883,-2.067,4.012,1.301,-6.399,54)
 else if(u<8.988)aim(x+.558,1.713,-2.948,x,1.341,-5.876,54)
 else close(H,1.807,-.473)
}
function lunch(){
 moodLight(1,3);on(cafe)
 let pass=a2(.377,2.143)
 person(J,-.639,-.856,.066,u<8?'confused':'shock',{sit:1,turn:-.64+.91*a2(.857,1.455)+.358*bt(3.89,4.33,6.9,7.591),tilt:.133*bt(7.135,7.63,8.592,9.07)})
 person(F,.913,-.922,-.26,u>10.265?'laugh':'smile',{sit:a2(.151,1.255),turn:-.363+.729*bt(4.29,4.841,6.859,7.395),nod:.081*sin(u*7)})
 person(A,-2.138,-.864,.644,'smile',{sit:1,lean:.22*pass})
 let p=V(-1.721,1.224,-.283).lerp(V(-1.066,1.126,-.162),pass)
 at(loaf,p.x,p.y+.093*arc(.35,2.11),p.z)
 reach(A,1,p,1-a2(2.125,2.631))
 reach(J,-1,p,bt(1.165,2,3.373,4.762))
 lift(F,u<4?-1:1,1.168*(bt(1.412,1.749,3.612,4)+bt(4.848,5.161,6.85,7.35)),.828)
 person(D,2.344,-.826,-.644,'smile',{nod:.339})
 let pour=bt(4.62,5.4,6.812,7.309)
 at(pitch,1.866,1.579,-.119,0,0,.918*pour)
 reach(D,-1,V(1.941,1.521,-.177));at(stream,1.62,1.46,-.072);stream.scale.y=.398*pour
 if(u<1.712)close(J,2.157,.076,.107,-.176)
 else if(u<3.949)aim(-1.623,1.491,1.831,-1.835+.365*a2(1.928,3.4),1.33,-.581,53)
 else if(u<5.13)close(J,2.074,.421)
 else if(u<7.264)aim(2.235,1.71,1.967,2.055,1.549,-.438,55)
 else if(u<8.65)aim(.075,1.639,2.81,.138,1.299,-.821,55)
 else close(F,2.094-.366*a2(9.963,10.632),-.217,.073,-.114)
}
const landing=item()
for(let k of [-1,1]){
 B(landing,'7ca7a5',k*2.071,1.854,0,2.526,3.721,.198)
 B(landing,'13344c',k*.849,1.383,.116,.103,2.811,.123)
 B(landing,cream,k*1.342,2.244,.155,.278,.441,.158,.033)
}
B(landing,'fceace',0,3.173,0,1.654,.895,.196)
B(landing,'13344c',0,2.77,.109,1.826,.098,.148)
function unlocked(){
 moodLight(2,14)
 if(u<3.149){
 on(cell);person(J,.741,1.39,-.816,'confused',{turn:.581})
 let d=a2(1.671,2.701),leave=a2(2.547,3.541)
 walk(P,1.05+1.216*leave,3.464,-2.106-2.488*leave,leave*1.216,'stern',{walk:leave,turn:.259})
 at(door,-.795,0,2.73,1.311*(1-d))
 reach(P,1,local(door,1.417,1.22,.216),bt(1.916,2.397,2.68,2.944))
 if(u<1.516){P.root.visible=door.visible=false;aim(-1.53,2.664,4.094,.197,1.02,-.39,71)}
 else{at(landing,0,0,2.73);aim(-.421,1.77,6.932,.337,1.437,2.795,62)}
 }else{
 on(hall)
 let open=a2(4.186,5.53)
 at(door,-.824,0,1.367,1.491*open)
 let d=a2(5.088,7.195)
 walk(J,-.197,2.114-2.716*d,pi,d*2.716,'confused',{walk:bt(5.1,5.414,6.742,7.204),turn:.88*sin(3*u)*d,nod:.18*(1-d)})
 reach(J,-1,local(door,1.337,1.206,.201),bt(3.154,3.946,4.334,4.937))
 if(u<5.296)view(local(door,1.286,1.318,.173),.873,.31,1.178,62)
 else if(u<7.416)aim(.047,1.69,-2.772,-.213,1.208,1.438-1.641*d,59)
 else{door.visible=false;aim(.44,1.726,2.79-(u-7.416)*.62,.521,1.641,-7,64)}
 }
}
function escape(){
 moodLight(2,15);on(cell)
 person(F,1.848,-.523,-.249,u<2.479?'confused':u<4.45?'smile':u<6.76?'laugh':'smile',{sit:1,y:.326,turn:-.466,lean:-.185*a2(5.113,6.094),rock:.053*sin(11*u)*a2(4.912,5.339)})
 person(J,.297,-.029,1.012,u<2.55?'smile':'confused',{lean:.355-.174*a2(3.772,4.515),tilt:.155*a2(2.651,3.298),turn:.42,nod:.289*bt(.5,1.23,2.49,2.993)})
 at(blanket,1.833,.892+.41*a2(6.719,8.91),.064,0,.22+.546*a2(6.697,8.73))
 reach(F,1,local(blanket,.594,.11,-.481),a2(6.299,7.029))
 let f=a2(.783,2.451)
 at(pad,1.037,1.239-.341*a2(2.815,3.342),.516,-.129,-.536,0,.9)
 drawPlan(f)
 let p=local(pad,-.35+.703*f,-.083+.313*sin(pi*f),.131)
 at(pen,p.x+.165,p.y+.144,p.z,-.382,0,.043)
 reach(J,-1,local(pad,-.48,.025,0));reach(J,1,p)
 if(u>2.716)pen.visible=false
 if(u<1.011)aim(.214,1.928,3.148,.974,1.376,0,55)
 else if(u<2.72)view(pad.position,.118,1.286,1.633,58)
 else if(u<3.503)close(F,1.77,-.219)
 else if(u<5.316)close(J,1.854,.187)
 else if(u<8.977)close(F,1.978+.516*a2(6.5,8.71),.256,.211,-.216)
 else close(J,1.678,.326)
}
function climb(){
 moodLight(2,7);on(wall)
 let d=cl(u/1.913)*2.931,h=cl((u-2.066)/3.427)*2.711,phase=h*pi/.329
 walk(J,0,4.016-d,pi,d,'confused',{walk:1-a2(1.566,2.071),y:h,ears:true,air:u>2.12,turn:-1.145*a2(5.061,5.934),nod:-.396+.563*a2(4.563,5.939)})
 for(let k of [-1,1]){
 let f=a2(1.624,2.156)
 reach(J,k,V(-k*.434,h+1.558+.219*k*cos(phase),.641),f)
 let l=J.lim[k<0?0:1],a=f*(.521+.449*k*cos(phase))
 l.leg.rotation.x-=a;l.knee.rotation.x+=a*.781
 }
 if(u<1.981)aim(-1.198,1.046,6.14-d*.75,.064,1.664+.374*u,.431,61)
 else if(u<4.708)aim(1.678,1.271+h,3.676,.041,1.253+h,.628,61)
 else if(u<5.774)aim(-.441,5.041,-1.908,.023,4.474,.563,56)
 else if(u<8.098)aim(2.844,3.23,-2.398,1.452,3.731,-.834,54)
 else aim(3.974,5.263,-.095,1.27,3.322,-1.327,60)
}
function mayhem(){
 moodLight(2,4)
 if(u<1.321){
 on(wall);let d=a2(0,1.074)
 person(J,0,-1.204,2.721,'smile',{y:2.01*(1-d),ears:true,air:true,sit:.416*arc(.864,1.312),lean:.29*arc(.86,1.27)})
 for(let k of [-1,1])lift(J,k,.593,.217+.793*(1-d))
 aim(-1.99,1.438+1.28*(1-d),-3.693,0,1.167+1.846*(1-d),-1.032,59);return
 }
 on(street)
 let d=cl((u-1.31)/4.266)*4.328,x=cl((u-3.117)/2.643)*8.542-3.451
 walk(J,-.283,-3.386+d,0,d,u<4.25?'smile':'shock',{walk:1-a2(4.713,5.296),ears:u<4.247,turn:-.668+1.35*a2(4.06,4.525)-1.423*a2(5.197,5.752),nod:.377*bt(1.312,1.55,1.973,2.281),lean:-.18*bt(5.4,5.72,6.27,6.67)})
 if(u<2.152)for(let k of [-1,1])lift(J,k,.07+.066*sin(21*u),-.081,.11)
 if(u>3.103&&u<5.798){
 walk(X,x,.229,R,x,'angry',{run:1})
 let v=local(J.body,0,.773,.049)
 reach(X,1,v,bt(3.797,4.195,4.26,4.634))
 if(u>=4.247){
 v.lerp(hand(X,1),a2(4.247,4.61));at(stolen,v.x,v.y,v.z,1.94*u,.886)
 }
 }
 if(u<5.225){
 aim(.274+.945*a2(4.204,5.193),1.627,.13+d,-.286+1.548*a2(4.19,5.071),1.381,-3.386+d,54)
 }else if(u<6.832){
 let carX=-6.4+(u-5.17)*8.127,f=a2(6.026,6.752)
 drive(sedan,carX,2.478);at(bin,2.586+2.831*f,.164*f+.641*sin(pi*f),2.799+f*.744,0,0,-1.6*f)
 aim(.224+4.283*f,1.572,7.874,.485+4.081*f,.891,2.147,65)
 }else if(u<9.1){
 for(let [k,a] of [[-1,U],[1,N]]){
 person(a,1.531+k*.822,-5.536,pi+k*.374,'angry',{y:.113,lean:.125+.186*arc(7.03,7.521)})
 lift(a,k,1.713+.528*sin(9*u+k*.692),.193)
 }
 for(let [i,g] of frags.entries()){
 let f=cl((u-7.222)/1.18)
 if(f>0)at(g,1.713+(rnd(i)-.5)*2.314*f,1.69*(1-f)+sin(pi*f)*rnd(i)*1.163+.161,-6.368+f*(1.54+1.846*rnd(i+4)),i*f,i*2*f,f)
 }
 aim(.681,1.936,-2.394,1.559,1.433,-5.961,63)
 }else{
 fire();J.root.visible=false
 for(let [i,a] of [Y,L,N].entries()){
 let d=(u-9.01)*1.56
 walk(a,-7.63+i*2.356+d,-3.76+i*.429,R,d,'calm',{turn:.104})
 }
 aim(-3.123,1.622,1.028,-4.988,1.868,-4.779,64)
 }
}
function pursue(z,d,delta=0){
 for(let [i,a] of [U,N,X].entries()){
 let x=[-.764,1.11,.113][i]
 walk(a,x,z+(i===2?1.818:0),pi,d,'angry',{run:1-delta,walk:1-delta})
 }
}
function rescue(){
 moodLight(2,10);on(street)
 let d=cl(u/3.629)*4.099,help=bt(3.158,4.457,6.604,7.416),repair=a2(4.565,5.72),up=a2(2.76,3.906)
 if(u<8.866){
 person(Kid,.926,-3.737,-.358,u<5.88?'cry':u<7.441?'smile':'fear',{sit:1-up,nod:.441-.42*up,turn:-.441,lean:.211*(1-up)})
 if(u<3.099){
 lift(Kid,1,1.211,.076,1.696)
 walk(Y,-1.284+1.407*u,-2.512,R,u*1.407,'calm')
 walk(L,2.744-u*1.679,-4.736,-R,u*1.679,'calm',{y:.104})
 }
 walk(J,-4.631+d,-3.232,1.374-.994*a2(2.902,3.875),d,'sad',{sit:help,walk:1-a2(2.727,3.61),nod:.432,lean:.674*help,turn:-1.042*a2(6.481,7.16)})
 at(bike,.103,.015,-2.519-.199*up,-.212,-1.529*(1-up));at(chain,...bike.position.toArray(),-.212,-1.529*(1-up));chainOn(repair)
 reach(J,1,local(bike,-.02,.313+.14*repair,.162),help)
 reach(J,-1,local(bike,-.646,.438,.135),help)
 if(u<2.556)aim(.497,1.258,.791,.935,.89,-3.419,46)
 else if(u<4.42)aim(-.991,1.223,.993,-.126,1.042,-2.626,57)
 else if(u<6.391)view(local(bike,-.268,.46,.114),-.204,.486,1.372,56)
 else if(u<7.54)close(J,1.812,-.693)
 else{
 let f=(u-7.537)*1.312
 for(let [i,a] of [X,U,N].entries())walk(a,[-1.523,0,1.543][i],3.277-f+(i!==1?.682:0),pi,f,'angry')
 aim(-.366,1.156,-1.173,0,1.382,2,58)
 }
 }else{
 let d=(u-8.866)*3.379
 walk(J,-2.839+d,-1.006,R,d,'fear',{run:1,turn:.565})
 walk(Kid,-3.827+d,-.323,R,d,'fear',{run:1})
 reach(J,-1,V(-3.251+d,1.002,-.807));reach(Kid,1,V(-3.418+d,1.017,-.773))
 walk(U,-6.427+d,-1.29,R,d,'angry',{run:1})
 aim(-1.024+d,1.157,2.368,-3.293+d,.946,-.849,54)
 }
}
function returnToGate(){
 moodLight(2,9)
 let f=a2(0,1.717),z=4.487-3.659*f,slide=a2(2.949,3.447)
 entry(0,slide)
 walk(J,-.363,z,pi-.906*bt(5.853,6.418,7.918,8.885),3.659*f,'fear',{run:1-f,walk:1-f,turn:.603*bt(5.866,6.275,8.001,8.463),tilt:.127*sin(t*4)})
 walk(Kid,.917,z+.311,pi+.292,3.659*f,'sad',{walk:1-f,run:1-f})
 let pos=V(-.926,1.372,.297+.257*(.5+.5*cos(u*17)))
 reach(J,1,pos,bt(1.368,1.721,2.888,3.37))
 lift(J,-1,.265+1.323*bt(5.729,6.24,8.083,8.764),.376)
 if(u>8.857)for(let k of [-1,1])lift(J,k,1.38+.123*sin(u*12),.127)
 person(P,-.794,-.514,0,'stern',{nod:.048+.107*sin(3*u),y:-.113})
 let d=u<2?u*2.16:4.32+(u-2)*.368
 pursue(10.232-d,d)
 if(u<1.251)aim(-2.637,1.491,1.226,-.123,1.174,z+.46,63)
 else if(u<2.942)aim(-2.067,1.814,2.066,-.626,1.552,.54,55)
 else if(u<5.898){
 J.root.visible=false
 aim(-.796,1.804,1.873-.368*a2(3.397,4.161),-.808,1.823,-.397,53)
 }else{
 gate.visible=windowBar.visible=sign.visible=P.root.visible=false
 if(u<8.975)aim(.311,1.41,-2.711,.149,1.18,1.09,54)
 else close(J,1.964-.14*a2(9,10.71),.098,-.035,-.214)
 }
}
function insideGate(){
 moodLight(2,16);on(yard)
 let f=a2(0,.699)-a2(1.838,2.491),d=cl((u-.121)/2.133)*4.087
 entry(f,0,false)
 let sit=a2(2.18,2.942)
 walk(J,.867,1.352-d,pi+2.409*a2(1.671,2.797),d,u<3.26?'fear':'confused',{walk:1-a2(1.754,2.35),run:1-a2(2.06,2.302),sit,y:-.374*sit,nod:.238*abs(sin(5*u))*sit-.203*a2(3.893,4.643),turn:.29*bt(5.6,6.149,8,9.274),lean:.183*sit})
 let kidD=cl((u-.183)/4.128)*6.217
 walk(Kid,-.562,1.637-kidD,pi,kidD,u<4?'sad':'smile',{walk:1-a2(3.59,4.178),run:1-a2(3.508,4.013)})
 const crouch=a2(3.728,4.767),drop=bt(2.661,3.069,3.516,4.546)
 person(P,-1.789+1.262*a2(1.36,3.599),-1.663+.966*bt(.27,.862,1.705,2.324),-.722+3.054*a2(1.567,3.647),'calm',{sit:crouch,y:-.251*crouch,nod:.047+.191*crouch,turn:.332*bt(4.4,5.008,5.696,6.17),bare:u>3.236})
 reach(P,1,V(-1.082,1.193,-.357),bt(.386,.823,1.392,1.95))
 if(u>2.698)lift(P,-1,1.499*drop,-.09,1.371*drop)
 if(u>3.236){
 let v=hand(P,-1);at(glasses,v.x,v.y,v.z,1.962,0,.096)
 }
 if(u>2.311)lift(P,1,1.437*bt(4.33,4.902,5.773,6.222),.838)
 const k=cl((u-1.896)/3.267)
 for(let [i,a] of [D,A,F].entries()){
 let start=V(-2.914+i*2.52,0,-9.6),p=start.lerp([V(-1.589,0,-4.778),V(.631,0,-5.847),V(-.54,0,-6.428)][i],k)
 walk(a,p.x,p.z,[1.034,-.623,0][i],4.86*k,'smile',{run:1-k,walk:1-k,sit:k*.92,nod:.123})
 if(i===0)reach(a,1,local(Kid.body,.387,.542,0),k)
 }
 pursue(3.986-3.221*a2(0,2.849),u*2.163,a2(2.554,2.938))
 if(u<2.577)aim(-.085,1.414,-5.563,.105,1.393,-.414,59)
 else if(u<4.71)close(P,1.974,.12,.061,-.119)
 else if(u<6.301)aim(-.673,1.718,-2.955,-.538,1.032,-5.09,69)
 else if(u<8.022){P.root.visible=glasses.visible=false;close(J,1.88,.321)}
 else close(P,1.77-.23*a2(8.521,10.47),.186,-.092)
}
const glasses=item()
for(let k of [-1,1])B(glasses,black,k*.128,0,0,.241,.17,.042,.025)
function reversal(){
 moodLight(2,19);on(yard);if(u<7.69)entry(0,0,false)
 let turn=a2(.661,1.594)
 person(J,-.934+.326*bt(2.88,3.367,6.55,6.831),-1.922+.206*bt(2.84,3.354,6.531,6.873),.879,u<2.07?'confused':u<6.44?'calm':'smile',{turn:.38-.338*bt(2.091,2.421,4.001,4.42),nod:.451*bt(.51,1.116,2.466,3.034)+.31*bt(4.067,4.504,6.437,6.638),sit:1-turn,y:-.373*(1-turn)})
 person(P,.697,-1.979,-.337,u<6.331?'confused':u<7.844?'shock':'laugh',{bare:true,sit:1-turn,y:-.247*(1-turn),turn:-.54+.569*bt(6.214,6.713,7.616,8.743),nod:.411*bt(6.141,6.701,7.916,8.351)-.088*a2(8.059,8.52),rock:.028*sin(17*t)*a2(7.779,8.235)})
 let take=a2(3.486,4.049),snapTime=a2(6.198,6.492)
 const v=local(P.body,-.404,.09,.315)
 sideCuffs.visible=false
 let held=v.clone().lerp(local(P.body,0,.484,.466),a2(4.103,5.963))
 at(cuffs,held.x,held.y,held.z,-.337,0,R*(1-take),.456+.632*take)
 if(u>4.006)lockAt(P,snapTime,false)
 reach(J,1,held.clone().add(V(-.201,0,.038)),bt(2.946,3.665,6.483,7.064))
 let f=a2(7.09,9.281)
 walk(F,-.93,-4.367+2.046*f,.427,2.046*f,'smile',{walk:1-f})
 if(u>7.72){
 J.root.visible=false
 let p=local(F.body,.225,.335+.292*f,.632)
 at(kit,p.x,p.y,p.z,.097)
 for(let k of [-1,1])reach(F,k,local(kit,k*.538,0,0))
 }else F.root.visible=false
 if(u<1.347)close(J,1.905,.259)
 else if(u<2.187)view(hand(P,-1),-.554,.459,1.031,49)
 else if(u<3.525)close(J,1.714,-.107)
 else if(u<4.692)view(held,-.384,.427,1.611,51)
 else if(u<5.874)close(P,1.817,-.31)
 else if(u<6.866){J.root.visible=false;snap(P,snapTime)}
 else if(u<7.71)close(J,1.806,.285)
 else if(u<8.604)close(P,2.418,-.034,.115,-.384)
 else aim(-.083,1.537,2.763-.331*f,-.115,1.26,-2.121,57)
}
function cover(){
 on(street);drive(patrol,1.044,-2.03)
 person(H,-.304,0,.311,'shock',{tilt:-.082,nod:.076});lockAt(H,1)
 person(P,.613,-.963,-.388,'stern',{turn:.246});lift(P,1,1.324)
 aim(.967,1.33,3.226,.016,1.41,0,54)
}
const directors=[start,unfair,sentence,welcome,lunch,unlocked,escape,climb,mayhem,rescue,returnToGate,insideGate,reversal]
for(let a of cast)a.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
for(let g of [street,patrol,sedan])g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
function direct(sec){
 t=thumb?5.88:sec;frame=Math.round(t*30);chapter=shots.find(s=>s.end>t)||shots.at(-1);u=t-chapter.start
 logIK=[];sideCuffs.visible=chapter.id>=11&&!thumb
 for(let a of cast)a.root.visible=false
 for(let g of parts)g.visible=false
 moodLight(0)
 if(thumb)cover();else directors[chapter.id-1]()
}
const shade=st.ctx.createRadialGradient(W*.5,HH*.43,W*.21,W*.5,HH*.51,Math.max(W,HH)*.694)
shade.addColorStop(0,'#1b113200');shade.addColorStop(1,'#10082466')
function title(txt,x,y,size,color,width){
 st.drawText(txt,x,y,{size,color,maxWidth:width,weight:900,family:'M',align:'center',baseline:'middle',strokeWidth:size*.123,strokeColor:'#101016',shadowBlur:6,shadowColor:'#120f1f'})
}
const accents=/phạm pháp|bị bắt|chung thân|Chung thân|Lên xe|lần thứ ba|năm phút|tự do|vượt ngục|được khóa|cướp túi|ngoài|giúp đỡ|trốn|vào tù|tội phạm|việc tốt|bắt cháu|Bắt cháu/i
function subtitles(){
 let line=track.find(o=>t>=o.start&&t<o.end)
 if(!line)return
 let cue=line.cues.find(([x,y])=>t>=x&&t<y)
 if(!cue)return
 const c=st.ctx,txt=cue[2],y=st.isPortrait?HH*.747:st.safe.bottom-53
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
function render(sec){
 direct(sec);renderer.render(stage,cam)
 const c=st.ctx;c.drawImage(renderer.domElement,0,0,W,HH);c.fillStyle=shade;c.fillRect(0,0,W,HH)
 if(thumb){
 title('LÀM VIỆC TỐT',W*.5,HH*.149,103,'#fffffa',887)
 title('CŨNG BỊ BẮT?!',W*.5,HH*.212,112,'#ffcc42',933)
 }else{
 subtitles()
 if(t>=135.86){c.fillStyle='#000';c.fillRect(0,0,W,HH)}
 }
}
st.start(render)
const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height
window.snap=(sec,png=false)=>{
 st.seekTo(sec);out.getContext('2d').drawImage(st.canvas,0,0,out.width,out.height)
 return out.toDataURL(png?'image/png':'image/jpeg',.958).split(',')[1]
}
window.inspectFilm=()=>{
 const contacts={},issues=[]
 for(let f=0;f<4080;f++){
 direct(f/30)
 for(let [tag,type,miss] of logIK)if((contacts[tag]?.miss??-1)<miss)contacts[tag]={type,miss:+miss.toFixed(4),time:t}
 if(!cam.position.toArray().every(Number.isFinite))issues.push(f)
 }
 return {contacts,issues}
}
