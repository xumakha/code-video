import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const plan=await (await fetch('/out/lifespan/plan.json')).json()
const {track,shots,events}=plan
const st=new ExplainerStage({id:'lifespan',aspect:'9:16',duration:plan.frames/30,fps:30}), W=st.W,H=st.H
const font=new FontFace('M','url(/valley-ta/Montserrat-Black.ttf)',{weight:'900'})
document.fonts.add(await font.load())

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(Math.round(W*scale),Math.round(H*scale),false)
const cam=new T.PerspectiveCamera(44,W/H,.028,140)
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
function paint(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'));let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
const radial=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [n,a] of [[0,1],[.32,.6],[.66,.14],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function pool(p,x,y,z,w,d,color=0x080921,opacity=.78){let o=panel(p,new T.MeshBasicMaterial({map:radial,transparent:true,color,opacity,depthWrite:false}),x,y,z,w,d);o.rotation.x=-pi/2;return o}
function glow(p,x,y,z,size,color=0xffbc61,opacity=.5){let o=put(p,new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,color,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
function tube(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),20,r,8),c)}
function light(p,c,i,x,y,z,d){return put(p,new T.PointLight(c,i,d,1.8),x,y,z)}
// The cast shares the joint layout of the series. Positive Z faces the audience.
const skin='ffb67e',gold='f6b641',white='fff9ec',ink='251d30',dark='17293c',wood='b96a40',oak='83432c',teal='127c79',mint='42dbbc',red='e33543',paper='fee5af'
const stage=new T.Scene(),parts=[],ring=(p,c,x,y,z,r,w)=>mesh(p,cache(geom,'ring'+r+','+w,()=>new T.TorusGeometry(r,w,8,36)),c,x,y,z)
const wardrobe={K:['159b68','161427',1.48],M:['c69aef','241c32',1.66],O:['ffe298','e5ddd1',1.69],B:['2077da','472535',1.72]}
function actor(type){
 const [cloth,hc,height]=wardrobe[type],mom=type==='M',boy=type==='K',trim=boy?'116852':mom?'a078c4':type==='O'?'6f3828':'194b99',leg=mom?'ffdfab':boy?'232535':'37364b'
 const phase=type.charCodeAt(0)*.74
 const root=G(stage),rig=G(root),body=G(rig,0,.62,0),head=G(body,0,.66,0),sh=pool(root,0,.006,.01,1.02,.62)
 root.scale.setScalar(height/1.552);head.scale.setScalar(.865);root.name=type
 B(body,cloth,0,.235,0,.45,.48,.3,.065);B(body,trim,0,.03,0,.44,.069,.30,.024)
 if(boy){
 B(body,white,0,.23,.15,.165,.444,.022,.009)
 B(body,trim,0,.398,-.122,.493,.196,.255,.071)
 for(let k of [-1,1]){
 B(body,trim,k*.097,.246,.169,.029,.42,.023,.008)
 B(body,'2ac080',k*.122,.409,.149,.077,.124,.036,.011).rotation.z=-k*.36
 B(body,white,.164*k,.284,.16,.077,.027,.013,.005)
 }
 }else if(mom){
 B(body,trim,0,.449,0,.324,.083,.303,.041)
 for(let i=-4;i<=4;i++)B(body,'d4acf2',i*.043,.219,.151,.009,.31,.009,.004)
 B(body,cloth,-.128,.131,.165,.139,.121,.032,.015)
 }else if(type==='O'){
 for(let k of [-1,1]){
 B(body,'874022',k*.112,.208,0,.23,.385,.336,.042)
 B(body,'683722',k*.112,.349,.137,.097,.266,.082,.02).rotation.z=-k*.737
 B(body,'40293a',k*.043,.402,.169,.092,.067,.04,.018).rotation.z=k*.125
 }
 for(let i=0;i<3;i++)ball(body,gold,0,.081+.085*i,.176,.016)
 }else for(let k=0;k<3;k++)B(body,white,0,.1+.104*k,.148,.431,.036,.017)
 B(head,skin,0,0,0,.548,.494,.49,.084)
 if(type!=='O')B(head,hc,0,.207,-.014,.6,.197,.536,.077)
 B(head,hc,0,.05,-.19,.578,.369,.17,.065)
 for(let k of [-1,1]){
 B(head,hc,k*.259,.077,-.032,.079,.224,.39,.03)
 ball(head,'f79b69',k*.276,-.045,.002,.04,.063,.048)
 if(mom)ball(head,gold,k*.287,-.106,.018,.019)
 if(mom||type==='O')B(head,'432638',.238*k,-.018,.135,.017,.017,.302,.006)
 }
 if(mom){
 ball(head,hc,0,-.064,-.33,.176,.164,.152)
 for(let k of [-1,1]){
 ring(head,'44273a',k*.117,-.026,.275,.097,.009)
 B(head,hc,k*.166,.206,.215,.264,.11,.138,.042).rotation.z=-k*.345
 }
 B(head,'44273a',0,-.023,.274,.038,.012,.016)
 }else if(type==='O'){
 for(let k of [-1,1]){
 for(let j of [-1,1]){
 B(head,'3b2a32',k*.119+j*.091,-.024,.267,.015,.149,.018,.006)
 B(head,'3b2a32',k*.119,-.024+j*.071,.267,.195,.015,.018,.006)
 }
 B(head,hc,k*.052,-.112,.263,.103,.047,.065,.018).rotation.z=-k*.235
 }
 B(head,'3b2a32',0,-.014,.271,.062,.015,.022)
 ball(head,'ed9259',0,-.079,.265,.038,.033,.028)
 }else if(boy){
 for(let j=-3;j<=3;j++)ball(head,hc,j*.076,.149+.023*cos(j*3),.215,.077,.062,.069)
 for(let k of [-1,1])for(let j=0;j<4;j++)ball(head,hc,k*.268,.136,-.185+.116*j,.068,.083,.081)
 let cap=G(head,0,.039,0);cap.rotation.z=-.069
 B(cap,red,0,.249,0,.65,.212,.612,.096)
 B(cap,'ba2336',0,.177,0,.658,.059,.618,.021)
 B(cap,'ff4e45',0,.172,-.374,.605,.048,.357,.023)
 B(cap,hc,0,.203,.31,.189,.076,.023,.011)
 B(cap,red,0,.172,.328,.233,.04,.017,.008)
 for(let j=0;j<4;j++)ball(cap,'8b1b2b',-.07+.04*j,.176,.339,.008)
 ball(cap,'c1292e',0,.36,0,.041,.023,.041)
 }else B(head,hc,-.087,.224,.218,.383,.138,.135,.049).rotation.z=.22
 const eyes=[]
 for(let k of [-1,1]){
 let eye=G(head,k*.114,-.023,.245),brow=B(head,hc,k*.116,.078,.253,.102,.023,.018,.009)
 ball(eye,ink,0,0,0,.032,.05,.015);ball(eye,'!ffffff',-.008,.019,.014,.009)
 if(mom)B(eye,hc,k*.029,.028,0,.033,.009,.012,.004).rotation.z=k*.44
 for(let j=0;j<3;j++)ball(head,'d47759',k*(.142+j*.022),-.105+.011*(j%2),.245,.0055,.0055,.003)
 eyes.push({eye,brow,k})
 }
 let mouth=G(head,0,-.148,.245)
 ball(mouth,'451c30',0,0,.002,.057,.04,.012);ball(mouth,'e97572',0,-.019,.012,.033,.013,.004)
 let closed=B(head,'592435',0,-.144,.25,.098,.016,.012,.006)
 const smile=tube(head,'612530',[[-.065,-.134,.247],[0,-.156,.249],[.065,-.134,.247]],.008)
 let limbs=[]
 for(let k of [-1,1]){
 let arm=G(body,k*.302,.39,0),elbow=G(arm,0,-.217,0),thigh=G(rig,k*.119,.62,0),knee=G(thigh,0,-.24,0),foot=G(knee,0,-.28,0)
 B(arm,cloth,0,-.095,0,.169,.266,.232,.042)
 B(elbow,cloth,0,-.09,0,.163,.206,.209,.037)
 B(elbow,trim,0,-.179,0,.166,.056,.21,.018)
 B(elbow,skin,0,-.253,.005,.14,.13,.172,.033)
 B(thigh,leg,0,-.09,0,.214,.28,.255,.03)
 B(knee,leg,0,-.134,0,.202,.30,.23,.024)
 B(foot,type==='G'?'774539':type==='M'?'fff0c4':white,0,-.035,.031,.216,.13,.306,.034)
 B(foot,type==='G'?'402536':'acbfde',0,-.081,.031,.22,.039,.31,.015)
 if(boy)B(foot,'20a777',0,.01,.057,.19,.03,.063,.009)
 limbs.push({arm,elbow,thigh,knee,foot,k})
 }
 function pose(x,y,z,yaw,{walk=0,stride=0,sit=0,turn=0,tilt=0,nod=0,alarm=0,voice=-1,gesture=0,lean=0,reach=0,typing=0,happy=0,shut=0,tear=0,still=false}={}){
 root.visible=true;root.position.set(x,y,z);root.rotation.y=yaw
 const a=track[voice],amp=a?.amp[Math.floor((t-a.start)*30)]||0,breath=still?0:sin(t*3.2+phase)
 rig.position.y=+.24*(cos(sit*pi/2)-1)+.52*(cos(.53*walk*cos(stride))-1)
 body.rotation.x=lean+walk*.058+.012*breath
 head.rotation.set(nod+.016*breath-amp*.048,turn,tilt+(still?0:.017*sin(t*2)),'YXZ')
 let blink=1-.945*Math.pow(Math.max(0,cos(t*1.84+phase+1.42)),240)
 for(let {eye,brow,k} of eyes){
 eye.scale.y=(1-.952*shut)*blink*(1+.21*alarm);brow.rotation.z=-k*(.06+.31*alarm)+tilt*.5
 brow.position.y=.066+.025*alarm+.012*amp+(still?0:.006*k*sin(2*t))
 }
 mouth.visible=amp>.06||thumb&&alarm>.76;smile.visible=!mouth.visible&&happy>.5;closed.visible=!mouth.visible&&!smile.visible
 mouth.scale.set(.75+.28*amp,.24+.26*alarm+amp*.75,1);closed.rotation.z=tilt*.5
 for(let {arm,elbow,knee,thigh,foot,k} of limbs){
 let sw=k*cos(stride)*walk,up=Math.max(0,-k*sin(stride))*walk
 thigh.rotation.x=-pi/2*sit-.53*sw-.48*up;knee.rotation.x=pi/2*sit+.9*up
 foot.rotation.x=-thigh.rotation.x-knee.rotation.x
 arm.rotation.set( .43*sw-.12*alarm-.41*sit-(k<0?gesture*1.34:reach*1.34)-.46*typing,0,k*(.072+.15*alarm+.03*breath+(k<0?.39*gesture:0)))
 elbow.rotation.set(0,0,0)
 elbow.rotation.x=-.1-.47*alarm-.4*sit-(k<0?.29*gesture:.32*reach)-.28*typing+.045*typing*sin(14*t+k)
 }
 }
 const drops=[-1,1].map(k=>ball(head,'96e5ff',k*.134,-.12,.25,.013,.024,.012))
 return {root,rig,head,body,limbs,pose,sh,type,drops}
}
const K=actor('K'),M=actor('M'),O=actor('O'),buyer=actor('B'),cast=[K,M,O,buyer]
let line,u,chapter,cold
function person(a,x,z,yaw,o={}){
 const voice=track.findIndex(v=>v.role===a.type&&t>=v.start&&t<v.end&&v.id!==39)
 let d=voice<0?0:sin(pi*cl((t-track[voice].start)/(track[voice].end-track[voice].start)))
 a.root.rotation.set(0,0,0)
 const walk=o.walk||0
 a.pose(x,o.y||0,z,yaw,{turn:.04*sin(2.1*t),tilt:.023*sin(2*t),gesture:d*.32,nod:0,...o,voice,nod:(o.nod||0)+.052*d*sin(8*t),stride:(o.dist||0)*2*pi/(1.036*a.root.scale.x)})
 a.sh.visible=!o.sit&&!o.bed
 a.drops.forEach((drop,i)=>{drop.visible=!!o.tear;drop.position.y=-.087-.106*cl((o.tear||0)*1.3-i*.4);drop.scale.set(.013,.025,.012).multiplyScalar(cl((o.tear||0)*5-i))})
 return a
}
function walk(a,x,z,yaw,d,o={}){person(a,x,z,yaw,{walk:1,dist:d,gesture:0,...o})}
let logIK=[]
// Two-link arm solve in the torso frame. The elbow bends away from the chest.
const down=V(0,-1,0)
function reach(a,k,point,weight=1,tag='contact'){
 if(weight<=0)return
 const {arm,elbow}=a.limbs[k<0?0:1]
 let target=a.body.worldToLocal(stage.localToWorld(point.clone())).sub(arm.position)
 let d=target.length(),u=target.normalize(),l=.217,r=.253
 let plane=V(k*.44,-1,-.31);plane.addScaledVector(u,-plane.dot(u)).normalize()
 let f=Math.max(.041,Math.min(d,l+r-.00001)),m=(f*f+l*l-r*r)/(2*f)
 let upper=u.clone().multiplyScalar(m).addScaledVector(plane,Math.sqrt(Math.max(0,l*l-m*m)))
 let lower=u.clone().multiplyScalar(f).sub(upper)
 let qu=new T.Quaternion().setFromUnitVectors(down,upper.normalize())
 let ql=qu.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(down,lower.normalize()))
 arm.quaternion.slerp(qu,weight);elbow.quaternion.slerp(ql,weight)
 if(weight>.992)logIK.push([tag,a.type,Math.max(0,d-l-r)*a.root.scale.x])
}
function handle(a,k){return stage.worldToLocal(a.limbs[k<0?0:1].elbow.localToWorld(V(0,-.253,0)))}
// Camera and props share metre coordinates. Props are reset before every seek.
function item(){const g=G(stage);parts.push(g);return g}
function at(g,x,y,z,yaw=0,rx=0,rz=0,size=1){
 g.visible=true;g.position.set(x,y,z);g.rotation.set(rx,yaw,rz,'YXZ');g.scale.setScalar(size);return g
}
function local(g,x=0,y=0,z=0){return g.localToWorld(V(x,y,z))}
function hold(a,k,g,dx=0,dy=0,dz=0,weight=1){reach(a,k,local(g,dx,dy,dz),weight,g.name||'grip')}
function aim(x,y,z,a,b,c,fov=48){
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 cam.fov=st.isPortrait?fov:2*Math.atan(Math.tan(fov*pi/360)*.78)*180/pi
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function close(a,side=.32,zoom=1.13){
 const v=local(a.head,0,-.107,0)
 aim(v.x+side,v.y+.09,v.z+zoom,v.x,v.y,v.z,51)
}
function focus(g,dx,dy,dz,fy=0,fov=47){
 const v=local(g,0,fy,0)
 aim(v.x+dx,v.y+dy,v.z+dz,v.x,v.y,v.z,fov)
}
function shot(x,y,z,d=3.9,offset=.03){aim(x+offset,y+.32,z+d,x,y,z,55)}
function a2(a,b){return e((u-a)/(b-a))}
const between=(a,b,c,d)=>a2(a,b)-a2(c,d)
function label(p,str,x,y,z,w,h,bg='#17304a',fg='#fff5cc',weight=900){
 const tex=paint(768,Math.floor(768*h/w),c=>{
 const H=c.canvas.height
 c.fillStyle=bg;c.fillRect(0,0,768,H)
 c.font=weight+' '+H*.759+'px M';c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';c.fillText(str,384,H*.534,714)
 })
 return panel(p,new T.MeshBasicMaterial({map:tex}),x,y,z,w,h)
}
function disc(p,c,x,y,z,r,h){let a=cyl(p,c,x,y,z,r,h);a.rotation.x=pi/2;return a}
function phone(p,old=false){
 let g=G(p);g.name='phone'
 B(g,old?'414457':'8353dd',0,0,0,.147,.281,.027,.013)
 B(g,'15122a',0,0,.012,.143,.278,.011,.005)
 let tex=paint(290,590,c=>{
 let grad=c.createLinearGradient(0,0,290,590);grad.addColorStop(0,old?'#2a6579':'#341699');grad.addColorStop(.48,old?'#80b99d':'#9141ff');grad.addColorStop(1,old?'#254d87':'#ef609d');c.fillStyle=grad;c.fillRect(0,0,290,590)
 for(let [i,color] of ['#fff4','#fc82c4aa','#80c7ff66'].entries()){c.fillStyle=color;c.beginPath();c.arc(220-i*60,439,160-i*32,0,2*pi);c.fill()}
 c.textAlign='center';c.fillStyle='#fff';c.font='900 68px M';c.fillText(old?'08:45':'09:36',145,160,254)
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){c.fillStyle=['#2edebb','#ffdb58','#faf8ff','#57a2ff','#ff6659'][(j*2+k)%5];c.beginPath();c.roundRect(22+k*65,324+j*79,48,48,13);c.fill()}
 if(old){c.strokeStyle='#e8ffff';c.lineWidth=4
 for(let a of [[8,37,81,118,64,147,126,238],[77,121,120,109,191,196,293,231],[4,489,62,445,24,387]]){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}}
 })
 panel(g,new T.MeshBasicMaterial({map:tex}),0,0,.018,.128,.255)
 B(g,'0f172a',0,.119,.019,.053,.011,.006,.003)
 for(let j=0;j<2;j++)disc(g,ink,.039,.095-.05*j,-.016,.019,.012)
 return g
}
function bottle(p,full=true){
 let g=G(p);g.name='bottle'
 cyl(g,full?'ef772a':'a96b42',0,.08,0,.079,.156)
 cyl(g,white,0,.084,0,.08,.086);cyl(g,'ffd995',0,.166,0,.057,.029)
 if(full){
 cyl(g,'f9f1dd',0,.196,0,.071,.043)
 for(let i=0;i<16;i++)cyl(g,white,.069*sin(i*pi/8),.196,.069*cos(i*pi/8),.004,.036)
 }else{cyl(g,'391d14',0,.181,0,.045,.003);ring(g,'f2b771',0,.181,0,.05,.007).rotation.x=pi/2}
 for(let k=0;k<2;k++)B(g,'d43b41',0,.083,.082,.055-k*.035,.02+k*.035,.006)
 return g
}
function machine(p,pc=false){
 let g=G(p)
 if(pc){
 B(g,dark,0,.027,0,.46,.054,.25,.023);B(g,'435376',0,.172,-.051,.082,.291,.055,.01)
 B(g,ink,0,.38,0,.91,.538,.064,.022)
 const tx=paint(512,288,c=>{
 c.fillStyle='#3266a9';c.fillRect(0,0,512,288)
 for(let j=0;j<4;j++){c.fillStyle=['#60c9ff','#956bf8','#a2ebb2','#357981'][j];c.beginPath();c.arc([114,391,60,438][j],320-j*14,208-j*18,0,2*pi);c.fill()}
 c.fillStyle='#ffe9a3';c.beginPath();c.arc(259,108,49,0,2*pi);c.fill()
 })
 panel(g,new T.MeshBasicMaterial({map:tx}),0,.382,.033,.859,.482)
 B(g,'354967',.624,.268,-.062,.254,.536,.44,.023)
 for(let i of [0,1])ring(g,'!6eebfc',.624,.158+.212*i,.163,.083,.009)
 B(g,'30344b',0,.022,.264,.565,.044,.167,.018)
 for(let r=0;r<3;r++)for(let j=0;j<10;j++)B(g,r===0?'949cc1':'556f8c',j*.053-.237,.048,.216+.048*r,.043,.014,.041,.006)
 }else{
 B(g,ink,0,0,0,.443,.206,.049,.018)
 B(g,'!5975df',0,0,.027,.262,.158,.009)
 disc(g,'!ffdf59',-.036,0,.035,.055,.004)
 for(let k of [-1,1]){
 B(g,k===1?'fa4342':'25c1de',.187*k,0,0,.093,.211,.066,.029)
 disc(g,dark,.19*k,k*.036,.036,.024,.012)
 for(let v of [-1,1])disc(g,ink,.19*k+.015*v,-k*.035,.036,.009,.013)
 }}
 return g
}
function bike(p,motor=0){
 const g=G(p),w=motor===2?.66:.49,r=motor===2?.301:.216,c=['17c5af','f2b525','e53538'][motor],wheels=[]
 for(let k of [-1,1]){
 const tire=G(g,k*w,r,0);wheels.push(tire)
 ring(tire,'202435',0,0,0,r*.832,.168*r)
 ring(tire,'d9e4ec',0,0,0,r*.659,.023)
 for(let i=0;i<5;i++)B(tire,'708da3',0,0,0,r*1.34,motor?.038:.01,.026).rotation.z=i*pi/5
 disc(tire,'354355',0,0,0,.072,.122)
 }
 tube(g,dark,[[-w,r,.062],[-.12,r+.053,.062],[.31,r+.042,.062],[w,r,.062]],.036)
 tube(g,c,[[-w,r,0],[-.22,.61,0],[.239,.563,0],[w,r,0]],.047)
 tube(g,c,[[-.26,.725,0],[-.163,r+.02,0],[.335,.764,0]],.044)
 tube(g,'54617c',[[w,r,0],[.361,.644,0],[.302,.965,0]],.032)
 B(g,dark,-.297,.729,0,motor===2?.631:.302,.103,.241,.046)
 B(g,dark,.303,.958,0,.057,.06,.532,.02)
 if(motor){
 B(g,c,-.13,.459,0,.624,.279,.293,.126)
 B(g,c,.146,.668,0,.487,.226,.326,.086)
 B(g,white,-.071,.508,.159,.328,.041,.019,.008).rotation.z=.157
 ball(g,dark,.418,.791,0,.12,.12,.12)
 ball(g,'!ffef9f',.494,.792,.038,.074,.087,.092)
 B(g,red,-.51,.56,0,.14,.062,.17,.018)
 }
 g.userData.wheels=wheels;return g
}
function auto(p){
 let g=G(p)
 B(g,'f34645',0,.48,0,2.82,.581,1.42,.205)
 B(g,'da2634',-.112,.801,0,1.836,.664,1.27,.23)
 for(let k of [-1,1]){
 B(g,'204466',-.13,.912,k*.62,1.381,.351,.068,.034)
 B(g,'ca3135',-.171,.92,k*.666,.071,.38,.032)
 for(let j of [-1,1]){disc(g,'191b29',.94*j,.301,.666*k,.301,.18);disc(g,'accee4',.94*j,.301,.768*k,.166,.049)}
 B(g,'ffe888',1.381,.513,k*.419,.105,.172,.32,.044)
 }
 return g
}
function robot(p){
 let g=G(p)
 for(let k of [-1,1]){
 B(g,red,.057*k,.066,0,.087,.132,.11,.021)
 B(g,teal,.119*k,.171,0,.067,.152,.09,.022)
 }
 B(g,'ffd144',0,.161,0,.189,.199,.149,.028)
 B(g,teal,0,.347,0,.273,.192,.207,.044)
 B(g,ink,0,.35,.103,.212,.106,.023,.011)
 for(let k of [-1,1])disc(g,'!9fffe5',.052*k,.35,.12,.023,.011)
 cyl(g,dark,0,.475,0,.008,.082);ball(g,red,0,.525,0,.032)
 return g
}
function cone(p){
 const g=G(p)
 cyl(g,'f7a244',0,.157,0,.094,.279,.022)
 for(let j=0;j<3;j++)cyl(g,'ce7328',0,.206+.034*j,0,.075+.01*j,.009)
 ball(g,'ff8396',0,.331,0,.118)
 ball(g,'fff0bd',-.025,.44,0,.088)
 ball(g,red,.023,.527,0,.035);return g
}

// Checkout hardware and dynamic printed surfaces.
function canvasPanel(g,x,y,z,w,h,W=1024){
 const texture=paint(W,Math.round(W*h/w),()=>{}),ctx=texture.image.getContext('2d')
 const mesh=panel(g,new T.MeshBasicMaterial({map:texture}),x,y,z,w,h)
 let prior
 return {mesh,update(key,fn){if(key===prior)return;prior=key;ctx.save();fn(ctx,ctx.canvas.width,ctx.canvas.height);ctx.restore();texture.needsUpdate=true}}
}
function txt(c,s,x,y,size,color='#fffbf0',max=910){
 c.font='900 '+size+'px M';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,max)
}
function heart(c,x,y,size,col){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.fillStyle=col;c.beginPath();c.moveTo(0,47);c.bezierCurveTo(-98,-12,-32,-76,0,-31);c.bezierCurveTo(32,-76,98,-12,0,47);c.fill();c.restore()
}
function hourglass(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineWidth=8;c.strokeStyle='#ffe39d';c.lineJoin='round'
 c.beginPath();c.moveTo(-32,-42);c.lineTo(32,-42);c.lineTo(-32,42);c.lineTo(32,42);c.closePath();c.stroke()
 c.fillStyle='#ffaa4e';c.beginPath();c.moveTo(-17,-30);c.lineTo(17,-30);c.lineTo(0,-6);c.fill()
 c.beginPath();c.moveTo(-23,36);c.lineTo(23,36);c.lineTo(0,22);c.fill();c.restore()
}
const till=item(),reader=G(till,-.017,.78,-.03)
B(till,teal,0,.378,0,.82,.756,1.18,.054)
B(till,oak,0,.057,0,.848,.112,1.206,.035)
B(till,'edaf68',0,.739,0,.919,.082,1.276,.03)
for(let k=-3;k<=3;k++)B(till,'208480',.103*k,.393,.591,.017,.56,.018,.006)
const drawer=G(till)
B(drawer,wood,0,.583,.56,.612,.179,.148,.022)
B(drawer,gold,0,.576,.654,.147,.046,.046,.014)
B(drawer,oak,0,.504,.375,.586,.038,.395)
for(let k of [-1,1])B(drawer,wood,k*.288,.58,.375,.021,.142,.371)
B(reader,dark,-.066,.028,0,.639,.056,.825,.026)
B(reader,'3f536b',0,.229,-.306,.104,.408,.083,.023)
B(reader,'122439',0,.464,-.283,.756,.507,.094,.046)
B(reader,'ad8350',0,.464,-.232,.699,.447,.012,.006)
const screen=canvasPanel(reader,0,.464,-.223,.683,.433)
B(reader,'1f3941',-.178,.07,.158,.389,.045,.428,.02)
const pad=canvasPanel(reader,-.178,.094,.158,.349,.387,350)
pad.mesh.rotation.x=-pi/2
let scan=glow(reader,-.206,.14,.186,.652,0xffb445)
function display(value,flash=0,transfer=-1){
 const lit=value!==null,received=transfer>=0,col=flash>.01?'#ffcb66':'#5affd9'
 scan.visible=flash>0;scan.material.opacity=flash*.642
 pad.update(lit+'_'+col,(c,w,h)=>{
 c.fillStyle=lit?'#096363':'#163640';c.fillRect(0,0,w,h)
 c.strokeStyle=lit?col:'#5fa8af';c.lineWidth=12;c.strokeRect(3,3,w-6,h-6)
 c.fillStyle=lit?col:'#5fa8af';c.beginPath();c.roundRect(94,168,186,160,57);c.fill()
 for(let j=0;j<4;j++){c.beginPath();c.roundRect(94+48*j,[74,37,53,88][j],40,156,22);c.fill()}
 c.translate(85,232);c.rotate(-.57);c.beginPath();c.roundRect(-23,-67,46,123,23);c.fill()
 })
 let n=Math.floor(transfer*10)
 screen.update([value,col,received?Math.floor(transfer*60):-1].join('/'),(c,w,h)=>{
 const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#163454');bg.addColorStop(1,'#0a192d')
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 if(!received){
 if(lit){
 heart(c,120,112,100,'#ff5671');hourglass(c,900,112,110)
 txt(c,'TUỔI THỌ',512,115,67,'#a8dfe3')
 txt(c,value,512,326,294,col)
 txt(c,'YEARS',512,540,102)
 for(let i=0;i<12;i++){c.fillStyle=col;c.fillRect(52+78*i,h-35,64,13)}
 }else{heart(c,433,307,158,'#ff6471');hourglass(c,616,307,161);txt(c,'•   •   •',512,488,75,'#598690')}
 }else{
 txt(c,'MẸ',185,103,75,'#ffc59e');txt(c,'KHOA',809,103,75,'#98fff0')
 txt(c,n<10?10-n:'< 1',182,254,168,'#ffb691',292)
 txt(c,60+n,806,254,173,col);hourglass(c,503,238,101)
 txt(c,n<10?'NĂM':'NGÀY',184,391,57);txt(c,'NĂM',804,391,57)
 c.fillStyle='#35495e';c.fillRect(55,455,914,5)
 for(let i=0;i<10;i++){
 let f=cl(transfer*10-i)
 heart(c,93+i*93,547,76,f===1?col:'#ff6688')
 if(f>0&&f<1)heart(c,314+379*f,352-226*sin(f*pi),75,'#ff839d')
 }
 }
 })
}
function receipt(p,long=false){
 const g=G(p),w=long?.359:.233,h=long?.622:.343
 B(g,'f2d59d',0,0,0,w+.006,h+.007,.008,.003)
 let s=canvasPanel(g,0,0,.005,w,h,510)
 s.update(1,(c,w,h)=>{
 c.fillStyle='#fff8df';c.fillRect(0,0,w,h)
 txt(c,'36',255,85,106,'#13686a')
 txt(c,long?'GIAO DỊCH':'HÓA ĐƠN',255,173,51,'#634532')
 let l=long?['KHOA','1 + 2 + 3 + 4','10 NĂM']:['1 + 2 + 3 + 4','10 NĂM']
 l.forEach((v,i)=>txt(c,v,255,284+i*123,i===l.length-1?85:53,i===l.length-1?'#ba423b':'#46333f',461))
 c.fillStyle='#443543'
 for(let i=0;i<72;i++)c.fillRect(46+i*5.8,h-132,1+(i*3%5),69)
 for(let j=0;j<18;j++)c.fillRect(32+j*26,223,13,4)
 })
 g.name='receipt';return g
}
const ticket=receipt(stage,true),slip=receipt(stage),slipB=receipt(stage),cell=phone(stage),old=phone(stage,true),empty=bottle(stage,false),med=bottle(stage),consoleG=machine(stage),pc=machine(stage,true),scoot=bike(stage,1),motor=bike(stage,2)
parts.push(ticket,slip,slipB,cell,old,empty,med,consoleG,pc,scoot,motor)
const phoneLight=glow(cell,0,0,.054,.53,0x8baaff,.42)
const sets={}
function room(name,wall='f4c79c',floor='d8965b',z=-2.58){
 let g=sets[name]=item()
 B(g,wall,0,2.5,z,20,5,.12)
 B(g,teal,0,.103,z+.08,20,.206,.075)
 B(g,floor,0,-.062,0,20,.124,15)
 for(let i=0;i<18;i++)B(g,'966850',0,.0005,z+.52*i,20,.001,.009)
 B(g,white,0,2.99,z+.091,20,.095,.107)
 return g
}
function lamp(p,x,y,z,c=gold){
 cyl(p,dark,x,y+.867,z,.015,1.62)
 cyl(p,c,x,y+.112,z,.075,.24,.265);ball(p,'!fff6ab',x,y,z,.11)
 glow(p,x,y-.069,z,.93,0xffb949,.345)
}
function pot(p,x,y,z,size=1){
 let g=G(p,x,y,z);g.scale.setScalar(size)
 cyl(g,'eb794e',0,.122,0,.168,.244,.105);cyl(g,oak,0,.241,0,.147,.027)
 for(let i=-3;i<4;i++){
 let v=ball(g,i%2?'22846c':'49ab6f',i*.046,.446+.093*cos(i*1.6),.07*sin(i*2),.079,.26,.06)
 v.rotation.z=-.33*i;v.rotation.x=.42*sin(i)
 }
}
function windowSet(p,x,y,z,w=1.5){
 B(p,'7d5043',x,y,z,w+.176,1.82,.108,.046)
 B(p,'!9ad4ff',x,y,z+.06,w,1.66,.03)
 for(let i of [-1,0,1])B(p,'fff0d8',x+i*w/2,y,z+.11,.052,1.69,.062)
 B(p,white,x,y+.15,z+.111,w,.042,.073)
 for(let i of [-1,1])B(p,'377c8c',x+i*w*.491,y+.122,z+.14,.21,1.948,.18,.052)
 B(p,wood,x,y-.865,z+.12,w+.368,.091,.238,.018)
}
function products(p,x,z,pharmacy=false){
 let g=G(p,x,0,z)
 B(g,teal,0,1.217,-.194,1.884,2.436,.083,.015)
 for(let k of [-1,1])B(g,wood,.944*k,1.237,0,.092,2.476,.499)
 for(let i=0;i<5;i++)B(g,'f2b475',0,.153+i*.535,0,1.879,.083,.536,.014)
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
 let x=-.759+.295*j,y=.197+.535*i,col=[teal,'e35e44','8db5de','ffbc3c','f2efe5','9260a6'][(j+i*4)%6]
 if(pharmacy&&i%2===0){at(bottle(g),x,y,.058,0,0,0,1.42);continue}
 let h=.279+.068*((2*j+i)%3)
 B(g,col,x,y+h/2,.024,.257,h,.266,.012)
 B(g,white,x,y+h*.635,.161,.165,.068,.008)
 if(pharmacy)B(g,'df4836',x,y+h*.635,.169,.027,.109,.012)
 }
 if(pharmacy)label(g,'+   QUẦY THUỐC',0,2.649,.212,1.953,.367,'#116f62','#fffadf')
 return g
}
const shop=room('shop','fcd3a1','dfac75')
products(shop,-2.311,-2.115);products(shop,1.983,-2.116,true)
windowSet(shop,-.114,1.493,-2.46,1.642);pot(shop,-.371,.68,-2.204,.83)
for(let i of [-1,1])lamp(shop,i*.872,2.287,-.66,'ee6640')
at(bike(shop,0),-1.062,0,-1.362,-.186)
B(shop,'408e81',-2.841,.828,-1.451,1.042,1.656,.284)
const aisle=room('aisle','f9deac','d69d67',-1.84)
products(aisle,-3.167,-1.51);products(aisle,3.253,-1.54)
for(let i=-1;i<2;i++){
 let x=i*1.364
 B(aisle,[teal,'e28951','326d9e'][i+1],x,1.198,-1.689,1.317,2.394,.123,.033)
 B(aisle,'d18149',x,.401,-1.311,1.306,.802,.702,.028)
 B(aisle,paper,x,.817,-1.318,1.362,.058,.781,.015)
 B(aisle,paper,x,1.739,-1.318,1.362,.058,.781,.015)
 let sign=G(aisle,x,.684,-.934)
 B(sign,gold,0,0,0,.748,.236,.054,.021)
 label(sign,['10 PHÚT','1 NGÀY','1 NĂM'][i+1],0,0,.029,.705,.197)
 lamp(aisle,x,2.237,-1.311)
 for(let j=-1;j<=1;j++){
 B(aisle,[mint,'ff6b60',gold][j+1],x+.346*j,1.943,-1.303,.29,.35,.313,.017)
 B(aisle,white,x+.346*j,1.943,-1.14,.196,.102,.021)
 }
}
at(cone(aisle),-1.364,.847,-1.23);at(robot(aisle),0,.847,-1.223)
B(aisle,dark,1.364,.862,-1.215,.281,.034,.19,.015)
at(auto(aisle),5.86,0,-1.071,-.285)
label(aisle,'10 NĂM',5.86,1.72,-1.63,1.181,.374)
windowSet(aisle,5.86,1.221,-1.779,3.082)


// Khoa's desk and the rooms at home.
function table(p,x,y,z,w,d){
 B(p,wood,x,y-.052,z,w,.104,d,.023)
 for(let k of [-1,1])for(let j of [-1,1])B(p,oak,x+k*(w/2-.083),y/2-.049,z+j*(d/2-.073),.076,y-.098,.083,.012)
 pool(p,x,.005,z,1.2*w,1.6*d)
}
function framed(p,x,y,z,w=1){
 let g=G(p,x,y,z);g.scale.setScalar(w)
 B(g,oak,0,0,0,.924,.73,.078,.022);B(g,white,0,0,.044,.856,.671,.022)
 B(g,'70b4ba',0,0,.065,.77,.604,.022)
 disc(g,gold,.157,.119,.083,.102,.012)
 for(let j of [-1,1])B(g,j<0?'21716b':'47a37a',.131*j,-.173,.081,.414,.169,.028,.021).rotation.z=j*.336
}
function stool(p,x,z){
 B(p,teal,x,.346,z,.539,.078,.466,.033)
 for(let k of [-1,1])for(let j of [-1,1])B(p,oak,x+k*.19,.162,z+j*.166,.044,.324,.044)
}
const roomK=room('roomK','87bcba','cc9064')
windowSet(roomK,-1.661,1.565,-2.46,1.732)
framed(roomK,.432,1.88,-2.47,1.37)
table(roomK,.178,.736,-.56,1.912,.752)
stool(roomK,0,-1.195)
pot(roomK,-.625,.736,-.647,.67)
const bin=G(roomK,1.404,0,-.216)
cyl(bin,'355569',0,.221,0,.215,.442,.144);cyl(bin,'132834',0,.446,0,.197,.014)
for(let j=0;j<3;j++)B(bin,'d2cbb6',j*.075-.068,.443,.057-.055*j,.083,.1,.127,.026).rotation.z=.432*j
for(let k of [-1,1])B(roomK,oak,2.68+.501*k,1.139,-1.592,.121,2.278,.167)
B(roomK,'f9d8ab',2.68,1.079,-1.763,1,2.162,.104)
B(roomK,oak,2.68,2.206,-1.591,1.107,.151,.168)
lamp(roomK,.731,2.27,-.476)
const salon=room('salon','dad7bd','bc875f')
windowSet(salon,-1.69,1.58,-2.46,1.88)
framed(salon,.297,1.658,-2.477,1.325)
table(salon,-1.009,.742,.11,1.647,.868)
for(let x of [-1.45,-.61]){stool(salon,x,-.653);B(salon,teal,x,.625,-.856,.486,.512,.067,.029)}
B(salon,'f3d19f',-1,.746,.085,.432,.01,.841)
B(salon,'cb754e',-1,.752,.076,.392,.004,.821)
pot(salon,-2.426,0,-.4,1.31)
for(let k of [-1,1])B(salon,oak,1.611+k*.637,1.152,-2.475,.088,2.305,.127)
B(salon,oak,1.611,2.292,-2.475,1.32,.083,.141)
salon.children[0].visible=false
salon.children[1].visible=false
B(salon,'dad7bd',-4.51,2.5,-2.58,11,5,.12)
B(salon,'dad7bd',6.118,2.5,-2.58,7.806,5,.12)
B(salon,'dad7bd',1.61,3.673,-2.58,1.26,2.76,.12)
B(salon,'55738c',1.611,1.33,-4.44,4.394,2.972,.08)
B(salon,oak,1.55,.72,-4.307,1.18,1.328,.103)
B(salon,'dbe6da',1.55,.588,-3.99,1.092,.293,.649,.094)
const door=G(salon,.994,0,-2.37)
B(door,'b95c30',.605,1.125,0,1.206,2.25,.086,.026)
for(let y of [.581,1.622])B(door,'944a32',.601,y,.05,.961,.837,.046,.017)
ball(door,gold,1.052,1.11,.089,.066)
const bedroom=room('bedroom','98b4bf','92654f',-1.99)
windowSet(bedroom,1.719,1.648,-1.876,1.434)
framed(bedroom,-.37,1.962,-1.853,.827)
B(bedroom,oak,.185,.303,-.089,1.419,.366,2.276,.062)
B(bedroom,'ac6742',.185,.738,-1.206,1.441,1.226,.112,.053)
B(bedroom,'663631',.185,1.332,-1.214,1.515,.094,.141,.035)
for(let k of [-1,1])for(let j of [-1,1])B(bedroom,oak,.185+k*.617,.112,-.102+j*1.016,.12,.224,.126)
B(bedroom,'ffedcf',.185,.511,-.097,1.415,.219,2.133,.081)
B(bedroom,'fff8ef',.185,.706,-.798,1.019,.196,.539,.088)
B(bedroom,'388686',.185,.741,.661,1.437,.358,.705,.126)
B(bedroom,'7fc3bd',.185,.819,.323,1.44,.252,.144,.068)
for(let k=-2;k<=2;k++)B(bedroom,'55a09a',.185+k*.251,.92,.673,.013,.003,.552)
table(bedroom,-.948,.717,-.922,.695,.593)
cyl(bedroom,'f4893b',-1.103,.736,-1.023,.112,.038)
cyl(bedroom,oak,-1.103,.943,-1.023,.02,.41)
cyl(bedroom,'ffc68b',-1.103,1.21,-1.023,.113,.23,.204)
glow(bedroom,-1.093,1.149,-.893,.714,0xffb961,.46)
pot(bedroom,.932,.823,-1.497,.677)
table(bedroom,1.16,.823,-1.511,.639,.608)
stool(bedroom,-.847,-.071)
const street=sets.street=item()
B(street,'658d60',0,-.156,0,70,.238,70)
B(street,'c8b39f',0,-.067,.029,60,.134,3.11)
B(street,'475469',0,-.133,4.85,60,.12,6.533)
for(let i=-15;i<=15;i++){
 B(street,'9e8d7b',i*1.003,.002,0,.012,.003,3.12)
 B(street,'fff2cb',i*2.016,-.071,4.769,1.055,.003,.126)
}
function house(x,z,shopfront=false,color='ffd79b'){
 const g=G(street,x,0,z)
 B(g,color,0,1.569,-1.86,5.312,3.138,3.703,.072)
 B(g,oak,0,.104,.002,5.344,.223,.123)
 B(g,shopfront?teal:'ab4333',0,3.152,-1.86,5.73,.249,4.201,.071)
 B(g,shopfront?'1c5a58':'c35438',0,3.431,-1.86,5.431,.341,3.892,.08)
 for(let k of [-1,1]){
 windowSet(g,k*1.644,1.252,.036,1.31)
 pot(g,k*2.378,0,.561,1.13)
 }
 B(g,oak,0,1.109,.069,1.421,2.219,.124)
 B(g,shopfront?'244967':teal,0,1.06,.143,1.264,2.128,.066)
 ball(g,gold,.477,.955,.217,.062)
 B(g,'c4ab8e',0,-.021,.984,1.772,.042,2.131)
 if(shopfront){
 for(let i=-6;i<=6;i++){
 B(g,i%2?'ed5143':'fff1d7',i*.401,2.278,.461,.406,.09,.991,.021).rotation.x=.241
 B(g,i%2?'ed5143':'fff1d7',i*.401,2.073,.943,.406,.232,.093,.039)
 }
 B(g,teal,0,2.834,.174,4.45,.711,.169,.064)
 label(g,'BÁCH HÓA   36',0,2.84,.267,3.83,.617,'#157373')
 }
 return g
}
house(0,-1.97,true);house(-7,-1.97,false,'cbd9ae');house(7,-1.97,false,'ffdda3')
for(let i of [-3,-2,2,3])house(i*7,-2.074,false,i%2?'a1c6d4':'fea071')
for(let i=-3;i<=3;i++){
 let p=G(street,i*7+3.49,-.036,-2.135)
 cyl(p,oak,0,.982,0,.161,2,.19)
 for(let [x,y,w,c] of [[0,2.35,1.867,'399266'],[.271,3.201,1.436,'7db03e'],[-.537,2.71,1.141,'73a744']])B(p,c,x,y,0,w,w*.868,w*.89,.281)
 pool(p,0,.004,0,3.15,2.14)
}
for(let i=-7;i<=7;i++){
 const p=G(street,i*5.83+2.87,0,1.313)
 cyl(p,dark,0,1.221,0,.057,2.442)
 cyl(p,dark,0,.21,0,.111,.42)
 B(p,dark,0,2.45,.268,.114,.122,.674,.02)
 B(p,white,0,2.407,.581,.276,.071,.344)
}
for(let i=-5;i<6;i++)B(street,'699978',i*5.98,1.125,-10.23,6.23,6+cos(i)*3,4.482,1.42)
const ambient=put(stage,new T.HemisphereLight(0xfff5e3,0xf7cebd,1.74)),sun=put(stage,new T.DirectionalLight(0xffebc9,2.32),-3,5,4),edge=put(stage,new T.DirectionalLight(0xffdfad,1.96),3,4,-4)
stage.add(sun.target);sun.castShadow=true
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
Object.assign(sun.shadow.camera,{near:.1,far:32,left:-3.55,right:3.55,bottom:-3.55,top:3.55})
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.bias=-.00029
stage.background=new T.Color(0xa2dbff)
const mist=new T.Fog(0xbed8e8,6.8,25)
stage.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
function on(g,x=0,z=0){
 g.visible=true;stage.fog=g===street?mist:null
 sun.target.position.set(x,.75,z);sun.position.set(x-4,6,z+4)
}
function lightCue(){
 cold=thumb?0:cl(.12*ramp(37,63)+.37*ramp(56,69)+.19*ramp(80,104)+.32*ramp(116,132))
 sun.color.setRGB(1-.52*cold,.846-.189*cold,.612+.375*cold)
 sun.intensity=2.3-1.141*cold
 ambient.color.setRGB(1-.61*cold,.928-.4*cold,.857)
 ambient.groundColor.setRGB(.92-.68*cold,.66-.422*cold,.532-.158*cold)
 ambient.intensity=1.747-.49*cold
 edge.color.setRGB(1-.68*cold,.852-.226*cold,.598+.402*cold)
 edge.intensity=1.917+.297*cold
}

// Performance. Each chapter is clocked from its first frame, even on a reverse seek.
function checkout(){
 on(shop);till.visible=true;reader.rotation.y=0;drawer.position.z=0
 display(null)
}
function host(o={}){
 person(O,.687,.048,-1.282,{turn:.114,nod:.133,gesture:0,...o})
}
function customer(a,o={}){
 person(a,-.625,.052,1.414,{turn:-.219,nod:.178,lean:.093,gesture:0,...o})
}
function scanHand(a,amt){
 reach(a,-1,local(reader,-.189,.162,.157),amt,'reader')
}
function scanCam(d=1.78,lift=.42,s=-.275){
 let v=local(reader,0,.346,-.115)
 aim(v.x+s,v.y+lift,v.z+d,v.x-.026,v.y,v.z,49)
}
function palmCam(){
 aim(-.359,1.847,.872,-.161,.881,.126,48)
}
function productCam(g,dist=1.2){focus(g,.15,.235,dist,.016,46)}
function carry(a,k,g,x,y,z,rot=0,rx=0){
 at(g,x,y,z,rot,rx);hold(a,k,g,.001,.058,-.065)
}
function flashAt(dt){return dt<0?0:1-e(dt/.48)}
function ride(g,x,z,yaw,d){
 at(g,x,0,z,yaw)
 for(let wheel of g.userData.wheels)wheel.rotation.z=-d/wheel.position.y
 poolRide.visible=true;poolRide.position.set(x,.006,z)
}
const poolRide=pool(stage,0,.006,0,2.12,.626)
parts.push(poolRide)
function intro(){
 if(u<6.11){
 checkout()
 const pass=a2(2.14,3.626),amt=between(.081,.73,5.62,6.02)
 customer(buyer,{happy:1,nod:.227,turn:-.26})
 host({turn:.028,nod:.17})
 scanHand(buyer,amt)
 display(u<.584?null:u<4.63?40:35,flashAt(u-4.63))
 ride(motor,1.062-.957*pass,.869,-.124,.957*pass)
 let v=local(motor,.303,.958,-.265)
 if(u>=2.29&&u<4.113){person(O,.037+v.x,.261,-.175,{lean:.133,turn:-.31,happy:1});reach(O,1,v,between(2.09,2.235,3.58,3.85),'motor')}
 if(u<1.19)palmCam()
 else if(u<2.29)scanCam(1.81-.136*(u-1.19),.35,-.14)
 else if(u<4.113)shot(.167,.925,.425,4.77-.37*pass,.746)
 else scanCam(1.724-.138*(u-4.11),.303,-.19)
 }else{
 on(street)
 let d=(u-6.11)*1.27
 walk(buyer,-.888+d,0,pi/2,d,{happy:1,turn:-.42})
 ride(motor,-1.012+d,.619,.014,d)
 reach(buyer,-1,local(motor,.303,.958,-.265),1,'bike')
 shot(-.992+d,1.136,.279,4.79,.815)
 }
}
function shopping(){
 on(aisle)
 at(cell,1.364,1.025,-1.215,.05,-.136)
 if(u>=4.744&&u<5.76){shot(5.89,.918,-1.15,6.1-u*.057,.877);return}
 let d=cl(u/6.33)*3.473
 walk(K,-2.18+d,-.264,pi/2,d,{walk:1-a2(5.626,6.33),turn:1.04,nod:.169,happy:1})
 let wide=u<.655||u>=2.056&&u<2.704||u>=4.229&&u<4.744
 K.root.visible=wide
 if(wide)shot(-2.02+d,1.08,-.458,2.84,.812)
 else if(u<2.056)aim(-1.393,1.119,.616-(u-.655)*.113,-1.364,.842,-1.16,52)
 else if(u<4.229)aim(.061,1.114,.63-(u-2.704)*.101,0,.849,-1.16,52)
 else if(u<8.381){
 // Push into the phone over Khoa's shoulder, clear of the foreground.
 aim(1.284+.101*a2(6.2,7.8),1.038,.441-.146*a2(6.1,8.2),1.364,.815,-1.181,50)
 }else{
 person(K,1.293,-.264,2.784,{turn:.196,happy:1,nod:.176})
 aim(1.063,1.258,-1.445+(.123*a2(8.4,10)),1.289,1.147,-.264,43)
 }
}
function advice(){
 on(aisle)
 let take=a2(.025,.731),give=a2(1.962,2.81),restore=a2(3,4.049),unfold=a2(8.28,8.93)
 person(K,.962,-.549,.907+.957*(1-take),{turn:.253+.989*(1-take),nod:.43-.616*take+.182*restore+.219*unfold,happy:u<3?1:0,tilt:.072,gesture:0,alarm:.39*unfold})
 person(M,1.902,-.596,-.848-1.164*restore+1.257*a2(4.21,4.877),{turn:-.224,nod:.226,gesture:0,happy:1})
 let x=1.364+.171*give-.171*restore
 at(cell,x,1.025+.213*take-.213*restore,-1.215+.789*take-.789*restore,-.506*take*(1-restore),-.136,-.088*sin(give*pi))
 hold(K,1,cell,-.061,-.079,-.038,between(.12,.694,2.113,2.55))
 hold(M,-1,cell,.057,-.061,-.036,between(1.79,2.342,3.63,4.26))
 let v=local(K.body,.09,.118,.189)
 at(old,v.x,v.y,v.z,.89,-.08)
 reach(M,-1,v.clone().add(V(.286,.129,.042)),between(4.19,4.78,5.679,6.146),'point')
 for(let k of [-1,1])reach(K,k,local(K.body,-k*.066,.253+k*.061,.239),unfold,'fold')
 if(u<.93)focus(cell,.1,.38,1.21)
 else if(u<3.062)shot(1.478,1.122,-.528,3.195,.12)
 else if(u<4.32)aim(1.181,1.52,.665,1.506,1.078,-1.14,44)
 else if(u<5.657)focus(old,.573,.27,.456,.059,45)
 else if(u<8.065)close(M,-.627,1.414-.046*(u-5.65))
 else if(u<9.27)shot(1.47,1.127,-.51,3.223,-.067)
 else close(K,.617,1.159-.147*unfold)
}
function purchase(){
 if(u<1.967||u>9.62){
 on(street)
 let entering=u<2,dist=entering?1.18*u:(u-9.62)*2.238
 if(entering){
 walk(K,-.134,.816-dist,pi,dist,{turn:.386*sin(u*4),happy:1})
 aim(-.78,1.735,5.27-u*.62,0,1.498,-1.411,51)
 }else{
 walk(K,-.14,-1.547+dist,.026,dist,{happy:1})
 at(cell,...handle(K,1).toArray(),.08,-.127)
 shot(0,1.032,-1.547+dist,2.936,-.481)
 }
 return
 }
 checkout()
 let turn=a2(2.98,4.051),down=a2(2.035,2.931),take=a2(8.323,9.37)
 reader.rotation.y=.693*(1-turn)
 host({nod:.194,lean:.241*between(2.889,3.249,4.093,4.38)});customer(K,{happy:1,nod:.168,turn:-.142})
 reach(O,1,local(reader,.244,.111,.217),between(2.717,3.223,3.69,4.31),'turn')
 at(cell,-.287+.188*down-.181*take,1.045-.243*down+.332*take,.462-.059*take,.197,-1.57*down+1.36*take)
 hold(K,-1,cell,-.054,-.056,-.033,1-a2(2.57,3.019)+a2(8.312,9.365))
 scanHand(K,between(4.06,4.78,7.968,8.46))
 display(u<4.66?null:u<6.98?70:69,flashAt(u-6.98))
 if(u<2.991)focus(cell,-.207,.733,.826)
 else if(u<4.089)shot(0,1,.026,3.919,.343)
 else if(u<4.84)palmCam()
 else if(u<8.148)scanCam(1.881-.177*(u-4.84)/3,.287,-.278)
 else close(K,.641,1.24-.141*take)
}
function desk(level){
 on(roomK)
 at(cell,-.393,.756,-.436,.51,-pi/2)
 if(level>=2)at(consoleG,-.402,.773,-.208,-.152,-1.46)
 if(level>=3)at(pc,.342,.738,-.515,chapter.id===6?pi:0)
 if(level>=4)ride(scoot,-1.552,-.187,.44,0)
}
function spending(){
 let j=u<3.6?0:u<6.41?1:2,dt=t-events[2+j][0],after=events[2+j][3]
 if(dt<.786){
 checkout();customer(K,{happy:1});host()
 scanHand(K,between(0,.43,12,13)*e((dt+1.22)/.71))
 display(dt<0?events[2+j][2]:after,flashAt(dt))
 if(!j)at(consoleG,.095,.908,.471)
 if(j===1)at(pc,1.332,0,-.561,-.23,0,0,1.72)
 if(j===2)ride(scoot,.623,.874,-.1,0)
 if(dt<-.504)shot(j===1?.392:0,.953,.196,j===1?4.781:3.982,-.24)
 else scanCam(1.747-.134*dt,.256,-.263)
 }else{
 desk(j+2)
 person(K,-.269,-1.126,.01,{happy:1,nod:.17,sit:1,y:-.007,typing:1})
 if(j<2)shot(-.173,.968,-.65,4.583-.26*dt,.486)
 else if(u<10.06)shot(-.488,.914,-.47,5.847,-.422)
 else{checkout();roomK.visible=false;for(let a of [cell,consoleG,pc,scoot,poolRide])a.visible=false
 customer(K,{happy:0,nod:.24});host();scanHand(K,1);display(60);scanCam(1.793-.114*(u-10.06),.219,-.139)}
 }
}

function discovery(){
 desk(4)
 let walkIn=a2(1.781,4.084),lean=between(3.759,4.57,5.216,5.995)
 person(K,.052,-1.119,.04,{sit:1,typing:1,nod:.12,happy:1})
 at(consoleG,.043,.939,-.744,pi,-.473)
 for(let k of [-1,1])reach(K,k,V(.044+k*.186,.953,-.766),1,'gaming')
 let fold=a2(7.64,8.32),hide=a2(8.29,9.315)
 person(M,2.681-.927*walkIn,-1.39+1.012*walkIn,-.962+.68*a2(5,6),{walk:sin(pi*walkIn),dist:walkIn*1.66,turn:-.194-.646*a2(8.193,9.918),nod:.346+.087*sin(5*t),lean:.922*lean,alarm:.735,tilt:.049})
 let lift=a2(4.694,5.993)
 let paperPos=V(1.41+.157*lift,.535+.526*lift,-.214+.248*lift)
 let pocket=local(M.body,-.124,.207,.199)
 paperPos.lerp(pocket,hide)
 for(let [j,g] of [slipB,slip].entries()){
 let fan=j?0:between(5.342,6.52,7.165,7.83)
 at(g,paperPos.x+.103*fan,paperPos.y-.084*hide,paperPos.z+j*.012,.063,-.26+.229*lift,.084+.29*fan,(1-.62*fold)*(1-.999*hide))
 if(hide>=.972)g.visible=false
 }
 reach(M,-1,paperPos.clone().add(V(-.074,-.046,-.048)),between(3.886,4.73,8.675,9.357),'slips')
 reach(M,1,paperPos.clone().add(V(.139,-.04,-.065)),between(5.296,6.212,7.8,8.32),'read')
 if(u<1.759)aim(-.816,1.633,-2.34,.148,.968,-.576,63)
 else if(u<3.731)shot(1.139,.917,-.711,4.586-.442*walkIn,-.306)
 else if(u<5.335)focus(slip,-.391,.382,1.015)
 else if(u<6.82)focus(slip,.094,.011,.774+.059*sin(t))
 else if(u<8.243)close(M,-.529,1.525-.134*a2(6.82,8.243))
 else if(u<9.181)focus(M.body,-.258,.084,1.113,.266)
 else close(M,-.697,1.304)
}
function rest(sick){
 on(bedroom)
 let cough=sick?(pulse(65.315,65.468,65.54,65.83)+pulse(65.83,65.971,66.012,66.292)):0
 person(M,.185,.773,-.045,{y:.82,bed:true,still:!sick,shut:sick?.844+.156*cough:1,nod:.036+.223*cough,turn:-.238,alarm:.48,lean:.061*cough,gesture:0})
 M.root.rotation.set(-pi/2,0,0)
 if(!sick){
 M.head.rotation.set(.036,-.24,.042,'YXZ')
 M.body.rotation.x=0
 for(let {k,arm,elbow} of M.limbs){
 arm.rotation.set(0,0,k*.161);elbow.rotation.set(-.024,0,0)
 }
 }
 reach(M,-1,V(-.326,.713,.039),1,'resting')
}
function illness(){
 if(u<2.046){
 on(salon)
 door.rotation.y=a2(.876,1.821)*1.32
 let d=u*1.436
 walk(K,.49+.347*d,.782-d*.932,2.772,d,{turn:1.039-.981*a2(.421,1.68),nod:.176,alarm:.49})
 aim(-.909+.827*u,1.607,.321+2.76-.961*u,-.646+1.048*u,.89,-.149-.72*u,61)
 return
 }
 rest(true)
 let raise=a2(5.365,6.212)
 person(K,-.89,-.443,1.114,{turn:-.204,nod:.354-.107*raise,alarm:.838,lean:.067+.191*between(4.446,5.25,5.746,6.517),gesture:0})
 at(empty,-.794+.244*raise,.717+.318*raise,-.784+.254*raise,0,.527*raise,-.189*raise)
 hold(K,1,empty,-.085,.069,.02,between(5.039,5.668,10.1,10.42))
 if(u<2.912)aim(-1.741,1.835,2.734,-.22,.876,-.481,54)
 else if(u<4.605)aim(-.539,1.933-.129*a2(2.9,4.59),.115,.152,.795,-.654,49)
 else if(u<6.814){K.head.visible=false;focus(empty,.574,.502,-.138,.121,50)}
 else if(u<8.148)close(K,.764,1.173)
 else aim(-.288,1.741,2.481,-.322,.947,-.448,58)
}
function medicine(){
 if(u<.99){
 on(street);let d=u*2.21
 walk(K,.032,.862-d,pi,d,{alarm:.748,lean:.146})
 at(empty,...handle(K,-1).toArray(),0,.138)
 aim(-.807,1.563,4.493-d*.436,0,1.31,-1.614,60)
 return
 }
 checkout()
 let pick=a2(2.245,3.237),place=a2(3.259,4.19),block=between(3.836,4.63,5.679,6.38)
 person(K,-.608,.013,1.907,{alarm:.806,turn:-.72,lean:.233*block,nod:.083,gesture:0})
 person(O,.617,.008,-1.82,{turn:.517,nod:.13,lean:.229*block,gesture:0})
 let lower=a2(.99,1.527)
 at(empty,-.323+.21*lower,1.071-.291*lower,.486)
 hold(K,-1,empty,-.084,.073,0,1-a2(1.364,1.744))
 if(u>1.649&&u<3.273){
 // Reverse angle of the pharmacist taking the replacement from the shelf.
 K.root.visible=false;empty.visible=false;till.visible=false
 person(O,1.542,-1.336,2.08,{nod:.109,turn:.254})
 at(med,1.814-.214*pick,1.268-.145*pick,-1.835+.521*pick)
 hold(O,1,med,-.073,.086,.042,between(1.71,2.243,3.102,3.24))
 price(1.803,1.158,-1.822)
 aim(2.314+.214*a2(1.65,3.272),1.522,.159-.386*a2(1.65,3.272),1.765,1.271,-1.69,53)
 return
 }
 if(u>=3.273){
 at(med,.462-.211*place,1.072-.292*place,.403)
 hold(O,1,med,.081,.099,-.025,1-a2(3.925,4.561))
 price(.233,.656,.658)
 }
 let f=between(3.423,4.394,5.59,6.472)
 let dest=V(-.081,1.042,.314)
 reach(K,-1,dest,f,'offer')
 reach(O,1,V(.04,1.113,.337),block,'stop')
 if(u<1.649)focus(empty,-.145,.338,.861,.087)
 else if(u<4.36)aim(.369,.968,1.975,.237,.812,.432,50)
 else if(u<5.641)aim(-.099,1.639,1.514,-.045,1.084,.172,48)
 else if(u<7.26)shot(0,1.015,.051,3.84,-.296)
 else close(O,-.676,1.297-.202*a2(7.26,10))
}
const tag=item()
B(tag,gold,0,0,0,.472,.162,.038,.011)
label(tag,'1 YEAR',0,0,.02,.444,.139)
function price(x,y,z){at(tag,x,y,z)}
function checkAgain(){
 checkout()
 person(K,-.619,.052,1.707,{alarm:.643,turn:-.667,nod:.148,lean:.164,gesture:0})
 person(O,.639,.023,-1.762,{lean:.208*(1-a2(.554,1.3)),turn:.54,nod:.195})
 let pass=a2(.244,1.232),grip=a2(1.24,2.037)
 at(med,.25-.551*pass-.071*grip,.78+.183*sin(pi*pass)+.085*grip,.408-.577*grip)
 hold(O,1,med,.083,.092,-.031,1-a2(.782,1.119))
 hold(K,-1,med,-.067,.093,.019,between(.43,.988,1.293,1.736));hold(K,1,med,-.055,.094,-.03,a2(1.478,1.878))
 let amt=between(1.843,2.584,6.661,7.397)+a2(7.53,8.178)
 scanHand(K,amt)
 display(amt>.84?70:null,flashAt(u-2.56)+flashAt(u-8.131))
 if(u<1.683)focus(med,-.05,.361,1.34,.06)
 else if(u<2.661)palmCam()
 else if(u<4.26)scanCam(1.752-.191*a2(2.67,4.26),.229,-.063)
 else if(u<5.708)close(K,.577,1.06)
 else if(u<6.638){
 med.visible=false;display(60);scanCam(1.724,.286,-.151)
 }else if(u<8.103)palmCam()
 else if(u<9.779)scanCam(1.776-.162*a2(8.103,9.779),.208,-.089)
 else close(K,.592,1.018)
}
function truth(){
 checkout()
 const back=a2(1.435,3.168)
 person(O, .546+.091*back,.839-.698*back,-1.011-.493*back,{turn:.203,nod:.219-.115*a2(4,6.29),lean:.869-.763*back,gesture:0})
 customer(K,{alarm:.961,nod:.269-.327*a2(7.782,9.17),turn:-.497,tilt:.071})
 at(med,-.479,.719,-.119);hold(K,1,med,-.054,.091,-.014)
 drawer.position.z=.283*between(.125,1.047,2.237,3.41)
 let pull=a2(1.076,2.832),pass=a2(3.154,4.454),lift=a2(4.459,6.232)
 const x=.199*pull-.493*pass
 at(ticket,x,.563+.23*pull+.133*sin(pi*pull)+.264*lift-.236*a2(8.193,9.033),.329+drawer.position.z+.197*pull-.118*lift,-.35*lift,-1.56+.982*lift,.041)
 for(let [j,g] of [slip,slipB].entries())at(g,x-.083+j*.231,.553+.236*pull+.121*sin(pi*pull),.326+drawer.position.z+.164*pull,0,-1.57,.584*(j-.5))
 reach(O,-1,V(.088,.641,.654+drawer.position.z),1-a2(.8,1.38),'drawer')
 hold(O,1,ticket,.144,-.041,-.038,between(1.33,2.361,3.65,4.031))
 hold(K,-1,ticket,-.135,-.163,-.029,a2(3.64,4.481))
 if(u<1.51)aim(-.187,.887,1.977,.053,.581,.708,49)
 else if(u<3.124){O.head.visible=false;focus(ticket,-.224,1.16,1.119)}
 else if(u<5.1)aim(-.324,1.786,1.329,0,.82,.411,57)
 else if(u<6.691)focus(ticket,-.327,.587,.948,0,54)
 else if(u<8.733)close(O,-.586,1.22)
 else close(K,.607,1.452-.158*a2(9,11.89))
}
function flashback(){
 checkout()
 customer(M,{nod:.263,turn:.048,alarm:.522})
 person(O,.639,.057,-1.796,{lean:.183,turn:.571,nod:.191,gesture:0})
 let lay=a2(2.727,3.743),offer=a2(5.396,6.876)
 if(u>2.65){
 at(med,.417-.216*lay,1.161-.381*lay,.488)
 hold(O,1,med,.069,.086,-.023,1-a2(3.436,4.004))
 }
 scanHand(M,between(.561,1.231,5.351,5.758)+a2(7.093,7.666))
 if(u>=5.267&&u<7.86){
 at(slip,-.396+.604*offer,.991+.076*sin(pi*offer),.356,.081,-.284)
 at(slipB,-.445+.603*offer,1.014,.343,.084,-.267,.19)
 hold(M,-1,slip,-.096,-.096,-.01,between(5.223,5.461,6.16,6.83))
 hold(O,1,slip,.096,-.056,-.048,a2(5.948,6.591))
 }
 display(u<1.15?null:u<4.77?11:10,flashAt(u-4.77),u<7.866?-1:cl((u-7.866)/2.934))
 if(u<1.635)shot(0,1.065,0,4.019-.245*u,.139)
 else if(u<3.06)scanCam(1.81-.123*(u-1.64),.273,-.13)
 else if(u<4.337)focus(med,.246,.298,.997,.068)
 else if(u<5.612)scanCam(1.681,.267,-.145)
 else if(u<6.883)focus(slip,.164,.209,1.088)
 else if(u<7.857)close(M,.459,1.19)
 else {O.head.visible=false;M.head.visible=false;scanCam(1.872-.154*a2(7.86,11.74),.209,-.021)}
}
function runHome(){
 if(u<1.694){
 checkout();host()
 let d=a2(.36,1.62),drop=cl((u-.183)/.676)
 person(K,-.68-.657*d,.108+.521*d,1.043-2.118*d,{walk:d,dist:d*.863,nod:-.119,alarm:1,gesture:0})
 let v=handle(K,1)
 at(med,v.x,v.y-.045,v.z,.47,-.084)
 at(ticket,-.408-.33*drop,1.078-1.06*drop*drop,.456+.296*drop,.598*drop,-.596-.975*drop,1.106*drop)
 hold(K,-1,ticket,-.12,-.169,0,1-a2(.157,.254))
 if(u<.587)focus(ticket,-.449,.334,1.17)
 else if(u<1.116)close(K,.041,1.351)
 else shot(-.73,.777,.452,3.556,.031)
 }else if(u<6.66){
 on(street)
 let f=cl((u-1.694)/4.966),d=f*7.995
 let x=.407+7.091*f,z=-.867+1.378*sin(pi*f)
 walk(K,x,z,Math.atan2(7.091,1.378*pi*cos(pi*f)),d,{alarm:.977,lean:.223,tilt:.047,turn:-.163})
 let v=handle(K,-1);at(med,v.x,v.y-.075,v.z,.131,.218*cos(t*9))
 ride(scoot,4.791,-.705,.16,0)
 if(u<3.454)aim(x+.885,1.28,z+1.932,x,.868,z,57)
 else if(u<5.557)aim(x-.936,1.144,z+4.26,x+.031,.764,z-.342,58)
 else aim(x-2.064,1.236,z+1.225,x,.85,z,54)
 }else if(u<8.77){
 on(salon)
 let d=Math.min((u-6.66)*1.511,2.674)
 door.rotation.y=1.483*a2(8.016,8.72)
 walk(K,1.726,.12-d,pi,d,{alarm:.994,lean:.15})
 let v=handle(K,1);at(med,v.x,v.y-.066,v.z)
 reach(K,-1,local(door,1.052,1.11,.089),between(7.765,8.04,8.213,8.401),'door')
 aim(.923,1.444,2.294-d*.94,1.578,1.089,-1.582,54)
 }else{
 rest(true)
 let d=a2(8.79,9.61)*.716
 walk(K,-.87,1.848-d,pi,d,{walk:1-a2(9.355,9.648),alarm:1})
 let v=handle(K,1);at(med,v.x,v.y-.072,v.z)
 aim(-1.388,1.633,2.84,-.073,.852,-.347,57)
 }
}
function endScene(){
 rest(false)
 const sit=a2(.031,.861),place=a2(.129,.987),shake=between(1.052,1.67,2.892,3.481)
 let see=between(3.276,4.13,5.87,7.683)
 person(K,-.804,-.043,1.344-.673*see,{sit,turn:.31-.554*see,nod:.262-.101*see,tilt:-.107,lean:.114+.135*shake+.121*a2(8.012,9.501),gesture:0,alarm:.893,tear:a2(5.156,8.574)})
 at(med,-.628-.132*place,1.044-.327*place,-.425-.293*place)
 hold(K,1,med,-.046,.072,.048,1-a2(.938,1.255))
 let touch=a2(8.371,9.291)
 reach(K,1,V(-.21,.864+.046*sin(u*18),-.403),shake,'shoulder')
 let pick=a2(3.434,4.336),lower=a2(5.94,7.742)
 let v=local(K.body,-.112,.124,.195)
 v.lerp(V(-.653,.764,.379),pick).lerp(V(-.334,.648,-.224),lower)
 at(cell,v.x,v.y,v.z,.837*(1-pick)+2.99*see+.106*lower,-.119-1.452*lower-.177*see,.147*(1-lower))
 phoneLight.visible=true;phoneLight.material.opacity=.21+.137*sin(t*7)
 hold(K,-1,cell,-.047,-.05,-.052,between(3.231,3.739,6.483,7.748))
 let hand=handle(M,-1)
 reach(K,-1,hand.clone().add(V(-.089,.096,.009)),touch,'hand')
 if(u<1.323)aim(-.068,1.693,1.991,-.606,.874,-.396,55)
 else if(u<2.981)aim(-.177,1.946,.837,-.182,.889,-.494,54)
 else if(u<3.916)focus(cell,.014,.328,.83)
 else if(u<5.764)aim(-.171,1.416,1.245,-.69,.992,-.011,45)
 else if(u<7.817){K.head.visible=false;aim(-.346,1.892,.203,-.428,.728,-.058,46)}
 else{
 K.head.visible=false;let f=a2(7.808,9.653)
 aim(-.321-.034*f,1.75-.103*f,.213-.057*f,-.345,.717,-.118+.051*f,47)
 }
}
const directors=[intro,shopping,advice,purchase,spending,discovery,illness,medicine,checkAgain,truth,flashback,runHome,endScene]
function wearCover(){reach(K,-1,V(-.347,.937,.431),1,'cover')}
function cover(){
 checkout();customer(K,{alarm:.99,nod:.291,turn:-.739,tilt:-.115})
 wearCover();display(69,.337)
 at(cell,-.248,.984,.535,-.137,-.063,-.174)
 aim(-.354,1.583,2.741,-.317,1.172,-.039,52)
}
function direct(sec){
 t=thumb?36.1:sec;frame=Math.round(t*30)
 chapter=shots.find(s=>s.end>t)||shots.at(-1);u=t-chapter.start
 for(let a of cast){a.root.visible=false;a.head.visible=true}
 for(let o of parts)o.visible=false
 phoneLight.visible=false;logIK=[]
 lightCue()
 if(thumb)cover();else directors[chapter.id-1]()
}
function title(str,x,y,size,c,maxWidth){
 st.drawText(str,x,y,{size,color:c,maxWidth,weight:900,family:'M',align:'center',baseline:'middle',strokeWidth:size*.154,strokeColor:'#131324',shadowBlur:6,shadowColor:'#201725'})
}
let gradient=st.ctx.createRadialGradient(W/2,H*.464,W*.208,W/2,H*.456,Math.max(W,H)*.715)
gradient.addColorStop(0,'#18132900');gradient.addColorStop(1,'#24153299')
const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height
// Pull focus from the lit screen onto the joined hands, before subtitle compositing.
const lens=document.createElement('canvas')
lens.width=out.width;lens.height=out.height
function rackFocus(ctx){
 const c=lens.getContext('2d'),w=lens.width,h=lens.height
 const focusPoint=local(cell).lerp(handle(M,-1).add(V(-.036,.055,0)),a2(7.946,9.127)).project(cam)
 const x=w*(1+focusPoint.x)/2,y=h*(1-focusPoint.y)/2
 const k=Math.min(w,h)
 c.clearRect(0,0,w,h)
 c.save()
 c.filter='blur('+(k*.0052)+'px)'
 c.drawImage(renderer.domElement,0,0,w,h)
 c.filter='none'
 c.globalCompositeOperation='destination-in'
 const mask=c.createRadialGradient(x,y,k*.175,x,y,k*.516)
 mask.addColorStop(0,'#0000');mask.addColorStop(1,'#000')
 c.fillStyle=mask;c.fillRect(0,0,w,h);c.restore()
 ctx.save();ctx.globalAlpha=a2(7.387,7.821)*.964
 ctx.drawImage(lens,0,0,W,H);ctx.restore()
}
function render(sec){
 direct(sec)
 renderer.render(stage,cam)
 const ctx=st.ctx
 ctx.drawImage(renderer.domElement,0,0,W,H)
 if(t>135.387&&t<137.864)rackFocus(ctx)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H)
 ctx.fillStyle='rgba(8,31,67,'+cold*.172+')';ctx.fillRect(0,0,W,H)
 if(t>88.706&&t<89.638||t>=106&&t<118){
 ctx.fillStyle='rgba(253,174,78,.115)';ctx.fillRect(0,0,W,H)
 }
 if(thumb){
 title('MUA BẰNG',W*.5,H*.205,98,'#ffffef',748)
 title('TUỔI THỌ?!',W*.5,H*.273,114,'#ffc145',774)
 }else{
 for(let a of track)if(t>=a.start&&t<a.end){
 let c=a.cues.find(([x,y])=>t>=x&&t<y)
 if(!c)continue
 const lines=c[2].split('|'),s=st.isPortrait?54:46
 lines.forEach((txt,i)=>title(txt,W*.5,st.safe.bottom-(st.isPortrait?75:17)-(lines.length-i-1)*s*1.18,s,'#fffaf1',st.safe.w*.974))
 }
 if(t>=137.864){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H)}
 }
}
st.start(render)
window.snap=(sec,png=false)=>{
 st.seekTo(sec)
 out.getContext('2d').drawImage(st.canvas,0,0,out.width,out.height)
 return out.toDataURL(png?'image/png':'image/jpeg',.958).split(',')[1]
}
window.inspectFilm=()=>{
 const contacts={},issues=[]
 for(let f=0;f<4140;f++){
 direct(f/30)
 for(let [tag,type,miss] of logIK)if((contacts[tag]?.miss??-1)<miss)contacts[tag]={type,miss:+miss.toFixed(4),time:t}
 if(!cam.position.toArray().every(Number.isFinite))issues.push(f)
 }
 return {contacts,issues}
}
