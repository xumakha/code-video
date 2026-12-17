import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const plan=await (await fetch('/out/promise/plan.json')).json()
const {track,shots,events}=plan
const st=new ExplainerStage({id:'promise',aspect:'9:16',duration:plan.frames/30,fps:30}), W=st.W,H=st.H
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
function world(bg,amb,int,key,rim){
 let s=new T.Scene();s.background=new T.Color(bg);s.add(new T.HemisphereLight(amb,0xc899ae,int))
 put(s,new T.DirectionalLight(key,1.65),-3,5,4);put(s,new T.DirectionalLight(rim,2.4),2,3,-4);return s
}
const blue='235bda',skin='ffb47b',hair='321e29',ink='211827',white='fdf7ed'
const wardrobe={N:['265fe1','321e29',1.45],M:['bc8de8','211827',1.42],G:['73864b','d3ccd2',1.55],L:['ffedc7','543531',1.75],T:['ca453b','3a2424',1.46],H:['cf6341','593232',1.64],X:['24968d','733b2a',1.6],Y:['e5aa43','272336',1.58],A:['418fa6','9d522d',1.6],B:['de6683','432336',1.52],C:['769c45','322536',1.68]}
function actor(s,type){
 const [cloth,hc,height]=wardrobe[type],mom='GMHX'.includes(type),boy=type==='N',trim=boy?'153672':type==='M'?'9360b6':cloth,leg=type==='G'?'784d39':type==='T'?'253657':'303452'
 const phase=type.charCodeAt(0)*.74
 const root=G(s),rig=G(root),body=G(rig,0,.62,0),head=G(body,0,.66,0),sh=pool(root,0,.006,.01,1.02,.62)
 root.scale.setScalar(height/1.552);head.scale.setScalar(.842);root.name=type
 B(body,cloth,0,.235,0,.45,.48,.3,.065);B(body,trim,0,.03,0,.44,.069,.30,.024)
 if(boy){
 B(body,trim,0,.397,-.143,.51,.25,.25,.088)
 B(body,blue,0,.476,-.043,.53,.126,.38,.056)
 B(body,'316dea',0,.124,.15,.319,.131,.033,.016)
 for(let k of [-1,1]){
 tube(body,'d3e5ff',[[k*.095,.449,.145],[k*.078,.356,.169],[k*.087,.27+.025*k,.17]],.009)
 B(body,'ffca69',k*.087,.27+.025*k,.17,.022,.046,.019,.007)
 }
 }else if(mom){
 B(body,white,0,.275,.147,.133,.39,.028,.01)
 for(let k of [-1,1])B(body,cloth,k*.089,.26,.165,.056,.43,.03,.012).rotation.z=-k*.12
 for(let y of [.11,.21,.31])ball(body,'ffc861',-.049,y,.18,.018)
 }
 B(head,skin,0,0,0,.548,.494,.49,.084)
 B(head,hc,0,.207,-.014,.6,.214,.536,.077)
 B(head,hc,0,.066,-.19,.578,.369,.17,.065)
 for(let k of [-1,1]){
 B(head,hc,k*.259,.103,-.032,.079,.235,.39,.03)
 ball(head,'f79b69',k*.276,-.045,.002,.04,.063,.048)
 if(mom)ball(head,'ffc44a',k*.287,-.106,.018,.019)
 }
 if(type==='G'||type==='H')ball(head,hc,0,-.061,-.308,.168,type==='H'?.239:.152,.145)
 if(type==='M'||type==='X'){
  B(head,hc,0,-.016,-.225,.624,.512,.19,.065)
  for(let k of [-1,1])B(head,hc,k*.28,-.034,-.044,.092,.433,.411,.034)
  B(head,'ffd166',-.249,.134,.204,.108,.045,.04,.014).rotation.z=.39
 }
 if(type==='L'){
  for(let k of [-1,1]){
   for(let j of [-1,1]){
    B(head,'362636',k*.119+j*.088,-.024,.267,.014,.149,.018,.006)
    B(head,'362636',k*.119,-.024+j*.071,.267,.19,.015,.018,.006)
   }
  }
  B(head,'362636',0,-.014,.271,.062,.015,.022)
  B(body,'163b5e',0,.195,.156,.353,.451,.04,.019)
  B(body,'316182',0,.104,.18,.247,.115,.018,.008)
  for(let k of [-1,1])B(body,'163b5e',k*.142,.426,.137,.064,.141,.065,.018)
 }
 if(type==='T'){B(body,'ffe2af',0,.267,.151,.45,.067,.017,.008);B(body,'9c2922',0,.364,.151,.45,.027,.017)}

 for(let [x,y,w,r] of [[-.14,.197,.34,.36],[-.015,.25,.31,.27],[.184,.205,.2,-.47]]){
 B(head,hc,x,y,.218,w,.15,.13,.047).rotation.z=r
 B(head,type==='G'?'f3ede8':hc,x-.007,y+.04,.272,w*.82,.041,.023,.01).rotation.z=r
 }
 if(boy)B(head,hc,-.085,.316,-.009,.293,.074,.3,.036).rotation.z=.15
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
 if(boy)B(foot,'386ad4',0,.01,.057,.19,.03,.063,.009)
 limbs.push({arm,elbow,thigh,knee,foot,k})
 }
 function pose(x,y,z,yaw,{walk=0,stride=0,sit=0,turn=0,tilt=0,nod=0,alarm=0,voice=-1,gesture=0,lean=0,reach=0,typing=0,happy=0}={}){
 root.visible=true;root.position.set(x,y,z);root.rotation.y=yaw
 const a=track[voice],amp=a?.amp[Math.floor((t-a.start)*30)]||0,breath=sin(t*3.2+phase)
 rig.position.y=+.24*(cos(sit*pi/2)-1)+.52*(cos(.53*walk*cos(stride))-1)
 body.rotation.x=lean+walk*.058+.012*breath
 head.rotation.set(nod+.016*breath-amp*.048,turn,tilt+.017*sin(t*2),'YXZ')
 let blink=1-.945*Math.pow(Math.max(0,cos(t*1.84+phase+1.42)),240)
 for(let {eye,brow,k} of eyes){
 eye.scale.y=blink*(1+.21*alarm);brow.rotation.z=-k*(.06+.31*alarm)+tilt*.5
 brow.position.y=.066+.025*alarm+.012*amp+.006*k*sin(2*t)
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
 return {root,rig,head,body,limbs,pose,sh,type}
}


// One east/up/south adapter for all town addresses and camera marks.
const xyz=(east,north,up=.12)=>V(east,up,-north)
const town=new T.Scene(),home=new T.Scene(),store=new T.Scene()
const controls=new Map()
for(let s of [town,home,store]){
 const outside=s===town
 s.background=new T.Color(outside?0xb9e8ff:0xffebc8)
 let ambient=put(s,new T.HemisphereLight(0xfffaf4,0xf8d2c8,outside?1.88:1.62))
 const sun=put(s,new T.DirectionalLight(0xffe8c4,2.14),-6,9,4)
 put(s,new T.DirectionalLight(0xffedd1,1.7),2,5,-6)
 s.add(sun.target)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{near:.1,far:40,left:-5,right:5,bottom:-5,top:5})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.bias=-.00032
 controls.set(s,{ambient,sun})
}
town.fog=new T.Fog(0xcfeafa,10,54)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const sand='f8dfb9',cream='fff2d6',red='cf543e',oak='9c5538',pine='396855',leaves='6bac53',gold='ffb72f',metal='334c68',plum='703440'
const geo=[],paths=[],props=[],obstacles=[],landmarks={}
function platform(p,x,y,z,w,d,color,h=.12){
 let m=B(p,color,x,y-h/2,z,w,h,d);m.receiveShadow=true;geo.push(m);return m
}
function route(id,pts){paths.push({id,pts})}
platform(town,0,-.038,0,120,120,'8dc466')
platform(town,0,0,0,7,99,'636876')
for(let k of [-1,1]){
 platform(town,k*22.75,0,0,38.5,7,'636876')
 for(let j of [-1,1]){
 platform(town,k*4.4,.12,j*26.5,1.8,46,'d2c4a9')
 platform(town,k*23.65,.12,j*4.4,36.7,1.8,'d2c4a9')
 for(let i=7;i<45;i+=1.35)B(town,'ad9c89',k*4.4,.121,j*i,1.8,.002,.014)
 for(let i=8;i<43;i+=3)B(town,cream,k*i,.002,0,1.38,.004,.096)
 for(let i=9;i<48;i+=3)B(town,cream,0,.002,j*i,.095,.004,1.41)
 }
 for(let i=-3;i<=3;i++)B(town,'ffeecb',i*.964,.002,k*6,.55,.004,1.31)
}
for(let [x,n,dx,dn] of [[-8.65,-21,6.7,2.2],[-8.65,13,6.7,2.2],[8.65,-17.5,6.7,2.4],[6.65,12,2.7,2.4],[20,19,24,22],[21,31,4,2],[21.5,37,17,10]])platform(town,x,.12,-n,dx,dn,n===37?'82bb68':'e7c699')
for(let n of [11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29])B(town,'d1af86',20,.121,-n,23.99,.002,.016)
for(let x=9;x<32;x+=1.5)B(town,'d1af86',x,.121,-19,.016,.002,21.97)
for(let k of [-1,1]){
 route('sidewalk'+k,[[k*4.31,5.7],[k*4.31,28]])
 route('south'+k,[[k*4.31,-32],[k*4.31,-5.8]])
 route('crosswalk'+k,[[-3.42,k*6],[3.42,k*6]])
}
route('home',[[-11.96,-21],[-4.37,-21]])
route('books',[[-11.94,13],[-4.37,13]])
route('school',[[11.85,-17.5],[4.4,-17.5]])
route('fair',[[4.37,12],[16,12],[19,15]])
route('field',[[21,15],[21,35]])
function label(p,str,x,y,z,w,h,fg='#fff4d0',bg='#2a5770',size=75){
 const sheet=paint(640,160,c=>{
 c.fillStyle=bg;c.fillRect(0,0,640,160);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px M';c.fillText(str,320,84,587)})
 return panel(p,new T.MeshBasicMaterial({map:sheet}),x,y,z,w,h)
}
function facade(id,x,n,w,d,c,roof,rot,school=false){
 let p=G(town);p.position.copy(xyz(x,n,0));p.rotation.y=rot;p.name=id
 landmarks[id]=p
 const front=d/2,h=school?5.6:3.36
 platform(p,0,.15,0,w,d,'bba58b',.19)
 B(p,c,0,h/2+.15,-.64,w,h,d-1.28)
 for(let k of [-1,1]){
 B(p,c,k*(w+1.4)/4,h/2+.15,front-.64,(w-1.4)/2,h,1.28)
 B(p,cream,k*.723,1.3,front+.072,.131,2.3,.157,.016)
 B(p,cream,k*(w/2-.14),h/2+.15,front,.284,h,.22)
 }
 B(p,c,0,2.4+(h-2.25)/2,front-.64,1.4,h-2.25,1.28)
 B(p,'4c3541',0,1.28,front-1.277,1.45,2.3,.033)
 let door=G(p,-.66,.15,front+.048)
 B(door,id==='books'?pine:'468798',.66,1.12,0,1.32,2.24,.075,.028)
 B(door,'a0daed',.66,1.54,.041,.91,.89,.019)
 ball(door,gold,1.097,.98,.069,.059)
 if(id==='books')door.rotation.y=1.545
 B(p,cream,0,2.442,front+.037,1.66,.121,.16)
 for(let i of (school?[-5.8,-3.03,3.03,5.8]:[-2.83,2.83]))for(let a of school?[1.58,4.23]:[1.63]){
 let win=G(p,i,a,front+.075)
 B(win,'375769',0,0,0,1.91,1.65,.132,.037)
 B(win,'87cbdc',0,0,.072,1.76,1.46,.023)
 for(let j of [-1,0,1])B(win,cream,j*.865,0,.101,.071,1.55,.06)
 B(win,cream,0,.174,.102,1.74,.064,.06)
 B(win,cream,0,-.79,.07,2.032,.134,.329)
 if(!school){
 B(win,oak,0,-.866,.263,1.75,.258,.276,.021)
 for(let j=-4;j<=4;j++){ball(win,leaves,j*.176,-.732,.253,.15,.134,.123);ball(win,j%2?'e75145':gold,j*.178,-.64,.33,.07)}
 }
 }
 B(p,cream,0,h+.17,0,w+.48,.25,d+.56)
 for(let k of [-1,1]){
 B(p,roof,0,h+1.012,k*(d*.25+.1),w+.74,.186,d*.54+.34,.04).rotation.x=k*.303
 for(let i=1;i<=6;i++)B(p,roof,0,h+1.951-i*.269,k*i*.859,w+.77,.081,.111).rotation.x=k*.303
 }
 const tri=new T.Shape();tri.moveTo(-d/2,0);tri.lineTo(0,1.57);tri.lineTo(d/2,0);tri.closePath()
 mesh(p,new T.ExtrudeGeometry(tri,{depth:w,bevelEnabled:false}),c,-w/2,h+.2,0).rotation.y=pi/2
 B(p,roof,0,h+1.861,0,w+.85,.183,.223,.046)
 if(!school)B(p,red,w*.27,h+1.63,-1.11,.74,1.7,.66)
 if(id==='books'||school){
 for(let j=-5;j<=5;j++){
 B(p,j%2?red:cream,j*.34,2.79,front+.59,.34,.111,1.34).rotation.x=.235
 B(p,j%2?red:cream,j*.34,2.546,front+1.22,.337,.211,.094,.039)}
 B(p,metal,0,3.236,front+.122,3.42,.767,.208,.068)
 label(p,school?'TRƯỜNG HỌC':'TIỆM SÁCH',0,3.24,front+.23,3.29,.708)
 }
}
facade('home',-17,-21,10,10,'ffe3b8',red,pi/2)
facade('books',-17,13,10,10,'ffc878','a83c3a',pi/2)
facade('school',20.5,-17.5,15,17,'fde6c2','3f7286',-pi/2,true)
for(let [x,n] of [[-18,30],[-17,-38],[18,-37]])facade('neighbor'+n,x,n,10,10,sand,red,x<0?pi/2:-pi/2)
function tree(x,n,h){
 let p=G(town,x,-.038,-n);p.scale.setScalar(h/4)
 cyl(p,oak,0,1.26,0,.141,2.52,.24)
 for(let k of [-1,1])cyl(p,oak,k*.295,1.66,0,.091,1.17,.124).rotation.z=-k*.74
 for(let [a,b,z,w,c] of [[0,2.68,0,2.44,'498950'],[-.78,2.59,.37,1.57,'75af52'],[.79,2.47,.12,1.55,'679e43'],[0,3.37,.135,1.92,'95c555']])B(p,c,a,b,z,w,w*.809,w,.377)
 pool(p,0,.006,.06,4.75,3.64,'#1e4732',.51)
 obstacles.push(p)
}
for(let [i,pt] of [[-8,-24],[-9,-17],[-7,-11],[-8,8],[-9,17],[-7,25],[7,-28],[9,-21],[8,-13],[6.94,-7.7],[6.59,9],[6.77,16.5],[7,23],[9,32],[12,36],[18,7],[26,7],[32.98,17],[34,27],[-25,8],[4,45],[-8,43]].entries())tree(...pt,3.57+.88*(i%3))
for(let k of [-1,1])for(let n of [-29,-15,-8,9,20,32]){
 let p=G(town,k*5.09,.12,-n)
 cyl(p,metal,0,1.7,0,.054,3.4,.085);cyl(p,metal,0,.233,0,.129,.466,.188)
 B(p,metal,-k*.337,3.43,0,.852,.129,.108,.025)
 B(p,metal,-k*.71,3.396,0,.528,.158,.512,.053)
 B(p,cream,-k*.71,3.313,0,.445,.085,.427,.031)
}
const fieldBackdrop=[]
for(let i=0;i<46;i++){
 let a=i*2.4,b=B(town,'71a577',42*cos(a),1.1,44*sin(a),9.5,6+sin(i)*4,8.6,1.5)
 if(b.position.z< -25&&b.position.x>7)fieldBackdrop.push([b,b.position.z])
}
function benchAt(x,n){
 let p=G(town,x,.12,-n)
 for(let j=-2;j<=2;j++)B(p,'b56638',0,.228,j*.111,3.04,.077,.103,.013)
 for(let k of [-1,1]){
 B(p,metal,k*1.18,.098,0,.095,.199,.47,.027)
 B(p,metal,k*1.18,.482,-.208,.075,.603,.081)
 }
 for(let y of [.48,.69])B(p,'b66b43',0,y,-.214,3.02,.165,.073,.017)
 pool(p,0,.006,0,4.52,1.3)
 return p
}
const bench=benchAt(10,10.76)
function table(s,x,z,w,d,h=.75){
 let p=G(s,x,0,z)
 B(p,'b16b40',0,h-.052,0,w,.104,d,.029)
 for(let k of [-1,1])for(let j of [-1,1])B(p,oak,k*(w/2-.106),(h-.103)/2,j*(d/2-.108),.113,h-.103,.115,.013)
 pool(p,0,.006,0,w*1.44,d*2.14)
 return p
}
const flagColors=['ee6652','ffc441','2aada6','ff9261','8e65bf']
function garland(p,x1,x2,y,z,sag,n){
 let g=G(p)
 let pt=f=>[mix(x1,x2,f),y-sag*4*f*(1-f),z]
 tube(g,oak,[pt(0),pt(.25),pt(.5),pt(.75),pt(1)],.011)
 for(let j=0;j<n;j++){
 let [x,b]=pt((j+.5)/n),w=(x2-x1)*.39/n
 let shape=new T.Shape();shape.moveTo(-w,0);shape.lineTo(w,0);shape.lineTo(0,-w*1.66);shape.closePath()
 const m=mat(flagColors[j%5]);m.side=T.DoubleSide
 mesh(g,new T.ShapeGeometry(shape),m,x,b,z).rotation.z=Math.atan((j*2/n-1)*sag*4/(x2-x1))
 }
 g.userData={x1,x2,y,z};return g
}
function booth(x,n,c){
 let g=G(town,x,.12,-n)
 for(let k of [-1,1])for(let j of [-1,1])B(g,'a45630',k*1.91,1.186,j*1.4,.102,2.37,.1,.019)
 for(let i=-6;i<=6;i++){
 let col=i%2?cream:c
 for(let k of [-1,1])B(g,col,i*.326,2.465,k*.821,.328,.112,1.726,.023).rotation.x=.24*k
 B(g,col,i*.326,2.191,1.638,.326,.26,.114,.054)
 }
 B(g,oak,0,2.315,1.405,3.99,.13,.128)
 table(g,0,.665,3.33,.806)
 B(g,c,0,.4,1.044,3.31,.614,.053,.021)
 B(g,cream,0,.667,1.087,3.28,.061,.018)
 return g
}
const stall=booth(19,18,'cf423e')
for(let [x,n,c] of [[25,19,'2e948e'],[16,25,'ee9431'],[22,26,'cc6349'],[11.45,18.9,'42868f']]){
 let b=booth(x,n,c)
 for(let i=-3;i<=3;i++)B(b,i%2?'ffc55c':c,.36*i,.927,.74,.33,.35,.345,.037)
 garland(b,-1.9,1.9,1.98,1.41,.26,12)
}
const drawing=G(town,15,.12,-18)
table(drawing,0,0,1.66,.87)
B(drawing,oak,0,.249,-.67,.55,.048,.485,.02)
for(let k of [-1,1])for(let j of [-1,1])B(drawing,oak,k*.21,.12,-.67+j*.17,.066,.24,.062)
const knots=[-1.91,-.64,.64,1.91]
for(let x of knots.slice(1,3))B(stall,oak,x,.68,1.405,.064,1.36,.072,.017)
const ropes=knots.slice(0,3).map((x,j)=>garland(stall,x,knots[j+1],1.35,1.433,.067,5))
for(let x of knots)ball(stall,'fed576',x,1.35,1.435,.053)
for(let j of [-1,1])B(stall,oak,.488*j,1.963,1.441,.049,.643,.051)
const pitch=G(town,21,.12,-32)
for(let k of [-1,1]){
 B(pitch,cream,4*k,.46,0,5.93,.058,.086)
 B(pitch,cream,4*k,.811,0,5.93,.057,.086)
 for(let i=0;i<=11;i++)B(pitch,cream,k*(1.05+i*.53),.448,0,.098,.894,.101,.018)
 B(pitch,cream,k*2.64,1.13,-8.24,.106,2.26,.125)
 B(pitch,white,k*6.74,.013,-5,.056,.018,8.9)
}
B(pitch,cream,0,2.26,-8.24,5.41,.105,.125)
for(let i=-10;i<=10;i++)B(pitch,white,i*.259,1.1,-8.28,.013,2.2,.013)
for(let i=1;i<9;i++)B(pitch,white,0,i*.243,-8.283,5.32,.012,.012)
B(pitch,white,0,.012,-4.94,13.48,.018,.066)
const arch=G(town,8.14,.12,-12);arch.rotation.y=-pi/2
for(let k of [-1,1])B(arch,red,k*1.58,1.29,0,.181,2.58,.18,.021)
B(arch,pine,0,2.51,0,3.67,.72,.19,.058)
label(arch,'HỘI CHỢ',0,2.51,.099,3.41,.664,undefined,'#34695d',98)
garland(arch,-1.56,1.56,2.26,0,.21,12)


// Local cutaways inside the two west-side buildings.
function interior(s,c){
 platform(s,0,0,0,10,10,'bf8050')
 for(let i=0;i<34;i++)B(s,'94553b',0,.001,-5+i*.299,10,.002,.006)
 B(s,c,0,1.7,-2,10,3.4,.14);B(s,c,-4.42,1.7,0,.12,3.4,7)
 B(s,cream,0,.11,-1.912,10,.218,.063)
 for(let k of [-1,1]){
  let win=G(s,k*1.75,1.62,-1.884)
  B(win,oak,0,0,0,1.65,1.66,.093)
  B(win,'!b5e7fa',0,0,.068,1.53,1.52,.051)
  for(let i of [-1,0,1])B(win,white,i*.751,0,.11,.046,1.58,.033)
  B(win,white,0,.13,.11,1.56,.046,.045)
  B(win,oak,0,-.813,.13,1.917,.093,.296)
  for(let j of [-1,1])B(win,c===sand?'f5b451':'6c998a',j*.8,.04,.164,.335,1.788,.17,.045)
 }
}
interior(home,sand);interior(store,'f5ca8c')
table(home,0,.18,1.5,.85)
const benchHome=G(home,-1.14,0,-.92)
B(benchHome,pine,0,.215,0,.56,.43,.52,.024)
B(benchHome,pine,0,.631,-.231,.53,.489,.069,.024)
B(home,'588b7c',.63,.432,-1.567,3.71,.864,.625)
B(home,cream,.63,.883,-1.567,3.795,.076,.679)
for(let i=0;i<5;i++){
 let x=i*.72-.81
 B(home,'78b29c',x,.46,-1.241,.67,.757,.05,.026)
 ball(home,gold,x+.2,.71,-1.184,.03)
 cyl(home,i%2?'cb6639':'8faebe',x,.993,-1.45,.103,.148,.074)
 for(let j=-1;j<=1;j++)ball(home,j%2?pine:leaves,x+j*.069,1.123,-1.45,.058,.132,.054).rotation.z=-j*.53
}
B(home,oak,-2.96,1.8,-1.766,1.56,.094,.34)
for(let j=0;j<4;j++)cyl(home,j%2?red:gold,-3.42+j*.31,2.02,-1.75,.104,.35)
function bookcase(x,z,rot){
 let p=G(store,x,0,z);p.rotation.y=rot
 B(p,'633938',0,1.47,0,2.37,2.94,.14)
 for(let k of [-1,1])B(p,oak,k*1.17,1.47,.209,.117,2.94,.47)
 for(let j=0;j<6;j++){
 B(p,oak,0,.18+.455*j,.208,2.34,.066,.477)
 for(let i=0;i<17;i++){
 let h=.222+.138*abs(sin(i*13+j*39)),x=-1.031+i*.128
 B(p,['b9443d','d49542','3c7a76','88a1b5','633856','ebc083','325983'][(i+j*3)%7],x,.214+j*.455+h/2,.274,.117,h,.267,.008)
 B(p,cream,x,.277+j*.455,.412,.089,.013,.004)
 }
 }
}
bookcase(-1.75,-1.74,0);bookcase(1.75,-1.74,0);bookcase(-2.98,.19,pi/2)
table(store,0,0,.678,3.32,.85);B(store,oak,0,.4,.289,.65,.8,.083)
for(let i=0;i<5;i++)B(store,i%2?pine:red,.018,.89+i*.081,-1.138,.373,.08,.45,.009)
function clock(){
 let g=G(town)
 for(let [c,z,r] of [[metal,0,.412],[gold,.039,.38],[cream,.068,.354]])cyl(g,c,0,0,z,r,.049).rotation.x=pi/2
 const dial=panel(g,new T.MeshBasicMaterial({map:paint(512,512,c=>{
 c.fillStyle='#ffefd1';c.fillRect(0,0,512,512);c.fillStyle='#2f3e56';c.textAlign='center';c.textBaseline='middle';c.font='900 48px M'
 for(let i=1;i<=12;i++)c.fillText(String(i),256+208*sin(i*pi/6),256-208*cos(i*pi/6))
 }),transparent:true,alphaTest:.5}),0,0,.094,.7,.7)
 dial.geometry=new T.CircleGeometry(.347,48)
 let min=G(g,0,0,.104),hour=G(g,0,0,.128)
 B(min,red,0,.133,0,.021,.282,.012,.006);B(hour,metal,0,.085,0,.032,.174,.015,.007)
 ball(g,metal,0,0,.145,.029)
 let pole=cyl(g,metal,0,-1.05,-.065,.048,1.95)
 const cards={}
 return {g,show(s,x,y,z,tm,indoor=false){
 if(g.parent!==s)s.add(g);g.visible=true;g.position.set(x,y,z);pole.visible=!indoor
 const [h,m]=tm.split(':').map(Number)
 min.rotation.z=-m*pi/30;hour.rotation.z=-(h+m/60)*pi/6
 for(let k in cards)cards[k].visible=false
 if(!cards[tm])cards[tm]=label(g,tm,0,-.514,.052,.624,.195,'#fff0b1','#283749',132)
 cards[tm].visible=!thumb
 }}
}
const watch=clock()
const cast=Object.fromEntries(Object.keys(wardrobe).map(id=>[id,actor(town,id)]))
const {N,M,G:gran,L,T:tuan,H:hanh,X,Y}=cast
const marks={lane:[-4.31,-21,0],school:[10.1,-17.5,-pi/2],shop:[-10.12,13,pi/2],stall:[19,15.47,0],bench:[10,10.93,0],gate:[21,30.58,0],paint:[15,18,0],inside:[0,0,0],home:[0,0,0]}
const stage=G(town)
let scene=town,shot,elapsed,progress,minute
function place(id){
 // Extend the distant hills when the playing field enters the shot.
 for(const [hill,z] of fieldBackdrop)hill.position.z=id==='gate'?z-18:z
 scene=id==='home'?home:id==='inside'?store:town
 if(stage.parent!==scene)scene.add(stage)
 let [x,n,rot]=marks[id];stage.position.copy(xyz(x,n,scene===town?.12:0));stage.rotation.y=rot
 stage.updateMatrixWorld(true)
}
function camTo(x,y,z,a,b,c,fov=50){
 cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov*(st.isPortrait?1:.81);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function shotCam(x,y,z,a,b,c,fov=50){
 let eye=stage.localToWorld(V(x,y,z)),target=stage.localToWorld(V(a,b,c))
 camTo(...eye.toArray(),...target.toArray(),fov)
}
function lighting(s,time,anchor){
 let {sun,ambient}=controls.get(s)
 sun.color.set(time==='late'?0xffc696:time==='noon'?0xfff7e7:0xffe1b5)
 ambient.intensity=s===town?1.93:1.85
 ambient.color.set(time==='late'?0xffe1d2:0xfffbf7)
 sun.position.copy(anchor).add(V(time==='late'?6:-6,time==='noon'?11:7,5))
 sun.target.position.copy(anchor)
}
function renderScene(s,phase,anchor){
 lighting(s,phase,anchor)
 renderer.render(s,cam)
 st.ctx.drawImage(renderer.domElement,0,0,W,H)
}
function planView(i){
 for(let a of Object.values(cast))a.root.visible=false
 watch.g.visible=false
 const [p,coords]=[['lane',[0,94,0,0,0,0,80]],['bench',[14,1.7,-10,10,.78,-10,53]],['home',[1.74,1.61,3.19,0,1,0,60]],['inside',[1.07,1.49,3.36,0,1,0,55]],['stall',[16.6,1.71,-11,19,1.24,-17,62]],['school',[4.31,2.24,19.44,12,2,17.5,73]]][i]
 place(p)
 let old=town.fog;town.fog=null;cam.far=225;camTo(...coords)
 renderScene(scene,'early',stage.position)
 town.fog=old;cam.far=140
 return renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
}
window.planView=planView


const lineShot=id=>shots.find(o=>o.id===id)
const sampleEvents=[{id:0,time:lineShot(1).sayEnd,kind:'pending',count:1},{id:0,time:lineShot(50).at+.77*(lineShot(50).sayEnd-lineShot(50).at),kind:'completed',count:0}]
function ledger(sec,history=events){
 const open=new Set()
 let last=null
 for(let entry of history){
 if(sec<entry.time)break
 last=entry
 if(entry.kind==='pending')open.add(entry.id);else open.delete(entry.id)
 }
 let d=last?cl((sec-last.time)/.39):1
 return {open,last,d,n:open.size,load:open.size-(last?.kind==='pending'?1:-1)*(1-e(d))}
}
function satchel(person,history){
 const strap=G(person.body)
 tube(strap,'713521',[[-.202,.404,-.173],[-.221,.481,-.058],[-.195,.447,.166],[-.058,.291,.198],[.113,.129,.194],[.256,-.025,.188]],.033)
 tube(strap,'804325',[[-.203,.417,-.174],[.006,.191,-.18],[.28,-.006,-.105],[.359,-.03,.164]],.031)
 B(strap,'e3a541',-.091,.342,.22,.068,.045,.023,.008).rotation.z=.69
 const hinge=G(person.rig),p=G(hinge)
 B(p,'864021',0,0,0,.445,.274,.288,.055)
 B(p,'b9602b',0,0,.034,.437,.248,.253,.045)
 B(p,'612f21',0,.138,.003,.449,.026,.299,.011)
 for(let k of [-1,1]){
 B(p,'a85429',0,.152,.147*k,.46,.05,.024,.012)
 B(p,'a85429',k*.218,.153,0,.024,.047,.301,.012)
 B(p,'7b361d',.163*k,-.004,.164,.045,.234,.023,.009)
 B(p,'ffbf58',.163*k,.038,.179,.054,.041,.019,.006)
 }
 if(!thumb)B(p,'6c3726',0,-.009,.168,.192,.174,.022,.01)
 const nums=Array.from({length:8},(_,j)=>{
 let tex=paint(168,156,c=>{c.fillStyle='#f4bb69';c.fillRect(0,0,168,156);c.fillStyle='#71341c';c.textAlign='center';c.textBaseline='middle';c.font='900 123px M';c.fillText(String(j),84,87)})
 return panel(p,new T.MeshBasicMaterial({map:tex}),0,-.006,.181,.159,.146)})
 const gems=Array.from({length:7},(_,i)=>{
 let c=new T.MeshStandardMaterial({color:i%2?0x6c87a6:0x829ab1,flatShading:true,roughness:.62})
 let rock=mesh(p,cache(geom,'stone',()=>new T.DodecahedronGeometry(.055,0)),c)
 rock.rotation.set(i*.72,i*1.82,.2+i*2.7);return rock})
 const halo=glow(p,0,.126,.19,.82)
 function update(sit,carry){
 let {open,n,load,d,last}=ledger(t,history),show=[...open]
 if(last&&last.kind!=='pending'&&d<1)show.push(last.id)
 hinge.position.set(mix(carry?.341:.225,.107,sit),mix(.595-load*.007,.737,sit),mix(carry?.134:.269,.336,sit))
 hinge.rotation.set(.135*sit,.026,-.064+.061*sit)
 p.scale.setScalar(.705+.295*load/7+.038*sin(pi*d))
 for(let [i,num] of nums.entries())num.visible=!thumb&&i===n
 halo.visible=d<1;halo.material.color.set(last?.kind==='pending'?0xffc245:0x44ffbc);halo.material.opacity=.89*sin(pi*d)
 for(let [i,r] of gems.entries()){
 r.visible=i<show.length
 if(!r.visible)continue
 let j=i<4?i-1.5:i-5
 let selected=last&&show[i]===last.id
 let v=selected?(last.kind==='pending'?e(d):1-e(d)):1
 r.position.set(show.length===1?0:j*.104,.182+(i<4?0:.031)+.028*sin(pi*d)*(selected?1:0),i<4?.063:-.069)
 r.scale.set(v,v*1.073,v*.94);r.material.emissive.set(selected&&d<1?halo.material.color:0);r.material.emissiveIntensity=1.22*sin(pi*d)
 }
 return n
 }
 return {hinge,strap,p,update,gems}
}
const sack=satchel(N,events),otherBag=satchel(X,sampleEvents)
const named={}
function item(name){
 let g=G(stage);g.name=name;named[name]=g;return g
}
function move(obj,x,y,z,ry=0,rx=0,rz=0){
 obj.visible=true;obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');return obj
}
function volume(name,color){
 let p=item(name)
 B(p,'ffedc1',0,0,0,.225,.059,.305,.008)
 for(let k of [-1,1])B(p,color,0,k*.033,0,.241,.013,.327,.006)
 B(p,color,-.114,0,0,.021,.078,.326,.01)
 const star=new T.Shape()
 for(let i=0;i<=10;i++){let a=i*pi/5,r=i%2?.031:.072;star[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
 let m=mesh(p,new T.ShapeGeometry(star),'ffcf46',0,.042,0);m.rotation.x=-pi/2
 return p
}
const book=volume('star','148257'),loan=volume('loan','c4413a')
const basket=item('basket'),cloth=G(basket)
B(basket,'884221',0,.095,0,.524,.19,.33,.048)
for(let i=0;i<4;i++)B(basket,i%2?'c47a37':'e79948',0,.036+i*.048,0,.552,.036,.348,.017)
for(let k of [-1,1]){
 B(basket,'a85e29',k*.263,.12,0,.039,.253,.358,.015)
 for(let j=-3;j<=3;j++)B(basket,'ac5924',j*.068,.129,k*.175,.022,.201,.014,.006)
 tube(basket,'a85b26',[[k*.243,.186,-.119],[k*.243,.331,-.101],[k*.243,.356,0],[k*.243,.331,.101],[k*.243,.186,.119]],.018)
}
for(let i=-1;i<=1;i++)for(let k of [-1,1]){
 let loaf=G(basket,i*.152,.231,k*.074)
 ball(loaf,'d9852e',0,0,0,.081,.073,.079)
 for(let j of [-1,0,1])ball(loaf,'ffda74',j*.03,.064,.003,.008,.007,.029).rotation.z=-.22
}
B(cloth,cream,0,.303,0,.433,.038,.42,.017)
B(cloth,cream,0,.249,.189,.435,.137,.039,.017)
for(let k of [-1,1])B(cloth,red,.153*k,.249,.21,.022,.121,.006)
const board=item('board')
B(board,oak,0,0,0,1.2,.45,.064,.028)
const artwork=[]
for(let j=0;j<4;j++){
 let tex=paint(720,248,c=>{
 c.fillStyle='#ffedc2';c.fillRect(0,0,720,248)
 if(j>0){c.strokeStyle='#d37b46';c.lineWidth=9;c.strokeRect(14,14,692,220)
 c.fillStyle='#c7682e';c.beginPath();c.ellipse(126,124,77,48,-.38,0,2*pi);c.fill()
 c.strokeStyle='#ffdb88';for(let i=0;i<3;i++){c.beginPath();c.moveTo(84+i*31,112-i*14);c.lineTo(106+i*31,147-i*14);c.stroke()}}
 if(j>=2){c.textAlign='center';c.textBaseline='middle';c.font='900 124px M';c.fillStyle='#98422e';c.fillText(j===2?'BÁNH':'BÁNH',442,99,444)}
 if(j===3){c.font='900 57px M';c.fillStyle='#398268';c.fillText('NHÀ BÀ AN',444,190)}
 })
 artwork.push(panel(board,new T.MeshBasicMaterial({map:tex}),0,0,.033,1.157,.407))
}
function sign(x,y,z,num=0,ry=0,rx=0){
 move(board,x,y,z,ry,rx);artwork.forEach((a,i)=>a.visible=i===num)
}
const brush=item('brush')
cyl(brush,red,0,.131,0,.012,.207)
cyl(brush,'edd597',0,.039,0,.018,.042)
cyl(brush,pine,0,.012,0,.014,.025,.006)
const football=item('football')
ball(football,white,0,0,0,.134)
for(let i=0;i<12;i++){
 let a=i*2.399,b=Math.acos(1-2*(i+.5)/12)
 let spot=cyl(football,metal,.129*cos(a)*sin(b),.129*cos(b),.129*sin(a)*sin(b),.038,.011)
 spot.quaternion.setFromUnitVectors(V(0,1,0),spot.position.clone().normalize())
}
function shading(g){
 g.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial&&o.geometry.type!=='PlaneGeometry'){o.receiveShadow=true;o.castShadow=true}})
}
for(let s of [town,home,store])shading(s)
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
 if(weight>.995)logIK.push([tag,a.type,Math.max(0,d-l-r)*a.root.scale.x])
}
function handle(a,k){return stage.worldToLocal(a.limbs[k<0?0:1].elbow.localToWorld(V(0,-.253,0)))}
function person(a,x,z,yaw,opt={}){
 if(a.root.parent!==stage)stage.add(a.root)
 let s=a.type,who=shot.actor,speaking=s===who&&t>=shot.at&&t<shot.sayEnd
 let weight=s==='N'?ledger(t).load/7:0,afraid=shot.id>=17&&shot.id<=36
 let worry=afraid?(s==='N'?weight*.82:s==='T'?.53:.24):.04
 let sit=opt.sit||0,anim=speaking?sin(pi*cl((t-shot.at)/(shot.sayEnd-shot.at))):0
 let nod=opt.nod??(s==='N'?.053*weight:0)
 let sway=.048*sin(3.1*t+s.charCodeAt(0))
 a.pose(x,opt.y||0,z,yaw,{tilt:sway-.045*anim,nod:nod+.06*anim*sin(elapsed*4),turn:.04*sin(t*1.75),gesture:.49*anim,voice:s===who?shot.id:-1,lean:weight*.135+anim*.023,alarm:worry,happy:!afraid||shot.id===32||shot.id===35?1:0,...opt})
 if(a===N||a===X){
 let handleBag=a===N?sack:otherBag
 handleBag.update(sit,opt.carry)
 a.limbs[1].arm.rotation.z+=.17+.165*weight
 a.limbs[1].arm.rotation.x+=.12
 if(sit>.35){
 let v=stage.worldToLocal(handleBag.p.localToWorld(V(.218,.079,.042)))
 reach(a,1,v,sit,'lap')
 }
 }
 return a
}
function walk(a,x,z,yaw,dist,opt={}){
 return person(a,x,z,yaw,{walk:1,stride:dist*2*pi/(1.048*a.root.scale.x),...opt})
}
function look(a,k=.93){return k*Math.sign(-a.root.position.x)}
function focus(a,y=.0){return stage.worldToLocal(a.head.localToWorld(V(0,y,.008)))}
function close(a,d=1.58,side=0,crop=.14,angle=48){
 let h=focus(a)
 shotCam(h.x+side,h.y+.099+.034*sin(t*1.64),h.z+d-.108*progress,h.x,h.y-crop,h.z,angle)
}
function bagShot(a,dist=1.08){
 let v=stage.worldToLocal((a===N?sack:otherBag).hinge.getWorldPosition(V()))
 shotCam(v.x+.037,v.y+.487,v.z+dist-.096*progress,v.x,v.y+.02,v.z,47)
}
function establishClock(tm,x,y,z,indoor=false){
 watch.show(scene,x,y,z,tm,indoor)
 camTo(x+.129,y+.034,z+2.4-.26*progress,x,y-.086,z,52)
}


function pairShot(x=0,z=0,y=1.013,d=3.32,side=.12){
 shotCam(x+side-.195*progress,y+.26,z+d-.184*progress,x,y,z,62)
}
function between(a,b,u){return e((elapsed-a)/(b-a))}
function duo(a,b,dist=.525,z=0,options={}){
 person(a,-dist,z,.88,{turn:.29+.055*sin(t*2),...options.a})
 person(b,dist,z,-.78,{turn:-.39+.041*sin(t*2.3),...options.b})
}
function isolated(a,x,y,z,yaw=.0){return person(a,x,z,yaw,{y})}
function wear(a,amt){
 reach(a,-1,stage.worldToLocal(a.body.localToWorld(V(-.086,.31,.207))),amt,'strap')
}
function withBall(a){
 const v=stage.worldToLocal(a.body.localToWorld(V(.205,.219,.317)))
 move(football,v.x,v.y,v.z,elapsed*.12)
 reach(a,1,v.clone().add(V(.071,-.082,0)),1,'ball')
}
function bounce(x,z,dist){
 let f=cl(dist)
 move(football,x+f*.74,.134+.255*abs(sin(f*2*pi)),z+.44+f*.42,0,0,-f*7)
}
function carryBook(a,prop=book){
 let target=stage.worldToLocal(a.body.localToWorld(V(-.198,.208,.287)))
 move(prop,...target.toArray(),a.root.rotation.y,pi/2)
 reach(a,-1,stage.worldToLocal(prop.localToWorld(V(-.073,.051,.065))),1,'book-held')
}
function framesIntro(id){
 let u=elapsed
 if(id===0){
 watch.show(town,-5.07,2.06,22.27,'08:00')
 const p=-22.27
 camTo(-3.5-.62*progress,2.32-.26*progress,27.33-progress,-4.64,1.79,21.94,52)
 walk(cast.A,.47,3.78-u*1.07,pi,u*1.07)
 walk(cast.B,-.21,-1.64+u*.98,0,u*.98)
 walk(cast.C,8.84,-2.39+u*.89,0,u*.89)
 }else if(id===1||id===49||id===50){
 const give=id===50,lo=shot.sayEnd-shot.at
 if(give&&t>shot.sayEnd+.34){
 let d=(t-shot.sayEnd-.34)*1.33
 walk(N,.07,-d,pi,d)
 shotCam(1.05,1.34,-d-2.31,.07,.927,-d,56);return
 }
 // Facing the neighbors across the sidewalk. The book stays in the giver's grasp until contact.
 const pass=give?between(lo*.32,lo*.72):id===1?1:between(1.1,3.57)
 const f=give?1-pass:pass
 person(Y,-.416,0,.397,{lean:.062,gesture:0,turn:.658});person(X,.416,0,-.397,{lean:.062,gesture:0,turn:-.658})
 let bx=mix(-.284,.284,f)
 move(loan,bx,.867+.093*sin(f*pi),.267,0,-.23)
 reach(Y,1,V(bx-.067,loan.position.y,.267),1-e((f-.54)/.26),'neighbor')
 reach(X,-1,V(bx+.067,loan.position.y,.267),e((f-.2)/.26),'neighbor')
 if(id===49&&elapsed<1.72)pairShot()
 else if(id===1&&t<shot.sayEnd-.15)close(X,1.65,-.56,.179,52)
 else if(id===1||give&&t>sampleEvents[1].time-.42)bagShot(X,.984)
 else if(!give&&elapsed>3.71)close(X,1.86,-.41,.22,51)
 else pairShot(0,.18,.962,3.09,-.29)
 }
}
function showBread(x,y,z,open=0){
 move(basket,x,y,z)
 cloth.visible=open<.99;cloth.position.set(.37*open,.16*sin(open*pi),-.17*open);cloth.rotation.z=-.6*open
}
function takeBasket(a,x,y,z,weight=1){
 showBread(x,y,z)
 basket.rotation.y=a.root.rotation.y
 for(let k of [-1,1])reach(a,k,stage.worldToLocal(basket.localToWorld(V(k*.243,.331,-.028))),weight,'handle')
}
function kitchen(id){
 const late=id>=18,grab=id===39||id===40
 watch.show(home,.056,1.894,-1.779,late?grab?'15:49':'15:15':'08:00',true)
 showBread(id===18?.411:.17,.751,.163)
 if(id===2||id===3){
 person(gran,-.57,-.558,.832,{turn:.323,nod:.119})
 person(N,.776,-.358,-.434,{turn:-.447,nod:-.072})
 if(id===2&&elapsed>1.96&&elapsed<3.32){
 shotCam(.51,1.397,1.763,.157,.914,.09,43)
 }else if(id===2)pairShot(.09,-.4,1.108,3.451,-.037)
 else if(t<shot.sayEnd-.11)close(N,1.53,-.086,.074,51)
 else {const v=stage.worldToLocal(sack.hinge.getWorldPosition(V()));shotCam(v.x+.34,v.y+.536,v.z+.84,v.x,v.y+.06,v.z,46)}
 }else if(id===18){
 let len=shot.sayEnd-shot.start
 if(elapsed>len+.29){
 place('lane')
 let d=(elapsed-len-.29)*.802
 walk(N,.048,1.56-d,pi,d,{nod:.106})
 carryBook(N)
 shotCam(1.126,1.178,-.752-d,.09,.803,1.56-d,53)
 return
 }
 const lift=between(2.48,3.55)
 person(N,-.312,-.54,.105,{nod:.234,turn:sin(elapsed*2)*.34,gesture:0})
 move(book,-.48+.038*lift,.791+.107*lift,-.089-.186*lift,0,1.57*lift)
 reach(N,-1,book.position.clone().add(V(-.052,.034,.017)),between(1.78,2.49),'pick')
 sign(-.211,.784,.393,1,0,-pi/2)
 if(elapsed<1.87)establishClock('15:15',.056,1.894,-1.779,true)
 else if(elapsed<4.4)shotCam(-.49,1.59,1.39,-.27,.971,-.09,51)
 else if(elapsed<len-.96)pairShot(-.12,-.11,.943,2.672)
 else close(N,1.421,.239,.108,49)
 }else{
 if(id===40&&t>shot.sayEnd+.65){journey();return}
 person(gran,.873,-.33,-.702,{turn:-.51,nod:.09})
 person(N,-.032,-.631,0,{carry:true,nod:.149,gesture:0,turn:id===39?.456:0})
 let v=id===40?between(.25,1.14):0
 takeBasket(N,-.027,.75-.101*v,-.224-.031*v,id===39?between(2.42,3.28):1)
 if(id===39&&elapsed<1.53)establishClock('15:49',.056,1.894,-1.779,true)
 else if(id===40&&elapsed<1.38)shotCam(-.43,1.356,1.172,0,.865,-.219,53)
 else pairShot(.366,-.388,1,3.14)
 }
}
function morning(id){
 if(id===4||id===5){
 duo(M,N,.621,0,{a:{gesture:0,turn:.22}})
 const b=stage.worldToLocal(M.body.localToWorld(V(0,.201,.288)))
 sign(...b.toArray(),0,.88)
 for(let k of [-1,1])reach(M,k,stage.worldToLocal(board.localToWorld(V(.267*k,-.189,-.038))),1,'board')
 if(id===4)pairShot(0,.02,1.028,3.568)
 else if(t>shot.sayEnd-.11)bagShot(N,1.03)
 else close(N,1.71,-.44,.183,50)
 }else if(id===6||id===7||id===8){
 duo(tuan,N,.53);withBall(tuan)
 if(id===6)pairShot()
 if(id===7){if(t>shot.sayEnd-.12)bagShot(N);else close(N,1.72,-.46,.179,52)}
 if(id===8){
 if(progress<.36)close(tuan,1.64,.52,.159)
 else {
 wear(N,pulse(shot.start+2.52,shot.start+3.04,shot.start+4.38,shot.start+4.89))
 if(progress<.65)bagShot(N,1.41)
 else close(N,1.76,-.466,.19,55)
 }
 }
 }else if(id===9||id===10){
 duo(L,N,.564,0,{a:{nod:.126},b:{nod:-.133}})
 if(id===9&&elapsed<1.67)shotCam(-.649,1.62,5.5,0,1.749,0,51)
 else if(id===9)pairShot(.045,0,1.13,3.356)
 else if(t<shot.sayEnd-.107)close(N,1.66,-.557,.134,52)
 else bagShot(N)
 }else if(id===11||id===12){
 duo(hanh,N,.56,0,{a:{nod:.117},b:{nod:-.092}})
 if(id===11&&progress<.46)shotCam(.736,1.229,4.422,0,1.128,-.792,58)
 else if(id===11)close(hanh,1.813,.52,.16,52)
 else if(t<shot.sayEnd-.034)close(N,1.67,-.396,.128,53)
 else bagShot(N)
 }
}
function benchScene(id){
 const u=elapsed
 if(id===17&&progress>.58){
 place('lane')
 let d=(progress-.58)*4.45
 walk(N,8.79,1.76-d,pi,d,{happy:0,nod:.187,alarm:.61})
 wear(N,.94);shotCam(7.96,1.21,-.776-d,8.79,.828,1.76-d,51);return
 }
 let lunch=id<=17,stand=id===27?e((t-shot.sayEnd-1.6)/1.091):0
 let seated=id===19?between(.36,1.42):1-stand
 let enter=id===21?e((progress-.26)/.54):1
 let ms=lunch?1:id===21?e((progress-.71)/.28):1
 let mx=lunch?-.924:-.439-1.786*(1-enter)
 let turn=lunch?(id<15?-.71:.69):-1
 let g=lunch?0:e((t-lineShot(22).at+.16)/.86)
 person(N,lunch?0:.434,.17+.216*(1-seated),lunch?0:-.182,{sit:seated,tilt:.069*sin(t*2),turn:turn*(lunch?.72:.607*g)+.057*sin(t*1.96),nod:lunch?(id===17?.26:.017):.304-.27*g+.086*sin(t*1.8)+.164*(id===24?progress:0),lean:.104+.125*(id>=19&&id<=21?1:0)+.126*sin(seated*pi),gesture:0,happy:lunch&&id<=16?1:0})
 if(!lunch)carryBook(N)
 if(lunch||id>=21)person(M,mx,.17+.257*(1-ms),.178+(1-enter)*1.11,{sit:ms,turn:.624*enter,walk:sin(enter*pi),stride:enter*12.5,nod:.047+.047*sin(t*2),happy:lunch||id===27?1:0,alarm:lunch?.021:.248})
 if(lunch)person(tuan,.933,.17,-.259,{sit:1,turn:-.53,happy:1})
 if(id===13&&u<1.51)establishClock('12:00',9.18,1.967,-11.71)
 else if(id===17&&progress<.56)bagShot(N,1.153)
 else if([14,16].includes(id)&&t>=shot.sayEnd-.13)bagShot(N,1.134)
 else if(id===13||id===15)pairShot(0,.144,.837,4.032)
 else if(lunch)close(N,1.522,id===14?-.419:.44,.137,53)
 else if(id===19&&u<1.99)pairShot(.379,.174,.888,3.01)
 else if(id===20&&progress>.61||id===21&&progress<.428)bagShot(N,1.233)
 else if(id===21||id===24&&progress<.39||id===25&&progress>.32&&progress<.67||id===27&&t>shot.sayEnd+1.18)pairShot(0,.18,.844,3.242)
 else if([22,24,25,27].includes(id)&&t<shot.sayEnd+.097)close(M,1.582,.528,.103,53)
 else close(N,1.614,-.448,.115,51)
}
function negotiation(id){
 let upset=id<=29
 if(id===28&&elapsed<.73)bounce(-.554,-.57,elapsed/.73)
 person(tuan,-.582,.016,.873,{turn:.352-.72*pulse(lineShot(29).at,lineShot(29).at+.93,lineShot(30).at,lineShot(30).at+.48),alarm:upset?.756:.219,happy:id>=32?1:0,nod:id===29?.142:.037})
 if(id!==28||elapsed>=.73)move(football,-.181,.134,.463)
 person(M,-.08,-.68,.216,{turn:.377,alarm:.14,happy:id>=33?1:0})
 person(N,.578,.025,-.775,{turn:id>=33?-.09:-.438,nod:upset?.112:-.007,gesture:0})
 carryBook(N)
 if(id===28&&progress<.264)pairShot(0,0,.976,3.493)
 else if(id===28&&progress>.52&&progress<.715)close(tuan,1.61,.483,.128,51)
 else if([30,31,33].includes(id)&&t>shot.sayEnd-.192)bagShot(N,1.083)
 else if(id>=29&&id<=31)close(tuan,1.667,.483,.131,53)
 else if(id===33){
 shotCam(.162,1.295,.757,-.09,1.09,-.68,49)
 }else close(N,1.643,-.534,.145,53)
}


function returnBook(id){
 const u=elapsed
 if(id===35&&u<2.06){
 place('shop')
 walk(N,.122,1.26-1.323*u,pi,u*1.323)
 carryBook(N)
 shotCam(.953,1.398,4.73-.73*u,0,1.388,-1.96,52);return
 }
 const a=id===35?between(2.89,3.78):1,b=id===35?between(4.034,4.78):1
 const x=.197-.164*a-.177*b,y=.944+.057*sin(pi*a)-.054*b,z=.158
 person(N,.559,0,-.933,{turn:-.262,nod:.117-.204*b,gesture:0,carry:true})
 person(L,-.537,-.005,.913,{turn:.386,nod:.183,gesture:0})
 move(book,x,y,z,0,-.43*(1-a))
 const grip=id===35?1-between(3.976,4.36):0
 const grasp=id===35?between(3.064,3.773)*(1-between(4.86,5.31)):0
 reach(N,-1,V(x+.087,y+.018,z),grip,'green-book')
 reach(L,1,V(x-.076,y+.042,z),grasp,'green-book')
 if(id===35&&u<3.07)establishClock('15:30',0,1.902,-1.826,true)
 else if(id===35&&u<4.8)shotCam(.149,1.43,1.34,0,.943,.153,51)
 else if(id===35&&t>shot.sayEnd-.06)bagShot(N,1.143)
 else if(id===35)pairShot(0,.007,1.108,3.43)
 else if(progress<.36)close(N,1.68,-.52,.134,52)
 else if(progress<.74)pairShot(0,.027,1.056,3.33)
 else{
 place('lane');let d=(progress-.74)*8.3
 walk(N,1.169+d,-27,pi/2,d,{y:-.12})
 shotCam(1.17+d,.965,-24.67,1.17+d,.919,-27,53)
 }
}
const mounted=()=>sign(0,1.788,-1.055,3)
function painting(){
 const u=elapsed
 if(u<1.21){establishClock('15:36',13.791,2.027,-18.24);return}
 if(u<5.16){
 let pass=(u-1.21)/3.95,dx=-.292+.556*pass,tip=V(dx+.053*sin(13*u),.821,-.181+.015*sin(u*8))
 person(N,dx+.226,-.618,.021,{sit:1,nod:.496,lean:.201,gesture:0})
 person(M,.899,.125,-1.379,{turn:-.142,nod:.251,gesture:0})
 sign(0,.783,0,pass<.36?1:pass<.71?2:3,0,-pi/2)
 move(brush,...tip.toArray(),0,-.705,-.125)
 reach(N,-1,stage.worldToLocal(brush.localToWorld(V(0,.127,0))),1,'paint')
 reach(M,1,V(.579,.831,.166),1,'paper')
 if(pass<.36)shotCam(-.4,1.79,1.576,-.062,.795,-.29,59)
 else if(pass<.71)shotCam(.12,2.26,.662,0,.78,-.028,75)
 else shotCam(.082,2.1,.251,0,.78,-.03,82)
 return
 }
 place('stall')
 let mount=between(5.166,6.569)
 let pos=V(0,1.126+.662*mount,-.668-.387*mount)
 person(M,.281,-.616,pi-.05,{nod:-.181,gesture:0,turn:-.15})
 person(N,-.793,-.07,.698,{turn:.374,nod:-.105,happy:1})
 if(u<6.58){
 // Slide the finished panel into two slotted hangers.
 let v=between(5.17,6.36)
 sign(0,1.012+.399*v,-.759,3)
 reach(M,1,V(.025,board.position.y-.182,-.718),1,'sign')
 reach(M,-1,V(.538,board.position.y-.182,-.718),1,'sign')
 shotCam(-.896,1.66,1.66,0,1.377,-.712,61)
 }else{
 mounted()
 person(M,.378,-.18,-.79,{turn:-.29,happy:1})
 if(t>=shot.sayEnd-.11)bagShot(N,1.02)
 else pairShot(-.137,-.151,1.22,3.48)
 }
}
const flagStart=()=>lineShot(38).start
function pennants(){
 const u=elapsed
 mounted()
 if(u<7.56){
 const j=Math.floor(u/2.52),v=(u-2.52*j)/2.52,f=e((v-.076)/.66)
 const left=knots[j],right=knots[j+1],mid=(left+right)/2
 const a=left+.17,b=right-.15
 person(N,a,-.865,pi+.097,{nod:-.338,gesture:0,turn:.103})
 person(M,b,-.913,pi-.11,{nod:-.294,gesture:0})
 // Each cord begins rolled. Nam raises the left loop to its hook.
 const height=1.045+.305*f
 ropes[j].visible=true
 ropes[j].rotation.z=Math.atan2(1.35-height,right-left)
 const angle=ropes[j].rotation.z
 ropes[j].position.set(right-right*cos(angle)+1.35*sin(angle),1.35-right*sin(angle)-1.35*cos(angle),0)
 const handL=stage.worldToLocal(ropes[j].localToWorld(V(left,1.35,1.433)))
 const w=1-e((v-.817)/.175)
 reach(N,1,handL.clone().add(V(.025,-.052,.03)),w,'knot'+j)
 reach(M,-1,V(right-.017,1.284,-1.048),w,'knotMai'+j)
 shotCam(mid-.192+.29*v,1.292+.026*j,-3.335+.081*v,mid,1.207,-.927,62)
 }else{
 person(hanh,.053,-.059,.158,{turn:-.146+.34*sin(t*2.47),nod:.048})
 person(N,-.778,.025+.512*ramp(shot.sayEnd-.431,shot.sayEnd+.184),.619,{turn:.501,nod:-.156,walk:pulse(shot.sayEnd-.431,shot.sayEnd-.28,shot.sayEnd-.035,shot.sayEnd+.183),stride:pi*ramp(shot.sayEnd-.431,shot.sayEnd+.184)})
 person(M,.777,.048,-.687,{turn:-.448,nod:-.132})
 if(t>shot.sayEnd-.126)bagShot(N,.971)
 else if(u<8.63)shotCam(.049,1.825,3.96,0,1.375,-1.036,74)
 else pairShot(0,-.289,1.062,4.442,-.321)
 }
}
function journey(){
 const d=t-shot.sayEnd-.65
 place('lane')
 let x,z,yaw,step=d*1.154
 if(d<1.95){
 x=0;z=.81-step;yaw=pi
 walk(N,x,z,yaw,step,{carry:true});walk(gran,-.652,z+.7,pi,step,{nod:.083})
 takeBasket(N,x,.53,z-.386)
 shotCam(1.028,1.342,z-2.85,-.161,.919,z,51)
 }else if(d<3.59){
 x=3.42+1.128*(d-1.95);z=-15;yaw=pi/2
 walk(N,x,z,yaw,step,{carry:true,y:-.12});walk(gran,x-.895,z+.267,yaw,step,{y:-.12})
 takeBasket(N,x+.397,.42,z)
 shotCam(x-.407,.973,z+3.579,x-.32,.686,z,51)
 }else{
 x=8.62;z=-30.414-(d-3.59)*1.113;yaw=pi
 walk(N,x,z,yaw,step,{carry:true});walk(gran,x+.693,z+.731,yaw,step)
 takeBasket(N,x,.529,z-.41)
 shotCam(x-.991,1.164,z-3.241,x+.212,.879,z,50)
 }
}
function fair(id){
 let u=elapsed
 if(id===41&&t>shot.sayEnd+.655||id===42&&u<.128){
 // A glimpse of the practice Nam had to miss, just before his relieved reply.
 let f=(t-lineShot(41).sayEnd-.655)/.844
 place('gate')
 walk(tuan,-.873+.454*f,-5.613,1.29,.23+.454*f,{nod:.16,happy:1})
 person(cast.C,.933,-5.338,-1.394,{nod:.209,happy:1})
 move(football,-.536+1.189*f,.135+.166*4*f*(1-f),-5.444+.198*f,0,0,-8.81*f)
 shotCam(-.314+.312*f,1.312,-.234,0,.83,-5.484,52)
 return
 }
 mounted()
 if(id===41&&u<1.018){establishClock('15:56',20.61,2.061,-15.057);return}
 if(id===41&&u<2.38){
 let f=between(1.064,2.187),z=-1.054-.066*f
 person(N,.018,z,pi,{gesture:0,nod:.321,lean:.093*f,carry:true})
 person(gran,.887,-.998,-1.115,{nod:.173})
 takeBasket(N,0,.548+.203*f,z-.421-.01*f,1-between(2.19,2.38))
 shotCam(-1.7,1.415,-.328,0,.975,-1.255,54)
 return
 }
 let v=id===41?between(2.39,3.49):1
 showBread(0,.751,-1.551,v)
 person(N,-.539,-.565,.727,{turn:.372,nod:id===42?.139:-.101,happy:1,gesture:0})
 person(gran,.536,-.611-.359*(1-between(3.37,3.96))*(id===41?1:0),-.804,{turn:-.423,nod:.145,happy:1})
 if(id===41){
 if(u<3.66){
 reach(gran,-1,V(.251+.14*v,1.066+.144*sin(pi*v),-1.341-.119*v),1-e((v-.704)/.29),'cloth')
 shotCam(-.139,1.228,.067,0,.963,-1.536,51)
 }else if(t>shot.sayEnd-.078)bagShot(N,1.059)
 else pairShot(0,-.751,1.052,3.351)
 }else if(id===42){
 person(M,1.184,-.652,-.741,{turn:-.448,nod:-.132,happy:1})
 close(N,1.689,.37,.124,51)
 }
 else{
 person(M,1.184,-.652,-.741,{happy:1})
 for(let [j,a] of [cast.A,cast.B,cast.C].entries()){
 let dir=j%2?1:-1,d=(u+.3*j)*(.595+j*.069),x=dir*(d-3.491)
 walk(a,x,1.35+j*.721,dir*pi/2,d)
 }
 if(progress<.37)close(gran,1.608,-.096,.14,52)
 else if(t<shot.sayEnd-.168)pairShot(0,-.706,1.064,3.23)
 else shotCam(-1.691-.324*progress,2.283,6.59+1.05*(t-shot.sayEnd),0,1.09,-.628,49)
 }
}
function epilogue(id){
 if(id===44&&elapsed<1.32){
 place('gate')
 walk(tuan,-.677+.5*elapsed,-4.07,pi/2,elapsed*.54)
 bounce(-.47,-3.981,elapsed*.711)
 shotCam(-.928,1.201,-.94,-.115,.771,-4.01,49);return
 }
 if(id===48){
 let d=elapsed*1.026
 walk(N,.384,3.408-d,pi,d,{turn:.203*sin(t*1.6),happy:1})
 walk(gran,-.426,3.408-d+.086*sin(uTime()),pi,d,{turn:-.235+.116*sin(t*1.62),nod:.061})
 const z=3.408-d
 if(progress<.373)shotCam(1.173,1.311,z-3.545,.01,.927,z,50)
 else shotCam(1.379+.775*progress,1.349+progress*1.371,z+3.176+progress*2.567,.017,.965,z-.795,51)
 return
 }
 duo(M,N,.544,0,{a:{happy:1},b:{happy:1,alarm:0}})
 if(id===44||id===45&&progress>.61)pairShot()
 else if(id===46)close(M,1.637,.367,.13,53)
 else if(id===47&&progress>.607)bagShot(N,1.113)
 else close(N,1.688,-.452,.156,52)
}
function uTime(){return t*1.24}


function cover(){
 place('bench')
 person(N,-.185,.17,.093,{sit:1,lean:.124,tilt:-.145,nod:.12,alarm:.94,gesture:0})
 wear(N,1)
 person(M,.337,-1.24,-.41,{turn:-.239,nod:.13,alarm:.7,happy:0})
 shotCam(.427,1.236,2.336,-.093,1.109,.167,61)
}
function direct(sec){
 t=thumb?lineShot(20).at+.63:sec
 shot=shots.find(o=>t<o.end)||shots.at(-1)
 elapsed=t-shot.start;progress=cl(elapsed/(shot.end-shot.start));frame=Math.round(t*30)
 logIK=[];watch.g.visible=false
 for(let a of Object.values(cast))a.root.visible=false
 for(let p of Object.values(named))p.visible=false
 for(let j=0;j<3;j++){
  ropes[j].rotation.z=0;ropes[j].position.set(0,0,0)
  ropes[j].visible=t>=flagStart()+2.52*(j+1)
 }
 place(shot.place)
 const i=shot.id
 if(thumb)cover()
 else if(i<=1||i>=49)framesIntro(i)
 else if([2,3,18,39,40].includes(i))kitchen(i)
 else if(i<13)morning(i)
 else if(i<28)benchScene(i)
 else if(i<=34)negotiation(i)
 else if(i<=36)returnBook(i)
 else if(i===37)painting()
 else if(i===38)pennants()
 else if(i<=43)fair(i)
 else epilogue(i)
 minute=i>=44&&i<49?'early':i===50||i>=18&&i<44?'late':i>=13&&i<=17?'noon':'early'
}
function title(str,x,y,size,c,maxWidth){
 st.drawText(str,x,y,{size,color:c,maxWidth,weight:900,family:'M',align:'center',baseline:'middle',strokeWidth:size*.166,strokeColor:'#221326',shadowBlur:5,shadowColor:'#301428'})
}
const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height
function render(sec){
 direct(sec)
 renderScene(scene,minute,stage.position)
 let ctx=st.ctx,g=ctx.createRadialGradient(W/2,H*.45,W*.18,W/2,H*.43,Math.max(W,H)*.73)
 g.addColorStop(0,'#29112600');g.addColorStop(1,'#35102163');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 if(thumb){
 title('HỨA CÀNG NHIỀU',W*.5,546,91,'#fffef7',732)
 title('CÀNG NẶNG?!',W*.5,657,98,'#ffb120',727)
 }else{
 let caption=track[shot.id].cues.find(([a,b])=>a<=t&&t<b)
 if(caption){
 let l=caption[2].split('|'),sz=st.isPortrait?54:46
 l.forEach((str,i)=>title(str,W/2,st.safe.bottom-(st.isPortrait?55:18)-(l.length-1-i)*sz*1.184,sz,'#fff9ee',st.safe.w*.96))
 }
 }
}
if(!q.has('layout'))st.start(render)
window.snap=(sec,png=false)=>{
 st.seekTo(sec);let c=out.getContext('2d');c.drawImage(st.canvas,0,0,out.width,out.height)
 return out.toDataURL(png?'image/png':'image/jpeg',.953).split(',')[1]
}
window.inspectWorld=()=>{
 const report={errors:[],frames:0,raycasts:0,contacts:{},counts:[],feet:0}
 let ray=new T.Raycaster()
 function ground(x,z){
 report.raycasts++
 ray.set(V(x,4,z),V(0,-1,0))
 return ray.intersectObjects(geo.filter(o=>{let g=o;while(g.parent)g=g.parent;return g===town}),false)[0]?.point.y
 }
 const issue=(m)=>{if(!report.errors.includes(m))report.errors.push(m)}
 town.updateMatrixWorld(true)
 for(let {id,pts} of paths)for(let i=1;i<pts.length;i++){
 for(let j=0;j<=80;j++){
 let pt=xyz(...pts[i].map((b,k)=>mix(pts[i-1][k],b,j/80)),0)
 if(abs(ground(pt.x,pt.z)-(id.startsWith('crosswalk')?0:.12))>.003)issue('route '+id)
 if(obstacles.some(p=>p.position.distanceTo(pt)<.41))issue('tree '+id)
 }}
 for(let k of [...events].reverse()){
 let val=ledger(k.time+.008)
 if(val.n!==k.count||ledger(k.time-.008).n===k.count)issue('ledger '+k.time)
 report.counts.unshift(val.n)
 }
 let check=new Set()
 for(let o of shots){
 for(let a=o.start;a<o.end;a+=.1)check.add(a)
 for(let a of [o.at,o.sayEnd])for(let d of [-.033,.033,.15,.39])check.add(a+d)
 }
 for(let sec of check){
 direct(sec);report.frames++
 for(let [tag,person,diff] of logIK){
 let val=report.contacts[tag]
 if(!val||val.miss<diff)report.contacts[tag]={person,miss:+diff.toFixed(4),at:+sec.toFixed(2)}
 }
 if(N.root.visible){
 let n=ledger(sec).n
 if(!events.some(e=>abs(sec-e.time)<.41)&&sack.gems.filter(g=>g.visible).length!==n)issue('stones '+shot.id)
 if(sec>=lineShot(41).sayEnd+.43&&n)issue('end')
 if(scene===town){
 let v=N.root.getWorldPosition(V())
 let dh=v.y-ground(v.x,v.z)
 if(!Number.isFinite(dh)||abs(dh)>.035)issue('support '+shot.id)
 }
 for(let limb of N.limbs){
 let v=limb.foot.localToWorld(V(0,-.1,0)),h=N.root.getWorldPosition(V()).y
 if(v.y-h<-.031)issue('floor '+shot.id)
 report.feet++
 }
 }
 }
 return report
}
