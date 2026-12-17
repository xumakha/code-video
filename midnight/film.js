import * as T from 'three'
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ExplainerStage} from '/core/runtime/stage.js'
const q=new URLSearchParams(location.search),thumb=q.has('thumb'),scale=+(q.get('scale')||2/3)
const st=new ExplainerStage({id:'midnight',aspect:'9:16',duration:80,fps:30}), W=st.W,H=st.H
const font=new FontFace('M','url(/valley-ta/Montserrat-Black.ttf)',{weight:'900'})
document.fonts.add(await font.load())
const track=await fetch('/out/town/track.json').then(r=>r.ok?r.json():[])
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
function B(p,c,x,y,z,w,h,d,r=0){let g=cache(geom,[w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));return mesh(p,g,c,x,y,z)}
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
function actor(s,type='minh',shade=blue){
 const mom=type==='mom',op=type==='op',boy=op||type==='minh',cloth=mom?'169f98':shade,trim=mom?'106469':boy?'123aa0':cloth,leg=mom?'e6bc8b':'303452',hc=mom?'5a2d29':type==='1'?'b76332':type==='2'?'201725':hair
 const root=G(s),rig=G(root),body=G(rig,0,.54,0),head=G(body,0,.73,0),sh=pool(root,0,.006,.01,1.02,.62)
 root.scale.setScalar(mom?1.084:boy?1:1.06)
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
 for(let k of [-1,1])B(body,'36c5ab',k*.089,.26,.165,.056,.43,.03,.012).rotation.z=-k*.12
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
 if(mom)ball(head,hc,0,.01,-.307,.165,.144,.121)
 for(let [x,y,w,r] of [[-.14,.197,.34,.36],[-.015,.25,.31,.27],[.184,.205,.2,-.47]]){
 B(head,hc,x,y,.218,w,.15,.13,.047).rotation.z=r
 B(head,mom?'743729':'472935',x-.007,y+.04,.272,w*.82,.041,.023,.01).rotation.z=r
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
 if(op){
 tube(head,'394561',[[-.326,.01,0],[-.317,.272,0],[-.224,.359,0],[0,.374,0],[.224,.359,0],[.317,.272,0],[.326,.01,0]],.039)
 for(let k of [-1,1]){
 B(head,'182338',k*.299,-.015,0,.086,.238,.214,.04)
 B(head,'8897b4',k*.35,-.01,.002,.059,.207,.183,.028)
 B(head,'!5dfbff',k*.383,-.02,.005,.008,.094,.021)
 }
 tube(head,'36435b',[[-.345,-.06,.052],[-.32,-.122,.208],[-.214,-.148,.308],[-.129,-.149,.309]],.011)
 B(head,'22283e',-.134,-.15,.308,.078,.04,.042,.016)
 }
 let limbs=[]
 for(let k of [-1,1]){
 let arm=G(body,k*.302,.39,0),elbow=G(arm,0,-.217,0),thigh=G(rig,k*.119,.54,0),knee=G(thigh,0,-.22,0),foot=G(knee,0,-.22,0)
 B(arm,cloth,0,-.095,0,.169,.266,.232,.042)
 B(elbow,cloth,0,-.09,0,.163,.206,.209,.037)
 B(elbow,trim,0,-.179,0,.166,.056,.21,.018)
 B(elbow,skin,0,-.253,.005,.14,.13,.172,.033)
 B(thigh,leg,0,-.09,0,.214,.28,.255,.03)
 B(knee,leg,0,-.099,0,.202,.235,.23,.024)
 B(foot,mom?'774539':white,0,-.035,.031,.216,.13,.306,.034)
 B(foot,mom?'402536':'acbfde',0,-.081,.031,.22,.039,.31,.015)
 if(boy)B(foot,'386ad4',0,.01,.057,.19,.03,.063,.009)
 limbs.push({arm,elbow,thigh,knee,foot,k})
 }
 function pose(x,y,z,yaw,{walk=0,stride=0,sit=0,turn=0,tilt=0,nod=0,alarm=0,voice=-1,gesture=0,lean=0,reach=0,typing=0}={}){
 root.visible=true;root.position.set(x,y,z);root.rotation.y=yaw
 const a=track[voice],amp=a?.amp[Math.floor((t-a.start)*30)]||0,breath=sin(t*3.2+voice)
 rig.position.y=-.22*sit+.44*(cos(.53*walk*cos(stride))-1)
 body.rotation.x=lean+walk*.058+.012*breath
 head.rotation.set(nod+.016*breath-amp*.048,turn,tilt+.017*sin(t*2),'YXZ')
 let blink=1-.945*Math.pow(Math.max(0,cos(t*1.84+voice*.87+1.42)),240)
 for(let {eye,brow,k} of eyes){
 eye.scale.y=blink*(1+.21*alarm);brow.rotation.z=-k*(.06+.31*alarm)+tilt*.5
 brow.position.y=.066+.025*alarm+.012*amp+.006*k*sin(2*t)
 }
 mouth.visible=amp>.06||thumb&&alarm>.76;closed.visible=!mouth.visible
 mouth.scale.set(.75+.28*amp,.24+.26*alarm+amp*.75,1);closed.rotation.z=tilt*.5
 for(let {arm,elbow,knee,thigh,foot,k} of limbs){
 let sw=k*cos(stride)*walk,up=Math.max(0,-k*sin(stride))*walk
 thigh.rotation.x=-1.57*sit-.53*sw-.45*up;knee.rotation.x=1.57*sit+.90*up
 foot.rotation.x=-thigh.rotation.x-knee.rotation.x
 arm.rotation.set( .43*sw-.12*alarm-.41*sit-(k<0?gesture*1.81:reach*1.34)-.46*typing,0,k*(.072+.15*alarm+.03*breath+(k<0?.39*gesture:0)))
 elbow.rotation.x=-.1-.47*alarm-.4*sit-(k<0?.29*gesture:.32*reach)-.28*typing+.045*typing*sin(14*t+k)
 }
 }
 return {root,rig,head,body,limbs,pose,sh}
}

// Street coordinates are (east, height, -north).
const street=world(0x433e87,0xa3c1ff,1.14,0x7984e6,0x9caaff)
street.fog=new T.FogExp2(0x504a90,.037)
const sky=mesh(street,new T.SphereGeometry(99,36,20),new T.ShaderMaterial({side:T.BackSide,uniforms:{n:{value:1}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float n;void main(){vec3 d=normalize(v);float f=smoothstep(-.09,.56,d.y);vec3 c=mix(mix(vec3(.99,.39,.22),vec3(.156,.115,.38),n),vec3(.006,.014,.092),pow(f,.56));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
const skyDots=[]
for(let i=1;i<700;i++){
 let a=i*2.4,h=.11+.89*abs(sin(i*657.21))
 skyDots.push(70*cos(a)*cos(h),70*sin(h),70*sin(a)*cos(h))
}
street.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(skyDots,3)),new T.PointsMaterial({size:.13,color:0xfff6d2,fog:false})))
const moon=ball(street,new T.MeshBasicMaterial({color:0xfff4c2,fog:false}),10,14,-61,2.8)
glow(street,10,14,-60,20,0xffdf89,.55).material.fog=false
const ground=[],modules=[],houses=[],lamps=[],people=[],stairs=[]
function mod(parent,id,kind,at=999,support='terrain'){
 let g=G(parent);g.name=id;g.userData={kind,at,support,attachment:parent.name||'street'};modules.push(g);return g
}
function block(g,c,x,y,z,w,h,d){let obj=B(g,c,x,y-h/2,z,w,h,d);ground.push(obj);return obj}
function vanish(g){
 const edges=G(g),parts=[]
 g.traverse(o=>{if(o.isMesh&&o.geometry.type!=='PlaneGeometry'&&!o.material.transparent)parts.push(o)})
 g.updateWorldMatrix(true,true)
 for(let o of parts){
 let l=new T.LineSegments(cache(geom,'edge'+o.geometry.id,()=>new T.EdgesGeometry(o.geometry,38)),new T.LineBasicMaterial({color:0x80faff,transparent:true}))
 l.applyMatrix4(new T.Matrix4().copy(g.matrixWorld).invert().multiply(o.matrixWorld));edges.add(l)
 }
 g.fx={edges,parts}
}
function gridPlane(){
 let g=G(street);g.userData.exemption='diagnostic grid, no collision'
 for(let i=0;i<=2;i++)for(let k=-50;k<=50;k++){
 let m=B(g,'!'+(i===0?'2997b2':'265397'),i===0?k:0,-.29-Math.max(0,i-1)*.9,i===0?0:k,i===0?.014:100,.009,i===0?100:.014)
 }
 B(g,'!091a3c',0,-1.3,0,106,.1,106)
}
gridPlane()
for(let [lo,hi,at] of [[-45,10.5,999],[10.5,15,46.9],[15,26,45.4],[26,62,44.6]]){
 let terrain=mod(street,'ground'+lo,'terrain',at,null),z=-(lo+hi)/2,d=hi-lo
 block(terrain,'4a5573',0,0,z,7,.25,d)
 for(let k of [-1,1]){
 block(terrain,'9297b0',4.4*k,.12,z,1.8,.27,d)
 block(terrain,'b6b4c6',3.565*k,.135,z,.13,.29,d)
 block(terrain,'428166',14.3*k,.085,z,18,.27,d)
 B(terrain,'ecead5',3.16*k,.003,z,.065,.006,d)
 for(let i=lo+1.4;i<hi;i+=1.4)B(terrain,'687696',4.44*k,.121,-i,1.68,.003,.016)
 }
 for(let i=lo+1;i<hi-.8;i+=3.1)B(terrain,'e9cea1',0,.004,-i,.115,.005,1.45)
}
for(let k=-3;k<=3;k++)B(street,'c3c0bf',k*.876,.006,-8,.51,.01,1.32)
const townBack=mod(street,'hills','skyline',44.4)
for(let i=0;i<23;i++){
 let h=2+abs(sin(i*754))*6
 B(townBack,'3d4163',i*4-44,h/2,-39-3*sin(i),4.3,h,5,.45)
 for(let j=0;j<4;j++)B(townBack,'!ecd197',i*4-45+j*.67,h-1,-36.4-3*sin(i),.31,.41,.1)
}
function clock(g,x,y,z,size){
 const p=G(g,x,y,z)
 B(p,'182444',0,0,0,size,size*.42,.152,.067)
 B(p,'b89160',0,0,.069,size*.968,size*.388,.036,.016)
 const text=panel(p,nullMat(),0,0,.09,size*.944,size*.363)
 const maps=['23:58','23:59','00:00'].map(str=>paint(600,230,c=>{
 c.fillStyle='#131934';c.fillRect(0,0,600,230)
 c.font='bold 182px Menlo';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#ffedab';c.shadowColor='#ff8200';c.shadowBlur=21;c.fillText(str,300,119)
 }))
 let progress=B(p,'!ff9751',0,-size*.167,.094,size*.87,.014,.005)
 return ()=>{text.material.map=maps[thumb||t>=33.35?2:t>=10?1:0];progress.scale.x=thumb||t>=33.35?1:t<10?.21+.056*t:.79+.21*cl((t-21)/12.35)}
}
function nullMat(){return new T.MeshBasicMaterial({color:0xffffff})}
const post=mod(street,'street-clock','clock',40.18)
if(!thumb)cyl(post,'293454',-4.98,1.46,-10.25,.07,2.68)
if(thumb){
 post.scale.setScalar(2.05);post.rotation.y=-.84
 const center=V(-4.98,2.62,-10.25).multiplyScalar(2.05).applyEuler(post.rotation)
 post.position.copy(V(6.73,4.18,-15.65).sub(center))

}
const townClock=clock(post,-4.98,2.62,-10.25,1.64)
if(!thumb)B(post,'213253',-4.98,3.01,-10.25,1.77,.08,.29,.03)
const gold='!ffd78c',sill='fff0cf',wall='eddbbd'
function house(id,x,n,color,roof,when,shop=false){
 let side=x<0?1:-1,p=mod(street,'house'+id,'facade',when),z=-n
 p.position.set(x,.085,z);p.rotation.y=side*pi/2
 let cap=mod(p,'roof'+id,'roof',when-.72,p.name)
 p.userData.facing=[side,0,0];p.userData.connected_to='sidewalk';p.userData.path=[x+4*side,5.3*-side]
 pool(p,0,.008,.3,13,12)
 block(p,'726984',0,.215,0,9,.215,8)
 B(p,color,0,1.73,-.98,9,3.03,6.04)
 for(let k of [-1,1]){
 B(p,color,k*2.535,1.73,3.02,3.93,3.03,1.96)
 B(p,sill,k*4.39,1.74,4,.22,3.09,.2,.02)
 }
 B(p,color,0,2.815,3.83,1.15,.86,.34)
 // Doorway stays open behind the hinged leaf.
 B(p,'3b3147',0,1.28,2.06,1.18,2.2,.04)
 for(let k of [-1,1])B(p,sill,k*.598,1.29,4.04,.13,2.17,.15,.016)
 B(p,sill,0,2.415,4.04,1.34,.14,.15,.02)
 let door=G(p,-.535,.215,4.044)
 B(door,id===0?'6cb1e6':'785164',.535,1.06,0,1.065,2.12,.087,.026)
 B(door,gold,.535,1.59,.046,.73,.65,.021)
 B(door,'eee2c1',.535,1.59,.059,.038,.65,.02)
 B(door,'eee2c1',.535,1.59,.059,.73,.034,.02)
 ball(door,'f3b450',.922,1,.098,.057)
 for(let k of [-1,1]){
 let w=G(p,2.55*k,1.74,4.06)
 B(w,'546581',0,0,0,1.84,1.6,.15,.03)
 B(w,gold,0,0,.086,1.58,1.33,.044)
 for(let j of [-1,0,1])B(w,sill,.805*j,0,.116,.08,1.42,.052)
 B(w,sill,0,0,.117,1.65,.071,.055);B(w,sill,0,-.775,.06,2,.121,.34)
 glow(w,0,0,.19,3.3,0xffaa4a,.3)
 let flank=G(p,4.515*k,1.76,0);flank.rotation.y=k*pi/2
 for(let a of [-1.68,1.68]){
 B(flank,'555377',a,0,0,1.54,1.5,.17);B(flank,gold,a,0,.099,1.34,1.27,.03)
 B(flank,sill,a,0,.138,.065,1.31,.056);B(flank,sill,a,0,.14,1.35,.07,.056)
 B(flank,sill,a,-.72,.09,1.67,.123,.28)
 }
 }
 B(p,sill,0,3.205,0,9.46,.225,8.5)
 for(let k of [-1,1]){
 B(cap,roof,0,4.01,k*2.14,9.59,.21,4.72,.03).rotation.x=k*.347
 for(let j=1;j<=6;j++)B(cap,roof,0,4.94-j*.249,k*(j*.694),9.65,.094,.14).rotation.x=k*.347
 }
 const gable=new T.Shape();gable.moveTo(-4.22,0);gable.lineTo(4.22,0);gable.lineTo(0,1.53);gable.closePath()
 mesh(cap,new T.ExtrudeGeometry(gable,{depth:9,bevelEnabled:false}),color,-4.5,3.25,0).rotation.y=pi/2
 B(cap,roof,0,4.855,0,9.72,.193,.21,.04);B(cap,'985254',-2.85,4.7,-1,.67,1.38,.68);B(cap,'e2bdb1',-2.85,5.38,-1,.81,.17,.82)
 if(shop)for(let i=-7;i<=7;i++)B(p,i%2?'b7484c':'fff2cc',i*.58,2.81,4.46,.58,.16,1.05).rotation.x=.32
 for(let k of [-1,1]){B(p,'382947',k*.89,2,4.16,.18,.35,.19);B(p,gold,k*.89,2,4.27,.131,.241,.106);glow(p,k*.89,2,4.37,1.22)}
 const len=abs(x)-9.3
 for(let [dep,h,offset] of [[len+.014,.035,len/2],[.47,.115,.235],[.24,.215,.12]])stairs.push(block(p,'c1b4ae',0,h,4+offset,1.62,h,dep))
 houses.push({p,door,x,z,side});vanish(cap);vanish(p)
}
house(0,-10,0,wall,'c05043',48.9);house(1,10,5,'daa499','973858',47.4);house(2,11,18,'f1bb7a','bc4735',44.98,true);house(3,-11,22,'e6cada','c24949',39.55);house(4,-11,-17,'bfdfd4','943843',48.35)
function tree(x,n,h,at){
 let base=mod(street,'tree'+n,'tree',at),top=mod(base,'leaves'+n,'canopy',at-.45,base.name)
 base.position.set(x,.085,-n);base.scale.setScalar(h/4)
 pool(base,0,.009,0,3.9,3.3);cyl(base,'634049',0,1.1,0,.118,2.2,.234)
 for(let k of [-1,1])cyl(base,'634049',k*.29,1.68,0,.08,1.13,.12).rotation.z=-k*.65
 for(let [a,b,c,d,col] of [[0,2.86,0,2.24,'206863'],[-.59,2.51,.27,1.56,'348556'],[.61,2.61,.12,1.47,'418c68'],[0,3.44,.06,1.59,'5caa65']])B(top,col,a,b,c,d,d*.83,d*.88,.36)
 vanish(top);vanish(base)
}
for(let row of [[-6,12,4.1,41.48],[5.92,11.6,3.8,42.33],[-5.88,5.23,3.44,47.79],[6,-1,4.1,47.69],[6,25,4,40.72],[-6,28,4,39.89],[-6,-9,4.6,48.34]])if(!thumb||![11.6,5.23].includes(row[1]))tree(...row)
const bench=mod(street,'seat','bench',46.2)
bench.position.set(5.73,.085,-13.7);bench.rotation.y=-pi/2
for(let i=0;i<4;i++)B(bench,'bb7751',0,.46,.15*i-.2,1.8,.072,.129,.012)
for(let k of [-1,1]){B(bench,'34374d',k*.73,.213,0,.07,.426,.48);B(bench,'34374d',k*.73,.7,-.2,.06,.52,.075)}
for(let i of [.68,.88])B(bench,'b5714c',0,i,-.19,1.8,.156,.072)
pool(bench,0,.013,0,2.7,1.32)
for(let k of [-1,1])for(let y of [-16,0,16]){
 const near=k<0&&y===0,x=4.8*k,z=near?-6.52:-y
 let p=mod(street,'lamp'+k+'/'+y,'lamp',near?999:y===16?43.9:47.38)
 p.position.set(x,.12,z);cyl(p,'253451',0,1.84,0,.056,3.68,.099);cyl(p,'23304a',0,.22,0,.106,.44,.156)
 B(p,'354066',-.38*k,3.64,0,.87,.085,.11);B(p,'353152',-.76*k,3.59,0,.55,.16,.57,.047)
 let bulb=B(p,gold,-.76*k,3.511,0,.462,.08,.48,.028),halo=glow(p,-.76*k,3.435,0,3),lit=light(p,0xffb365,15,-.76*k,3.4,0,7),spot=pool(p,-.4*k,.006,0,2.2,5.9,0xffbf7c,.43)
 lamps.push({bulb,halo,lit,spot,at:near?999:y===16?k<0?36.9:36.37:y===0?37.49:37.2})
}
const hero=actor(street),key=light(street,0xffb980,3,0,0,0,4)
for(let [i,c] of ['eb792d','954ed7','36b881'].entries())people.push(actor(street,''+i,c))


// Interior sets
const living=world(0x634057,0xffeadb,1.28,0xffdbb2,0xffb158),bed=world(0x302848,0x98acff,1.04,0x899de5,0xffad68),lab=world(0x0a1328,0x7588c2,.86,0x76bfff,0xf9ab78)
function room(p,w,d,c){
 for(let i=0;i<18;i++)B(p,i%3===0?'a06752':i%2?'c88b65':'b97956',0,-.05,(i-8.5)*d/18,w,.1,d/18-.004)
 B(p,c,0,1.4,-d/2-.05,w,.1+2.7,.1)
 B(p,c,-w/2-.05,1.4,0,.1,2.8,d)
 B(p,'efcfaa',0,.079,-d/2,w,.16,.06)
 B(p,'efcfaa',-w/2,.079,0,.06,.16,d)
 B(p,c,0,2.83,0,w,.08,d)
}
room(living,5.5,4.5,'f5debb');room(bed,3.2,3.8,'8889a4')
function picture(p,x,y,z,w,h){
 B(p,'8e503b',x,y,z,w,h,.042);B(p,'fff4db',x,y,z+.025,w-.07,h-.07,.015)
 let img=panel(p,nullMat(),x,y,z+.035,w-.16,h-.16)
 img.material.map=paint(240,320,c=>{c.fillStyle='#f5b887';c.fillRect(0,0,240,320);c.fillStyle='#fff2bf';c.beginPath();c.arc(150,115,55,0,2*pi);c.fill()
 for(let i=0;i<3;i++){c.fillStyle=['#92618a','#396c7f','#214458'][i];c.beginPath();c.moveTo(0,320);for(let j=0;j<=240;j++)c.lineTo(j,172+i*53+28*sin(i*9+j*.023));c.lineTo(240,320);c.fill()}})
}
picture(living,-1.55,1.64,-2.21,.78,.94);picture(bed,-.59,1.64,-1.854,.78,1)
let analog=G(living,.29,1.82,-2.18)
for(let [r,z,c] of [[.343,0,'613439'],[.31,.035,'d18a4a'],[.284,.061,'fff4da']])cyl(analog,c,0,0,z,r,.049).rotation.x=pi/2
for(let j=0;j<12;j++){let a=j*pi/6;B(analog,ink,.242*sin(a),.242*cos(a),.09,.019,.047,.01).rotation.z=-a}
B(analog,ink,0,.082,.107,.021,.172,.012).rotation.z=.011
B(analog,'b54041',-.02,.104,.114,.014,.225,.01).rotation.z=.189
ball(analog,'b04229',0,0,.124,.029)
let sofa=G(living,-2.22,0,-.25);sofa.rotation.y=pi/2
B(sofa,'36718c',0,.26,0,2.85,.44,.91,.09);B(sofa,'497d97',0,.69,-.34,2.86,.96,.28,.089)
for(let k of [-1,1]){B(sofa,'6296a2',k*.593,.47,.07,1.17,.2,.76,.05);B(sofa,'36718c',k*1.31,.58,0,.26,.54,.92,.08);B(sofa,'e29753',k*.88,.78,-.04,.46,.46,.17,.08).rotation.z=k*.29}
pool(sofa,0,.005,0,4,2)
B(living,'ad6f48',-1.31,.359,-.27,.66,.093,1.4,.042)
for(let k of [-1,1])for(let j of [-1,1])B(living,'634149',-1.31+k*.25,.164,-.27+j*.57,.066,.33,.068)
B(living,'cb7f66',.15,.008,.13,2.12,.016,2.26,.007);B(living,'ffd59c',.15,.018,.13,2.04,.008,2.18);B(living,'e5a276',.15,.022,.13,1.91,.007,2.05)
function lamp(p,x,y,z){
 cyl(p,'834441',x,y+.025,z,.145,.05);cyl(p,'d99c4a',x,y+.194,z,.022,.37)
 cyl(p,'!ffcf81',x,y+.44,z,.149,.286,.228)
 glow(p,x,y+.42,z+.14,1.26,0xff9933,.33);light(p,0xff9e41,3.85,x,y+.42,z,3.14)
}
function cabinet(p,x,z){B(p,'805044',x,.3,z,.67,.6,.55,.038)
 for(let i of [.21,.46]){B(p,'b57556',x,i,z+.275,.615,.217,.038,.018);ball(p,'e9b769',x,i,z+.32,.03)}
 lamp(p,x,.6,z)}
cabinet(living,1.85,-1.88);cabinet(bed,.88,-1.46)
let doorHall=G(living,2.75,0,0);doorHall.rotation.y=-pi/2
for(let k of [-1,1]){
 B(doorHall,wall,k*1.399,1.4,0,1.704,2.8,.12)
 B(doorHall,'7e4941',k*.61,1.074,.076,.121,2.15,.168)
}
B(doorHall,wall,0,2.47,0,1.12,.66,.12);B(doorHall,'7e4941',0,2.17,.078,1.34,.137,.16)
let pivot=G(doorHall,-.54,0,.026)
B(pivot,'467fbe',.54,1.065,0,1.08,2.13,.095,.026)
for(let h of [.504,1.58])B(pivot,h>1?gold:'5e97d2',.54,h,.05,.83,.74,.033,.014)
B(pivot,'345284',.915,.99,.063,.15,.34,.039,.015);ball(pivot,'ffb950',.915,1.016,.14,.073)
const outside=panel(doorHall,nullMat(),0,1.05,-.18,1.55,2.6)
let win=G(doorHall,1.51,1.57,.079)
B(win,'744443',0,0,0,.92,1.16,.084);let glass=panel(win,nullMat(),0,0,.051,.8,1)
B(win,sill,0,0,.07,.044,1,.03);B(win,sill,0,0,.07,.8,.04,.03)
light(living,0xffc879,1.1,.3,1.84,1.4,3)
const mom=actor(living,'mom'),kid=actor(living)
B(bed,'634257',-.59,.058,-1.28,2.08,.116,1.03,.045)
B(bed,'acbadd',-.59,.157,-1.28,2.05,.099,1.02,.04)
B(bed,'4658ad',-.84,.209,-1.31,1.5,.067,.91,.032);B(bed,white,.15,.25,-1.41,.477,.132,.74,.06)
B(bed,'5e3750',.469,.354,-1.29,.094,.69,1,.03)
B(bed,'3b457a',-.28,.005,-.003,2,.01,1.26)
const alarmClock=clock(bed,.84,.711,-1.166,.535)
const sleeper=actor(bed)
const op=actor(lab,'op')
B(lab,'172443',0,-.04,0,4,.08,4)
for(let k of [-1,1]){
 B(lab,'233352',0,1.48,k*2,4,3,.12)
 B(lab,'203551',k*2,1.48,0,.1,3,4)
 for(let i=-4;i<=4;i++)B(lab,i%2?'172741':'253655',i*.45,1.4,k*1.91,.41,2.82,.062,.023)
 B(lab,'!52c5e7',k*1.82,1.62,1.78,.043,2.37,.068)
 B(lab,'!e5a77e',k*1.19,1.52,-1.82,.038,2.4,.067)
 B(lab,'1c2742',k*1.38,.85,-1.39,.62,1.7,.64,.045)
 for(let j=0;j<9;j++){B(lab,'0f203a',k*1.38,.18+j*.167,-1.057,.53,.134,.03);B(lab,j%3?'!32d6df':'!ff8754',k*1.38-.137,.18+j*.167,-1.035,.12,.022,.009)}
}
B(lab,'4c3340',0,.458,.94,2.8,.089,1.08,.024)
for(let k of [-1,1])B(lab,'182431',k*1.24,.21,.92,.097,.42,.84)
B(lab,'141f37',0,.65,1.21,.166,.31,.119)
B(lab,'10162b',0,1.16,1.17,1.66,1.024,.111,.039)
const monitor=panel(lab,nullMat(),0,1.161,1.108,1.58,.94);monitor.rotation.y=pi
B(lab,'273253',0,.524,.508,.8,.043,.241,.016)
for(let i=-6;i<=6;i++)for(let j=0;j<4;j++)B(lab,i%5===0&&j===0?'!65ddea':'7990ae',i*.057,.558,.436+j*.052,.049,.035,.045,.005)
B(lab,'283048',0,.191,0,.63,.049,.565,.021);B(lab,'242842',0,.094,0,.148,.189,.146);B(lab,'212941',0,.614,-.257,.627,1.076,.13,.056)
light(lab,0x9ecaff,1.8,0,1.18,.86,2.64);light(lab,0xff9134,4.1,-.66,1.67,-.8,3)
const ui=G(street,-3.73,1.77,-9.54);ui.rotation.y=-.32;ui.userData.exemption='nonphysical diagnostic projection'
B(ui,'!081f41',0,0,0,1.53,1.71,.04,.019)
const screen=panel(ui,nullMat(),0,.07,.028,1.414,1.374)
for(let k of [-1,1]){
 B(ui,'!50e3ed',k*.751,0,.023,.016,1.68,.008)
 B(ui,'!50e3ed',0,k*.844,.023,1.5,.016,.008)
 for(let j of [-1,1]){
 B(ui,'!c8ffff',k*.678,j*.843,.034,.177,.032,.019)
 B(ui,'!c8ffff',k*.75,j*.775,.034,.032,.178,.018)
 glow(ui,k*.75,j*.84,.06,.55,0x36efff,.64)
 }
}
B(ui,'!284868',0,-.72,.03,1.35,.049,.012)
const load=B(ui,'!50f5ef',0,-.72,.045,1.35,.049,.012)
const holo=light(street,0x41ccff,1.83,-4,1.72,-8.9,3.9)


const filmStates=['DAY','CURFEW','MIDNIGHT','MAINTENANCE','DIAGNOSTIC','REVEAL']
function state(){
 return filmStates[t<2?0:t<33.35?1:t<36?2:t<49.4?3:t<56?4:5]
}
function environment(){
 night=ramp(0,5);sky.material.uniforms.n.value=night
 street.fog.color.set(0x514f89).lerp(new T.Color(0x132851),ramp(37,48))
 street.fog.density=.031-.012*ramp(36,47)
 townClock();alarmClock()
 for(let g of modules){
 let u=g.userData.at-t;g.visible=u>0
 if(g.fx){
 let {parts,edges}=g.fx;edges.visible=u<.46&&u>0
 if(edges.visible)for(let l of edges.children)l.material.opacity=cl(u*4.6)*cl((.46-u)*14)
 for(let b of parts)b.visible=u>.315
 }
 }
 for(let {at,bulb,halo,lit,spot} of lamps){
 let on=thumb?at===999:t<at;bulb.material=mat(on?'!fff2b2':'27315a');halo.visible=spot.visible=lit.visible=on
 }
 ui.visible=t>=49.4&&t<56;holo.visible=ui.visible||t>=64
 let f=ramp(49.4,49.93),prog=.027+.973*ramp(49.9,53.35)
 ui.scale.set(f,.02+.98*f,1);load.scale.x=prog;load.position.x=(prog-1)*.675
 for(let i=0;i<people.length;i++){
 const a=people[i],h=houses[[1,3,2][i]],end=[5.61,7.08,8.56][i],u=cl((t-end+1.44)/1.44)
 a.root.visible=false;h.door.rotation.y=1.535*pulse(end-1.8,end-1.12,end,end+.41)
 if(t<4){
 let v=t*1.54+i*1.14
 a.pose(-4.32+i*.34,.12,-10.86-v,pi,{walk:1,stride:v*7.1,turn:i===1?.45:0})
 }else if(t<end&&t>end-2.3){
 let d=(end-t)*1.32-.61,he=.12+.08*e((.58-d)/.22)+.1*e((.35-d)/.22)
 a.pose(h.x+h.side*(4+d),he,h.z-.075*h.side,-h.side*pi/2,{walk:1,stride:-d*7.2,turn:i===0?-.95*pulse(4,4.29,4.42,4.85):0})
 }
 }
 const retreat=ramp(41.19,41.94),n=8-.47*retreat
 if(t<10)hero.pose(-5.35,.12,.06,1.36,{turn:.19*sin(.89*t),tilt:.086})
 else if(t<32){
 let u=cl((t-29.1)/2.9),d=4.42*u
 hero.pose(-4.15,.12,-3.47-d,pi,{walk:1,stride:7*d,turn:-.145})
 }else hero.pose(-4.37,.12,-n,pi-.328,{turn:.28*sin(t*2.24)*(1-ramp(48,50))+.08,walk:pulse(41.18,41.39,41.72,42),stride:-retreat*3.14,nod:-.23+.09*sin(t*1.8),tilt:.063*sin(t*2.4),alarm:.18+.73*ramp(33.55,34.5)-.31*ramp(44,46)+.36*ramp(68,72),voice:t<44?6:t<56?8:11,gesture:.32*pulse(41.11,42,43.3,44.6)+.29*pulse(53,54,55.14,56)})
 if(thumb)houses[0].p.visible=false
 if(thumb)hero.pose(-3.74,.12,-7,1.25,{turn:-1.26,tilt:.07,alarm:.85})
 const pos=hero.root.position
 key.position.set(pos.x+.86,pos.y+1.98,pos.z+(t>=32&&!thumb?-1.24:1.26))
 key.color.set(t>=49&&!thumb?0xe0dcff:0xffc189)
}
function camera(x,y,z,a,b,c,fov=45){
 cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=st.isPortrait?fov:fov*.82;cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function perform(){
 op.pose(0,0,0,0,{sit:1,turn:-.32*ramp(61.72,63.9)+.215*ramp(65.5,68.7),typing:1-.37*ramp(60.95,61.48),tilt:.048*cos(1.6*t),alarm:.18+.62*ramp(61,63)-.46*ramp(76.7,77.62),voice:t<75?10:12,lean:.034+.073*pulse(68,69.2,71.38,73)+.036*ramp(77,78),nod:.02*cos(t*2.9)+.049*ramp(77,79)})
 for(let {arm,elbow,k} of op.limbs){
 arm.rotation.x=-.85-.054*sin(t*10+k)*pulse(55,56,60.98,61.38)
 arm.rotation.z=-k*.117;elbow.rotation.x=-.956
 }
}
let plate,streetFeed,labFeed
function capture(s,w,h,pos){
 let target=new T.WebGLRenderTarget(w,h,{samples:2})
 cam.aspect=w/h;camera(...pos)
 renderer.setRenderTarget(target);renderer.render(s,cam);renderer.setRenderTarget(null)
 cam.aspect=W/H;return target.texture
}
function prepare(){
 t=27;environment();hero.root.visible=false;key.visible=false
 outside.material.map=glass.material.map=capture(street,360,640,[-5.79,1.59,0,5,1.35,-1,60])
 key.visible=true;t=53.19;environment();ui.visible=false
 streetFeed=capture(street,640,480,[-3.52,1.68,-9.84,-4.37,1.14,-7.53,41])
 monitor.material.map=streetFeed
 t=56.55;perform();labFeed=capture(lab,480,480,[-.739,1.38,-1.1,0,1.12,.58,50])
}
function streetView(){
 const p=hero.root.position
 if(thumb){camera(-5.93,1.12,-3.29,-.58,2.29,-10.1,60);return}
 if(t<4){
 let a=ramp(0,4)
 camera(-4.14-.49*a,2.2+.09*a,-6.45-.42*a,-4.87,2.43,-10.25,53)
 }else if(t<8.89){
 let i=t<6.07?0:t<7.56?1:2,h=houses[[1,3,2][i]],u=t-[4,6.07,7.56][i]
 camera(h.x+h.side*(8.54-u*.46),1.52,h.z+2.1*h.side,h.x+h.side*(4.62-u*.33),1.12,h.z,54)
 }else if(t<10){
 camera(-3.28,1.51,1.07-(t-9)*.23,-5.37,1.26,0,42)
 }else if(t<32){
 camera(-3.56,1.16,p.z-2.92+.15*ramp(29,32),-4.25,1.03,p.z,47)
 }else if(t<33.86){
 camera(-4.72,2.32,-6.73-.86*ramp(32,33.86),-4.98,2.61,-10.25,62)
 }else if(t<36){
 camera(-3.99,1.62,-9.3+.137*ramp(33.86,36),-4.37,1.43,-8,48)
 }else if(t<40){
 let u=ramp(36,40)
 camera(-1.84-.28*u,2.24+.4*u,-6.55-.51*u,-5.68,2.33,-19.71,56)
 }else if(t<44){
 let u=ramp(40,44)
 if(t<42.15)camera(-3.67,1.62+.24*u,-6.55+.5*u,-6.04,2.28,-11.72,63)
 else camera(-3.77,1.5,-8.99+.16*u,-4.34,1.25,-7.53,51)
 }else if(t<49){
 let u=ramp(44,49)
 camera(-2.68+.36*u,5.92-.39*u,-3.24-.75*u,-3.48,.43,-10.26,65)
 }else if(t<56){
 let u=ramp(49,56);screen.material.map=t<53.45?streetFeed:labFeed
 camera(-3.926-.029*u,1.81+.12*u,-6.11-.34*u,-3.84,1.58,-9.32,63)
 }else{
 let u=ramp(73,77)
 const angle=pi-.248+(t<66?-.028:-.297+.26*u),d=t<66?1.485:1.38-.107*u
 camera(p.x+sin(angle)*d,1.55,p.z+cos(angle)*d,p.x,1.32,p.z,47)
 }
}
function setScene(){
 if(thumb||t<10||t>=29.1&&t<56||t>=64&&t<66||t>=73&&t<77){environment();streetView();return street}
 if(t>=56){
 perform()
 if(t<60)camera(-.83+.051*ramp(56,60),1.28+.144*ramp(56,60),-1.16+.31*ramp(56,60),-.01,1.06,.86,64)
 else if(t<62.12)camera(.743-.21*ramp(60,62.12),.98,.79,.22,.557,.491,51)
 else if(t<64)camera(-1.15-.139*ramp(62.12,64),1.17,-.415+.41*ramp(62.12,64),0,1.036,0,54)
 else if(t<68)camera(-.22,1.152,1.026,0,1.002,.032,70)
 else if(t<73)camera(.49-.17*ramp(68,73),1.16,1.054,0,1.031,.066,63)
 else camera(-.253+.126*ramp(77,80),1.161,1.048-.09*ramp(77,80),0,1.048,.094,61)
 return lab
 }
 if(t>=21&&t<26){
 alarmClock()
 let u=ramp(23.96,25.42)
 sleeper.pose(-.237,0,-.84+.229*u,.062,{sit:1-u,turn:.42*(1-u),tilt:-.097+.143*u,lean:.25*pulse(23.78,24.31,24.34,25.32),nod:.09-.185*u,alarm:.27})
 if(t<22.48)camera(.764,.89,-.226-.15*ramp(21,22.48),.84,.71,-1.162,62)
 else if(t<23.98)camera(.131,1.19,.149,-.237,1.045,-.84,42)
 else camera(.46,1.22,1.65-.24*u,-.2,.878,-.69,49)
 return bed
 }
 if(t<21){
 pivot.rotation.y=0;mom.root.visible=true
 mom.pose(-.34,.026,-.518,.854,{turn:.387+.73*pulse(11.1,11.65,12.31,13.38),gesture:0,nod:.06+.13*pulse(17,17.64,18.05,19.15),voice:t<15?1:3,tilt:-.06+.093*ramp(16,17),alarm:.26})
 kid.pose(.721,.026,-.471,-.854,{turn:-.261,tilt:.19*pulse(12.7,14.5,15.57,16.66),gesture:.39*pulse(14.49,14.92,15.47,16.07),nod:-.12,voice:2,alarm:.4})
 const point=pulse(10.81,11.63,12.56,13.49)
 mom.limbs[1].arm.rotation.x=-1.98*point;mom.limbs[1].elbow.rotation.x=-.1-.54*point
 mom.limbs[1].arm.rotation.z=.11+.39*point
 if(t<14.31)camera(.196+.15*ramp(10,14.31),1.31,2.16-.226*ramp(10,14.31),.18,1.194,-.45,72)
 else if(t<16.37)camera(-.318,1.47,.369-.129*ramp(14.31,16.37),.721,1.22,-.471,56)
 else camera(.737,1.44,.363-.136*ramp(16.37,21),-.34,1.297,-.518,58)
 }else{
 mom.root.visible=false;let u=ramp(26.76,28.24)
 pivot.rotation.y=-1.38*u
 const pull=pulse(26,26.73,28.19,28.92),theta=1.38*u
 const handX=2.724-.915*sin(theta)-.14*cos(theta),handZ=-.54+.915*cos(theta)-.14*sin(theta)
 kid.pose(handX-.44,0,handZ-.31,pi/2,{walk:.5*sin(u*pi),stride:-u*7.3,nod:.107-.17*u,turn:-.07,alarm:.33})
 kid.limbs[0].arm.rotation.set(-1.57*pull,0,-.027)
 kid.limbs[0].elbow.rotation.x=-.31*pull
 camera(-.01+.26*ramp(26,29.1),1.48,1.16,2.52,1.19,-.12,60)
 }
 return living
}


const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height
function layout(){
 const ctx=st.ctx
 const shade=ctx.createRadialGradient(W/2,H*.41,W*.22,W/2,H*.45,Math.max(W,H)*.67)
 shade.addColorStop(0,'rgba(15,6,36,0)');shade.addColorStop(1,'rgba(10,4,32,.58)')
 ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
 const text=(str,y,c,size,maxWidth)=>st.drawText(str,W*.5,y,{family:'M',weight:900,align:'center',baseline:'middle',size,color:c,maxWidth,strokeWidth:size*.18,strokeColor:'#0c0b21',shadowBlur:6,shadowColor:'#140722'})
 if(thumb){
 text('SAU 12 GIỜ ĐÊM',544,'white',89,738);text('ĐỪNG RA NGOÀI!',655,'#ffb92b',92,738)
 let pt=post.localToWorld(V(-4.98,2.62,-10.25)).project(cam),x=(pt.x+1)*W/2-163,y=(1-pt.y)*H/2-29
 ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.rotate(.19);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(73,-53);ctx.lineTo(72,-22);ctx.quadraticCurveTo(153,-26,188,-89);ctx.quadraticCurveTo(168,-6,73,15);ctx.lineTo(84,44);ctx.closePath();ctx.lineWidth=9;ctx.strokeStyle='white';ctx.stroke();ctx.fillStyle='#fa393d';ctx.fill();ctx.restore()
 }else{
 const cue=track.flatMap(a=>a.cues).find(([a,b])=>t>=a&&t<b)
 if(cue){
 const lines=cue[2].split('|'),size=st.isPortrait?54:44
 lines.forEach((s,i)=>text(s,st.safe.bottom-86+(i-lines.length+1)*size*1.18,'#fff7e6',size,st.safe.w*.948))
 }
 }
}
prepare()
function render(sec){
 t=sec;frame=Math.round(t*30)
 let scene=setScene()
 renderer.render(scene,cam)
 st.ctx.drawImage(renderer.domElement,0,0,W,H);layout()
}
st.start(render)
window.snap=(sec,png=false)=>{
 st.seekTo(sec);let c=out.getContext('2d');c.drawImage(st.canvas,0,0,out.width,out.height)
 return out.toDataURL(png?'image/png':'image/jpeg',.963).split(',')[1]
}

// Offline staging and geometry checks. Use the actual meshes, including raised curbs.
window.inspectWorld=()=>{
 let errors=[],samples=0,minFoot=99,maxFoot=-99
 const down=new T.Raycaster(),check=(ok,msg)=>{if(!ok&&errors.length<20)errors.push(msg)}
 function hit(x,z){
 down.set(V(x,5,z),V(0,-1,0));samples++
 return down.intersectObjects(ground,false).find(h=>h.object.parent.visible)?.point.y
 }
 t=0;environment();street.updateMatrixWorld(true)
 for(let {p,x,z,side,door} of houses){
 check(abs(hit(x,z)-.3)<.001,p.name+' floor')
 check(abs(door.position.x+.535)<.001&&door.children[0].position.x===.535,p.name+' pivot')
 check(p.localToWorld(V(0,0,1)).sub(p.position).x*side>.999,p.name+' facing')
 for(let i=0;i<=32;i++){
 let y=hit(mix(x+4*side,-5.26*side,i/32),z)
 check(y>=.119&&y<.301,p.name+' steps '+y)
 }
 }
 for(let n=-25;n<35;n+=.25)for(let x of [-4.4,4.4])check(abs(hit(x,-n)-.12)<.001,'sidewalk '+n)
 for(let o of modules.filter(g=>['lamp','tree','bench','clock'].includes(g.userData.kind))){
 let v=o===post?o.children[0].localToWorld(V(0,-1.34,0)):o.position;check(abs(hit(v.x,v.z)-v.y)<.002,o.name+' support')
 }
 for(let i=0;i<2400;i++){
 t=i/30
 if(t<29.1)continue
 environment()
 if(t>=36&&t<49.4)check(!ui.visible,'early UI')
 check(state()!=='MIDNIGHT'||modules.every(o=>o.visible),'early vanish')
 for(let g of modules)if(g.parent!==street&&g.visible)check(g.parent.visible,'orphan '+g.name)
 hero.root.updateMatrixWorld(true)
 for(let {foot} of hero.limbs){
 let v=foot.localToWorld(V(0,-.1,0)),floor=hit(v.x,v.z)
 check(Number.isFinite(floor),'no support '+t)
 let diff=v.y-floor;minFoot=Math.min(diff,minFoot);maxFoot=Math.max(diff,maxFoot)
 }
 check(abs(hit(-4.37,-8)-.12)<.001,'lost platform '+t)
 }
 check(minFoot>-.003&&maxFoot<.12,'foot height')
 return {errors,samples,minFoot,maxFoot,modules:modules.map(g=>({id:g.name,...g.userData}))}
}
window.planView=i=>{
 t=1;environment();street.fog.density=.002;townBack.visible=false;street.children.find(o=>o.userData.exemption?.startsWith("diagnostic grid")).visible=false; for(let l of lamps)l.halo.visible=false
 const [pos,target]=[[[0,76,-5],[0,0,-5]],[[63,9,-5],[0,0,-5]],[[34,39,43],[0,0,-5]]][i]
 camera(...pos,...target,i===0?57:65)
 renderer.render(street,cam);return renderer.domElement.toDataURL().split(',')[1]
}
