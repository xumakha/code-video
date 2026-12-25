import * as T from 'three'
import {installAerialDepth} from './depth.js'
import {loadSignFont} from './type.js'
import {builder,pavement,pick,milk,dark,teal,gold,tile,glass} from './build.js'
import {places,location,mark,shot} from './places.js'
import {details} from './details.js'
import {districts} from './districts.js'
import {townSet} from '../sets.js'
import {townLibrary} from '../library.js'
import {createVillage} from '../../village.js'
export {places,mark,shot}
const PI=Math.PI, V=T.Vector3
export async function createAnPhu(world,camera,renderer,options={}){
 await loadSignFont()
 const lib=options.lib??await townLibrary()
 const rig=options.rig??createVillage(world,camera,{isPortrait:camera.aspect<1})
 const exterior=new T.Group()
 world.add(exterior)
 const g=builder(exterior),{b,beam,cyl,o,tree,put,sign,lantern}=g
 const plane=await pavement(exterior),animations=[]
 const ground=0x90b456
 const waterMat=new T.MeshStandardMaterial({color:0x3a9f9d,roughness:.31})
 const water=new T.Mesh(new T.PlaneGeometry(1550,1250),waterMat)
 water.rotation.x=-PI/2;water.position.y=-1.26;exterior.add(water)
 for(const [z,d] of [[-66,252],[144,120]]){
  b(0xba935e,-35,-2.22,z,356,4.32,d)
  plane(2,-35,z,356,d,-.042)
 }
 for(let i=0;i<37;i++){
  const x=i*10-195
  const H=13+pick(i+99)*46
  o(i%2?0x508c73:0x407d75,x,H*.24,-139-pick(i)*25,58,H,67,0,i,.12)
  o(0x58825d,x,H*.13,-119-pick(i+37)*8,38,H*.46,34)
  if(Math.abs(x-12)>42&&Math.abs(x-72)>39)o(0x559463,-162,6,x,41,24+pick(i)*39,54)
  o(0x5c9261,x,5,157,44,23+pick(73+i)*31,48)
 }
 for(let i=0;i<70;i++){
  const x=pick(i*34.28)*264-144
  tree(x,-103-14*pick(i),1+pick(i+13)*1.5,i%5?'tree':'bamboo')
  tree(x,123+pick(i)*21,1.2+pick(i+44)*1.3)
 }
 for(let i=0;i<19;i++){
  const x=pick(i+8)*33+109
  o(i%2?0xe4a95c:0xf5c784,x,0,-62-57*pick(i),18,6+pick(i+1)*11,15)
 }
 b(0xf1c786,126,-.18,-39,34,.33,198)
 b(0xf5d290,126,-.16,120,34,.3,72)
 for(let i=0;i<15;i++){
  tree(113+pick(i)*16,-36+6.5*i,1+pick(i+2)*.46,'palm')
  if(i%2===0){
   const z=i*6-28
   cyl(dark,135,1.55,z,.12,3.1,.12)
   put('cone',i%4?0xe75c30:teal,135,3.3,z,4.4,1.2,4.4)
   b(milk,136,.38,z,1.2,.34,3.3)
  }
 }
 const roads=[-68,-28,12,52]
 for(const z of roads){
  plane(0,0,z,208,8,0)
  for(let x=-102;x<=102;x+=4)if(Math.abs(x+100)%40>5&&Math.abs(x+100)%40<35)b(milk,x,.014,z,1.95,.018,.12)
 }
 for(const x of [-100,-60,-20,20,60,100]){
  plane(0,x,-26,8,164,-.003)
  for(let z=-105;z<52;z+=4)if(Math.abs(z+108)%40>5&&Math.abs(z+108)%40<35)b(milk,x,.01,z,.12,.018,1.93)
 }
 plane(0,0,116,211,8,.011)
 for(const x of [-60,0,20,60]){
  plane(0,x,100,8,32,.001)
  if(Math.abs(x)===60||x===0){
   b(0x77848a,x,-.46,72,8.08,1.06,32.1)
   for(let j of [-1,1]){
    for(let z=57;z<89;z+=2){
     b(0xf3ddac,x+3.8*j,.71,z,.26,1.58,.28)
     b(tile,x+3.8*j,1.48,z,.42,.16,.43)
     if(z%6===3)b(0xab9d8a,x+2.7*j,-2,z,.78,3.9,1.04)
    }
    for(let y of [.66,1.26])b(tile,x+3.8*j,y,72,.17,.17,32)
   }
  }
 }
 // Compact blocks of houses, open stage on each south frontage.
 await districts(g,exterior,lib,plane,animations)
 details(g,exterior,animations,lib)
 for(let z of roads)for(let x=-98;x<102;x+=20){
  const X=x+10
  cyl(0x71675a,X,3.34,z-4.68,.22,6.64,.22)
  beam(0x645a4b,X,5.24,z-4.68,X,6.06,z-2.92,.15)
  b(0xffedb2,X,6.07,z-2.92,.51,.21,.78)
  if(x<82)for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   if(X>=-10&&X<10)continue
   const h=k=>6.39-.69*Math.sin(k*PI/4)-j*.41
   beam(0x393232,X+i*5,h(i),z-4.68,X+(i+1)*5,h(i+1),z-4.68,.046)
  }
 }
 for(let z of [12]){
  for(let i=0;i<42;i++){
   const x=-20+i
   const Y=6.5-1.3*Math.sin(i*PI/40)
   beam(0x542f2c,x,Y,z+4,x+1,6.5-1.3*Math.sin((i+1)*PI/40),z+4,.035)
   put('cone',[tile,gold,teal,milk][i%4],x,Y-.28,z+4,.51,.65,.51,PI)
  }
 }
 for(let i=-6;i<7;i++)lantern(40+2*i,4.8+.032*i*i,46,.78)
 for(let i=-6;i<6;i++)beam(dark,40+2*i,5.33+.032*i*i,46,42+2*i,5.33+.032*(i+1)*(i+1),46,.06)
 for(let i=0;i<85;i++){
  const x=-145+pick(23+i)*284
  if(Math.abs(x)<7||Math.abs(Math.abs(x)-60)<6||Math.abs(x-40)<5)continue
  o(0x6e8142,x,-.25,59.8,2.37,1.47,2.4)
  o(0x729049,x,-.58,84,1.94,1.75,1.98)
 }
 for(let i=0;i<470;i++){
  const x=pick(i+808)*354-145,z=61+22*pick(i+525)
  b(i%2?0x6fc1b6:0x96d4be,x,-1.227,z,.53+pick(i)*2.44,.038,.08)
 }
 // Sampans use the same river as the bridge and the pier.
 for(let i=0;i<5;i++){
  const boat=new T.Group();exterior.add(boat)
  const f=builder(boat)
  f.put('cap',0x81502a,0,0,0,7,.83,2.3,PI)
  f.b(0xb2733b,0,.39,0,5.6,.12,1.77)
  for(const j of [-1,1]){
   f.b(0x652c21,j*2.86,.58,0,1.91,.31,1.32,0,0,j*.28)
   f.b(0x9d3725,0,.62,j*.87,5.7,.22,.19)
  }
  f.b(0xe39f42,-.47,1.14,0,2.49,1.51,1.6)
  f.b(teal,-.47,2.06,0,3,.31,2.03)
  f.b(glass,-.46,1.39,.81,1.85,.54,.07)
  f.flush()
  animations.push(t=>{
   boat.position.set([-87,-32,22,45,90][i]+Math.sin(t*.23+i)*1.8,-1.13+.076*Math.sin(t*1.6+i),[73,67,76,80,70][i])
   boat.rotation.set(.04*Math.sin(t+i),i*.19,.019*Math.cos(t*2))
  })
 }
 g.flush()
 const rooms=new Map()
 async function room(p){
  let m
  if(['classroom','clinic'].includes(p.id))m=await townSet(lib,rig,world,p.id==='classroom'?'school':'clinic')
  else{
   m=new T.Group();world.add(m)
   const f=builder(m)
   f.b(0xc38a51,0,-.06,0,14,.12,18)
   for(let i=-8;i<=8;i++)f.b(0xa76b40,0,.001,i,14,.008,.023)
   f.b(0xffdfaa,0,3,-5,14,6,.18)
   for(const j of [-1,1]){
    f.b(0xf5cb95,j*7,3,0,.17,6,11)
    f.windowPane(j*4.68,2.74,-4.9,2.9,2.8)
   }
   const place=(k,x,z,s=.44,y=0)=>lib.prop(m,k,s).position.set(x,y,z)
   const model=async(k,x,z,s)=>{const v=await lib.model(m,k,s);v.position.set(x,0,z);v.rotation.y=PI}
   if(p.id==='bedroom'){
    f.b(0x874d31,-2.35,.44,-1.91,2.81,.87,4.51)
    f.b(0x7aa9c4,-2.35,.97,-1.91,2.88,.32,4.48)
    f.b(milk,-2.35,1.23,-3.44,2.37,.33,.98)
    f.b(0x497596,-2.35,1.22,-1.36,2.92,.22,3.25)
    await model('School Chair and Desk',2,-2.45,.53)
    await model('Bookshelf',4.87,-3.6,.48)
    place('soccer_ball',1.8,.6,.58)
    f.sign('NAM',0,3.55,-4.85,2.4,.89,teal)
   }else{
    const office=p.id==='office'
    if(office){f.sign('PHÒNG TRƯỞNG LÀNG',0,3.91,-4.85,5.85,.94,0x972222,gold);f.flag(-3.8,-3,4.81)}
    else{
      f.b(0x244a4b,0,2.65,-4.78,4.16,2.33,.23)
      f.b(0x142834,0,2.66,-4.58,3.91,2.04,.18)
      f.b(0xb45238,-3.89,.49,.14,2.01,.97,5)
      f.b(0xb45238,-4.83,1,.12,.47,2,5)
      f.b(0xf5b374,-3.8,1.03,0,1.77,.22,4.76)
      place('controller',.78,-1.7,.45,1.31)
    }
    f.b(dark,0,1.19,-1.88,4.98,.23,1.97)
    for(let x of [-2.15,2.15])for(let z of [-2.59,-1.2])f.b(dark,x,.6,z,.19,1.2,.19)
    place('mug',-1.1,-1.52,.51,1.32)
    place(office?'map_paper':'cookie_jar',.13,-2,.31,1.32)
    await model('Bookshelf',4.8,-3.8,.48)
    place('rocking_chair',0,-3.61,.46)
   }
   f.flush()
  }
  m.position.set(p.x,.03,p.z-3);m.visible=false;rooms.set(p.id,m)
 }
 for(const p of places.filter(q=>q.inside))await room(p)
 const crowd=new T.Group();exterior.add(crowd)
 const characters=[]
 const cast=['ben','mia','mom','gary','lily','dad','teacher','kai','ivy','principal','grandma','pizza_guy']
 if(options.extras!==false){
  for(let i=0;i<cast.length;i++){
   const a=await lib.actor(crowd,cast[i],{rig,eyes:[1,2,4,6,8,10].includes(i)?'lashes':'classic'})
   characters.push(a)
  }
 }
 const sun=new T.DirectionalLight(0xffedc8,2.8)
 const ambient=new T.HemisphereLight(0xfffbf4,0xc3a997,1.82)
 world.add(ambient,sun,sun.target)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00043;sun.shadow.normalBias=.033
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 camera.far=750;camera.near=.06
 installAerialDepth(world,camera,exterior)
 const fog=new T.FogExp2(0xffe6c8,.007);world.fog=fog
 const sky=new T.Mesh(new T.SphereGeometry(695,36,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color()},horizon:{value:new T.Color()}},
  vertexShader:'varying float v;void main(){v=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying float v;uniform vec3 top;uniform vec3 horizon;
  void main(){gl_FragColor=vec4(mix(horizon,top,pow(clamp(v*1.8,0.,1.),.65)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
 }))
 world.add(sky)
 const lamps=new T.Group();exterior.add(lamps)
 const lampMat=new T.MeshBasicMaterial({color:0xffdd88})
 for(let z of roads)for(let x=-88;x<100;x+=20){
  const light=new T.Mesh(new T.SphereGeometry(.28,8,6),lampMat);light.position.set(x,5.98,z-2.9);lamps.add(light)
 }
 for(const [x,y,z] of [[-40,1.98,.18],[0,2,-.42],[40,2,.82],[80,2,.81],[40,2,36.28],[80,2,-3.72],[-80,2,39.84],[-40,2,-48.84]]){
  for(const j of [-2,-1,1,2]){
    const pane=new T.Mesh(new T.PlaneGeometry(1.53,1.9),lampMat)
    pane.position.set(x+j*2.92,y,z+.045)
    lamps.add(pane)
  }
 }
 const rainPositions=new Float32Array(1600*6)
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.BufferAttribute(rainPositions,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc8e5ff,transparent:true,opacity:.54}))
 rain.frustumCulled=false;exterior.add(rain)
 let current=''
 function focus(id){
  const p=location(id)
  exterior.visible=!p.inside
  for(const [k,m] of rooms)m.visible=k===id
  current=id
 }
 function update(t,{id=current||'gate',weather='day',power=true,extras=true,traffic=false,target,wide=false}={}){
  if(id!==current)focus(id)
  const p=location(id), [x,y,z]=target??mark(id)
  const night=weather==='night',wet=weather==='rain',dusk=weather==='sunset'
  const horizon=night?0x405878:wet?0xb4bec5:dusk?0xffb275:0xd2edfb
  sky.material.uniforms.top.value.set(night?0x0c1736:wet?0x657983:dusk?0x805998:0x4cace7)
  sky.material.uniforms.horizon.value.set(horizon)
  sky.position.copy(camera.position)
  fog.color.set(horizon);fog.density=p.inside?.002:wide?.00165:wet?.019:night?.012:.0067
  ambient.intensity=night?(power?.85:.36):wet?1.75:1.69
  ambient.color.set(night?0xaec8ff:dusk?0xffdfca:0xfff9ef)
  sun.intensity=night?.37:wet?.65:dusk?2.62:2.47
  sun.color.set(night?0x929fff:dusk?0xffa359:0xfff3da)
  sun.target.position.set(x,y,z)
  const r=wide?123:p.inside?11:31
  sun.position.set(x-r*.72,y+r*(dusk?.33:1.4),z+r*.7)
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*4})
  sun.shadow.camera.updateProjectionMatrix()
  lamps.visible=night&&power
  rain.visible=wet
  if(wet){
   for(let i=0;i<1600;i++){
    const a=x+pick(i)*37-18,Y=23-((pick(i+993)*23+t*19)%23),Z=z+pick(i+123)*34-17
    rainPositions.set([a,Y,Z,a+.11,Y-.84,Z],i*6)
   }
   rainGeo.attributes.position.needsUpdate=true
  }
  for(const fn of animations)fn(t,{power,traffic})
  crowd.visible=extras&&!p.inside&&!wide
  if(crowd.visible)characters.forEach((person,i)=>{
   const base=[0,0]
   const market=id==='market'||id==='food'
   let X=base[0],Z=base[1]
   if(market){X=(i%2?1:-1)*(i<6?2.34:9.2);Z=1+Math.floor(i%6/2)*4.85}
   if(id==='school')Z+=2
   if(!market){
    const spots=[[-4,2],[5,1],[-7,4],[7,2],[-8,5],[8,5],[-9,6],[11,8],[-6,9],[7,9],[-11,10],[12,10]]
    ;[X,Z]=spots[i]
   }
   const family=['home','alley','warehouse','factory','lab','police','temple'].includes(id)
   person.root.visible=family?i===0||i===3:market?i<6:i<9
   if(id==='market'&&i>=4)person.root.visible=false
   if(id==='gate'){person.root.visible=i===2||i===3;X=i===2?-2.3:2.4;Z=2}
   if(id==='school'){Z+=1;if(i===1||i===5)person.root.visible=false}
   if(id==='station')Z+=4
   if(id==='home')person.root.visible=false
   if(id==='square'){X*=.82;Z+=2}
   if(id==='hall'||id==='hospital')Z+=3
   const moving=i>=6&&!market
   person.root.position.set(p.x+X+(moving?Math.sin(.54*t+i)*1.56:0),.04,p.z+Z)
   person.root.rotation.y=moving?Math.atan2(Math.cos(.54*t+i),.16):X>0?-.83:.83
   person.play(moving?'walk':i%3===0?'wave':'idle',t+i*.33,{face:i%2?'smile':'calm',loop:true,blink:true})
  })
  if(['pond','bridge','pier','overview','coast','dunes','energy','farm','paddy','forest','orchard','stadium'].includes(id))crowd.visible=false
 }
 function view(id,t=0,opts={}){
  const [from,to,fov]=shot(id,opts.mode,camera.aspect)
  const eye=opts.from??from,aim=opts.to??to
  camera.position.fromArray(eye);camera.fov=opts.fov??fov;camera.lookAt(...aim);camera.updateProjectionMatrix()
  update(t,{...opts,id,target:aim,wide:id==='overview'||opts.mode==='map'})
 }
 return {ambient,sun,sky,world,exterior,rooms,rig,lib,places,mark,shot,view,update,focus,characters}
}
