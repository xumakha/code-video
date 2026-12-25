import * as T from 'three'
import {createVillage} from '../../village.js'
import {lettering,loadSignFont} from './type.js'
import {townLibrary} from '../library.js'
const unit=.44
const scaled=p=>p.map(n=>n*unit)
const mix=(a,b,f)=>a.map((v,i)=>(v+(b[i]-v)*f)*unit)
export async function createAnBinh(world,camera,renderer,options={}){
 await loadSignFont()
 const response=await fetch('/out/an-phu/an-binh.json')
 if(!response.ok)throw Error('Run import_an_binh.py before opening An Bình')
 const {parts,shots,actors}=await response.json()
 const rig=options.rig??createVillage(world,camera,{isPortrait:camera.aspect<1})
 const lib=options.lib??await townLibrary()
 const exterior=new T.Group()
 exterior.scale.setScalar(unit)
 world.add(exterior)
 const geometries=[new T.SphereGeometry(.5,14,10),new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,18).rotateZ(Math.PI/2)]
 const material=new T.MeshStandardMaterial({roughness:.87})
 const neon=new T.MeshBasicMaterial()
 const chunks=new Map()
 for(const [kind,color,transform,size,code,shadow,label] of parts){
   const [x,y,z,a,b,c,d,e,f,g,h,i]=transform
   // Open the east pass for the road to An Ph?, leaving the source place intact.
   if(options.joined && x>318 && size[1]>28 && z>-112 && z<278)continue
   if(options.joined && x>320 && z>104 && z<154 && y>1)continue
   if(options.joined && size[0]===870 && z===129 && y===-2.5)continue
   const matrix=new T.Matrix4().set(a,b,c,x,d,e,f,y,g,h,i,z,0,0,0,1)
   if(label){
    const [text,fg]=label
    const canvas=document.createElement('canvas')
    const w=canvas.width=1024,H=canvas.height=Math.max(60,Math.min(1024,Math.round(w*size[1]/size[0])))
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,H)
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillStyle='rgb('+fg.map(n=>Math.round(n*255)).join(',')+')'
    lettering(ctx,text,.93)
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const plane=new T.Mesh(new T.PlaneGeometry(size[0],size[1]),new T.MeshBasicMaterial({map:tex}))
    plane.applyMatrix4(matrix.clone().multiply(new T.Matrix4().makeTranslation(0,0,size[2]/2+.018)))
    exterior.add(plane)
   }
   const key=[kind,Math.floor(x/90),Math.floor(z/90),code===288,shadow].join()
   if(!chunks.has(key))chunks.set(key,{kind,shadow,emissive:code===288,list:[]})
   chunks.get(key).list.push([matrix.scale(new T.Vector3(...size)),new T.Color(color)])
 }
 for(const {kind,shadow,emissive,list} of chunks.values()){
  const batch=new T.InstancedMesh(geometries[kind],emissive?neon:material,list.length)
  list.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
  batch.castShadow=shadow;batch.receiveShadow=true;batch.computeBoundingSphere()
  exterior.add(batch)
 }
 const chars=[]
 const names=['kai','lily','teacher','dad','grandma','ben','mia','mom','gary','pizza_guy','milo','principal','nora','fogg','theo']
 if(options.extras!==false)for(let i=0;i<actors.length;i++){
  const k=await lib.actor(world,names[i],{rig,eyes:[1,2,4,6,7,12].includes(i)?'lashes':'classic'})
  const [x,y,z]=scaled(actors[i])
  k.root.position.set(x,y-unit*1.06,z)
  k.root.rotation.y=[1.14,-1,1,-1.8,-.4,-.75,2,.18,.34,1.42,1.6,2,-1.12,.48,-1.6][i]
  chars.push(k)
 }
 const sun=new T.DirectionalLight()
 const ambient=new T.HemisphereLight(0xfdfdff,0xb69d8d,1.85)
 world.add(sun,sun.target,ambient)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 sun.shadow.normalBias=.031;sun.shadow.bias=-.00033
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const fog=new T.FogExp2(0xc1e1f4,.003)
 world.fog=fog;world.background=fog.color
 camera.far=800;camera.near=.045
 const lookup=id=>shots.find(v=>v.id===id)
 const mark=id=>{
  const p=scaled(lookup(id).SanDien)
  p[1]-=unit*3.34
  return p
 }
 function shot(id,mode='wide',aspect=9/16,progress=.32){
  const k=lookup(id),p=mark(id)
  const u=Math.min(1,Math.max(0,progress))
  if(mode==='map')return [[p[0]+16,p[1]+23,p[2]+21],p,58]
  if(mode==='actor'||mode==='close'){
   const close=mode==='close'
   const az=Math.atan2(k.A[0]-k.SanDien[0],k.A[2]-k.SanDien[2])
   const distance=(close?2.6:5.8)*(aspect<1?1:.83)
   return [[p[0]+Math.sin(az)*distance,p[1]+1.93,p[2]+Math.cos(az)*distance],[p[0],p[1]+(close?1.91:1.25),p[2]],close?37:43]
  }
  return [mix(k.A,k.B,u),mix(k.NhinA,k.NhinB,u),k.FOV]
 }
 const indoor=['08','09','14','15','16','24','25','27','28','29','35','38']
 function update(t,{id='02',weather='day',target,extras=true,wide=false}={}){
  const [x,y,z]=target??mark(id)
  const night=weather==='night',dusk=weather==='sunset',wet=weather==='rain',inside=indoor.includes(id)
  const far=wide||id==='01'||id==='45'
  fog.color.set(night?0x243859:wet?0x99aeba:dusk?0xffbb85:0xb7e1fb)
  fog.density=far?.0021:night?.011:wet?.014:.0042
  sun.target.position.set(x,y,z)
  const r=far?137:inside?13:37
  sun.position.set(x-r*.68,y+r*(dusk?.38:1.56),z+r*.66)
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*4})
  sun.shadow.camera.updateProjectionMatrix()
  ambient.intensity=inside?2.68:night?.83:wet?1.84:1.62
  ambient.color.set(inside?0xfff7e5:night?0xa1c1ff:dusk?0xffe6bd:0xfffffa)
  sun.color.set(night?0x86aaff:dusk?0xffae64:0xffefdb)
  sun.intensity=night?.49:wet?.77:2.46
  chars.forEach((a,i)=>{
   a.root.visible=extras&&a.root.position.distanceTo(camera.position)>1.24
   a.play(i%4?'idle':'look',t+.48*i,{loop:true,face:i%2?'smile':'calm',blink:true})
  })
 }
 function view(id,t=0,opts={}){
  const k=lookup(id)
  const [from,to,fov]=shot(id,opts.mode,camera.aspect,opts.progress??(t/k.Giay))
  camera.position.fromArray(opts.from??from)
  camera.lookAt(...(opts.to??to));camera.fov=opts.fov??fov;camera.updateProjectionMatrix()
  update(t,{...opts,id,target:opts.to??to,wide:opts.mode==='map'})
 }
 return {places:shots,mark,shot,world,rig,lib,exterior,characters:chars,update,view}
}
