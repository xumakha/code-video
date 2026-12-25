import * as T from 'three'
import {createAnPhu} from './map.js'
import {createAnBinh} from './an-binh.js'
import {builder,pavement,gold,milk,teal} from './build.js'

const offset=[-404,0,12]
const shift=a=>a.map((v,i)=>v+offset[i])
const custom=[
 ['valley','Hai làng ven sông',[-176,0,10],[-116,432,487],[-179,0,5],53],
 ['road','Đường liên xã',[-191,.06,12],[-213,5.5,13],[-172,2.52,12],49],
 ['rest','Trạm nghỉ ven đường',[-172,.04,4],[-170,3,12],[-172,2.21,2],48],
 ['ferry','Khúc sông giáp làng',[-204,.04,56],[-175,14,72],[-219,1,69],52],
 ['aura','ATM Aura',[74.5,.02,2.54],[75.6,2,7.6],[75.42,1.75,1],47],
 ['life','Máy bán tuổi thọ',[45.8,.03,-37.55],[46.2,2,-32.4],[46.43,1.75,-39],46],
 ['sleep','Máy ngủ',[33.76,.03,-81.55],[34.1,2,-76.52],[34.5,1.74,-83],47]
].map(([id,label,point,from,to,fov])=>({id,label,point,from,to,fov}))
export async function createValley(world,camera,renderer,options={}){
 const ap=await createAnPhu(world,camera,renderer,options)
 const other=new T.Group()
 const ab=await createAnBinh(other,camera,renderer,{...options,rig:ap.rig,lib:ap.lib,joined:true})
 const west=new T.Group()
 west.position.fromArray(offset)
 west.add(ab.exterior,...ab.characters.map(a=>a.root))
 ap.exterior.add(west)
 const g=builder(ap.exterior)
 const plane=await pavement(ap.exterior)
 plane(0,-177.98,12,149,8,.046)
 for(let i=-250;i<-105;i+=4)g.b(milk,i,.064,12,2,.012,.125)
 for(const j of [-1,1])for(let x=-248;x<-106;x+=8){
  g.b(0xe8e2c9,x,.41,12+j*4.3,.33,.83,.37)
  g.b(0xe34424,x,.81,12+j*4.3,.35,.22,.38)
 }
 for(let i=0;i<10;i++){
  const X=-246+i*9.1
  g.tree(X,20.2,1.31,i%3?'tree':'palm')
  if(i<7)g.tree(X,3.7,1.26,i%3?'palm':'bamboo')
 }
 g.building(-172,-3,13,9,1,0xffda84,'NƯỚC MÍA','tile',teal)
 g.tree(-181,-1,1.52)
 g.tree(-164,2,1.2,'palm')
 for(let i=-1;i<=1;i++){
  g.cyl(0xbb3b2b,-169,1.07,3.7+i*1.52,1.25,.19,1.25)
  g.cyl(0x4f423d,-169,.55,3.7+i*1.52,.17,1.08,.17)
 }
 for(const [x,z,name,angle] of [[-208,7,'AN PHÚ →',-Math.PI/2],[-145,17,'AN BÌNH →',Math.PI/2]]){
   g.cyl(0x68786b,x,1.84,z,.19,3.7,.19)
   g.sign(name,x,3.57,z,4.34,1.27,teal,milk,angle)
 }
 for(let i=-5;i<=5;i++){
   const x=-201+i
   g.b(0x916442,x,.01,56,1.04,.16,7)
 }
 for(let i=0;i<3;i++){
   g.tree(-193-i*10,50,1.55,'palm')
   g.tree(-196-i*8,96,1.36)
 }
 for(let i=0;i<22;i++){
  const X=-254+i*4.7
  if(i%3)g.tree(X,46+Math.cos(i)*5,.91+(i%3)*.24,i%4===0?'bamboo':'tree')
  g.tree(X,99+Math.sin(i)*6,1.03+(i%4)*.11,i%3?'palm':'tree')
 }
 for(let side of [-1,1]){
  const Z=side<0?-18:32
  for(let j=0;j<5;j++){
   const X=-242+16*j
   g.b(j%2?0xbbac32:0x8dbb47,X,.075,Z,15.3,.14,17.6)
   for(let k=-5;k<=5;k++)g.b(j%2?0xf2cc4c:0xadd954,X+k*1.33,.25,Z,.62,.41,17)
  }
 }
 for(const i of [-1,1]){
   for(let j=0;j<3;j++){
    const z=i<0?-3:24
    g.building(-200+j*7.4,z,7,8,1+(j===1?1:0),[0xe4c38b,0xf5e4be,0xc5ddaa][j],'','tile')
   }
 }
 for(let x=-242;x<=-216;x+=7)g.tree(x,-11,1.39)
 g.flush()
 const places=[custom[0],...ap.places,...custom.slice(1),...ab.places]
 const byId=new Map(places.map(p=>[p.id,p]))
 const mark=id=>byId.get(id).point??(byId.get(id).A?shift(ab.mark(id)):ap.mark(id))
 function shot(id,mode='wide',aspect=camera.aspect,u=.28){
  const q=byId.get(id)
  if(!q)throw RangeError(id)
  if(q.A){
   const [a,b,c]=ab.shot(id,mode,aspect,u)
   if(aspect<.85&&mode==='wide'&&['31','25','28','30','36'].includes(id))return [shift(a),shift(b),Math.min(82,c+17)]
   return [shift(a),shift(b),aspect<.85&&['02','06','08','12','13','24','31','34','37'].includes(id)&&mode==='wide'?Math.min(77,c+12):c]
  }
  if(q.point){
   if(id==='valley'&&aspect<.9)return [[-191,420,6],[-192,0,0],79]
   if(mode==='wide'&&['aura','sleep','life'].includes(id)&&aspect<.9){
     const [x,y,z]=q.from
     return [[x-.28,y,z+1.87],q.to,51]
   }
   const [x,y,z]=q.point
   if(mode==='actor'||mode==='close'){
    const close=mode==='close'
    return [[x+.26,y+1.94,z+(close?2.75:5.61)],[x,y+(close?1.86:1.29),z],41]
   }
   return [q.from,q.to,q.fov]
  }
  return ap.shot(id,mode,aspect)
 }
 let current='gate'
 function update(t,opts={}){
  current=opts.id??current
  const q=byId.get(current)
  const focus=opts.target??mark(current)
  const far=opts.wide||['valley','01','45','overview'].includes(current)
  const apId=q.A||q.point?'overview':current
  ap.update(t,{...opts,id:apId,target:focus,wide:far})
  const inside=['08','09','14','15','16','24','25','27','28','29','35','38'].includes(current)
  if(inside)ap.ambient.intensity=2.68
  if(current==='valley')world.fog.density=.00069
  ab.characters.forEach((a,i)=>{
   a.root.visible=opts.extras!==false&&!(current==='21'&&i===4)&&a.root.getWorldPosition(new T.Vector3()).distanceTo(camera.position)>1.25
   a.play(i%4?'idle':'look',t+.22*i,{loop:true,face:i%2?'smile':'calm',blink:true})
  })
 }
 function view(id,t=0,opts={}){
  const p=byId.get(id)
  const u=opts.progress??(p.Giay?t/p.Giay:.28)
  const [eye,target,fov]=shot(id,opts.mode,camera.aspect,u)
  camera.position.fromArray(opts.from??eye)
  camera.lookAt(...(opts.to??target));camera.fov=opts.fov??fov
  camera.updateProjectionMatrix()
  update(t,{...opts,id,target:opts.to??target,wide:opts.mode==='map'||opts.wide})
 }
 return {...ap,west,ab,places,mark,shot,view,update}
}
