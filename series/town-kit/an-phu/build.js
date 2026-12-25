import * as T from 'three'
import {lettering} from './type.js'
import {ground} from '../index.js'
const V=T.Vector3, PI=Math.PI
export const pick=(i)=>{const f=Math.sin(i*73.136+41.9)*11873.829;return f-Math.floor(f)}
export const tile=0xb93c25, dark=0x593325, gold=0xffcd59, milk=0xffefc4, teal=0x136e70, glass=0x306073
export function builder(parent){
 const geometries={
  box:new T.BoxGeometry(),ball:new T.DodecahedronGeometry(.5,0),
  cyl:new T.CylinderGeometry(.5,.5,1,12),cone:new T.ConeGeometry(.5,1,10),
  cap:new T.CylinderGeometry(.29,.5,1,8)
 }
 const chunks=new Map(), scratch=new T.Object3D()
 const material=new T.MeshStandardMaterial({roughness:.86,flatShading:true})
 const labels=new Map(), lamps=[]
 function put(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const key=[kind,Math.floor((x+20)/40),Math.floor((z+20)/40)].join('/')
   if(!chunks.has(key))chunks.set(key,{kind,data:[]})
   scratch.position.set(x,y,z);scratch.rotation.set(rx,ry,rz,'YXZ');scratch.scale.set(w,h,d)
   scratch.updateMatrix()
   chunks.get(key).data.push([scratch.matrix.clone(),c])
 }
 const b=(...v)=>put('box',...v),o=(...v)=>put('ball',...v),cyl=(...v)=>put('cyl',...v)
 function beam(c,x,y,z,X,Y,Z,w=.1){
  const a=new V(X-x,Y-y,Z-z)
  b(c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,w,a.length(),-Math.atan2(a.y,Math.hypot(a.x,a.z)),Math.atan2(a.x,a.z))
 }
 function flush(){
   for(const {kind,data} of chunks.values()){
    const batch=new T.InstancedMesh(geometries[kind],material,data.length)
    data.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(c))})
    batch.castShadow=batch.receiveShadow=true
    batch.computeBoundingSphere();parent.add(batch)
   }
   chunks.clear()
 }
 function sign(text,x,y,z,w,h,bg=teal,fg=0xfff4cf,angle=0){
   const key=[text,w,h,bg,fg].join('/')
   if(!labels.has(key)){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=Math.max(80,Math.round(768*h/w))
    const g=canvas.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0')
    g.fillStyle=hex(bg);g.fillRect(0,0,768,canvas.height)
    g.fillStyle=g.strokeStyle=hex(fg);g.lineWidth=4
    g.strokeRect(8,8,752,canvas.height-16)
    lettering(g,text)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    labels.set(key,new T.MeshBasicMaterial({map}))
   }
   const obj=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(key))
   obj.position.set(x,y,z);obj.rotation.y=angle;parent.add(obj)
 }
 function flag(x,z,h=6){
  cyl(0xbeb4a2,x,h/2,z,.09,h,.09)
  b(0xd91b27,x+1.16,h-.82,z,2.32,1.58,.04)
  const shape=new T.Shape()
  for(let i=0;i<10;i++){
   const a=PI/2+i*PI/5,r=i%2?.18:.49
   shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)
  }
  const star=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xffe341,side:T.DoubleSide}))
  star.position.set(x+1.16,h-.82,z+.023);parent.add(star)
  const back=star.clone();back.position.z=z-.023;parent.add(back)
 }
 function tree(x,z,s=1,type='tree'){
  const r=pick(x*17+z)
  if(type==='bamboo'){
   for(let j=0;j<6;j++){
    const X=x+pick(j+x)*2-1,Z=z+pick(j+z)*2-1,H=(5+pick(j+z+x)*3)*s
    cyl(0x718937,X,H/2,Z,.15,H,.15)
    for(let i=0;i<3;i++)o(i%2?0x4a883e:0x8eaf3e,X+sin(j+i)*.74,H-i*.75,Z,2.5,1.25,1.1,0,j,i-.7)
   }
   return
  }
  const palm=type==='palm'
  const h=(palm?6:3.8)*s
  cyl(0x835330,x,h/2,z,.42*s,h,.42*s)
  if(palm){
   for(let i=0;i<10;i++){
    const a=2*PI*i/10
    o(i%2?0x45813d:0x74ac47,x+sin(a)*1.34*s,h+sin(i)*.35,z+Math.cos(a)*1.34*s,1.45*s,.58*s,4.45*s,.21+sin(i)*.35,a)
   }
   for(let i=0;i<3;i++)o(0xa4b533,x+sin(i*2)*.32,h-.55,z+Math.cos(i*2)*.32,.61,.8,.62)
  }else{
   for(let i=0;i<5;i++){
    const a=i*1.57+r,X=x+sin(a)*1.5*s,Z=z+Math.cos(a)*1.5*s
    beam(dark,x,h*.49,z,X,h,Z,.21*s)
    const hue=type==='flame'?[0xee592a,0xcd381c,0xf87a33]:[0x357a42,0x60a543,0x8cb83f]
    o(hue[i%3],X,h+i*.19*s,Z,4.1*s,3.34*s,3.85*s,0,a,.17)
   }
   o(type==='flame'?0xe74625:0x6faa41,x,h+1.4*s,z,4*s,3.9*s,4*s)
  }
 }
 const sin=Math.sin
 function roof(x,y,z,w,d,c=tile,rise=1.8){
  const l=Math.hypot(rise,d*.5),a=Math.atan2(rise,d*.5)
  for(const k of [-1,1]){
   b(c,x,y+rise/2,z+k*d*.25,w,.26,l+.2,k*a)
   for(let j=0;j<6;j++)b(j%2?0xa33420:0xcb4d2a,x,y+.14+j*rise/6,z+k*d*.5*(1-j/6),w+.05,.075,.14,k*a)
   for(const j of [-1,1])b(dark,x+j*w*.485,y+rise*.5,z+k*d*.25,.12,.4,l+.35,k*a)
  }
  b(0x813422,x,y+rise+.16,z,w+.4,.38,.38)
 }
 function lantern(x,y,z,s=1){
  b(0x4f2e26,x,y+.6*s,z,.038,s,.038)
  o(0xd83022,x,y,z,.91*s,1.16*s,.91*s)
  cyl(gold,x,y-.47*s,z,.45*s,.14*s,.45*s)
  cyl(gold,x,y-.8*s,z,.064*s,.6*s,.064*s)
 }
 function windowPane(x,y,z,w=1.65,h=2,c=teal){
  b(milk,x,y,z,w+.3,h+.3,.14)
  b(glass,x,y,z+.1,w,h,.09)
  for(const i of [-1,0,1])b(c,x+i*w*.46,y,z+.17,.085,h,.1)
  b(0xc4e0c9,x,y+.24,z+.18,w,.09,.1)
  b(milk,x,y-h*.5-.13,z+.19,w+.48,.15,.46)
 }
 function building(x,z,w,d,floors,c,name='',style='tile',accent=teal){
  const y=floors*3.9,F=z+d/2
  b(c,x,y/2,z,w,y,d)
  b(0xa48a73,x,.23,z,w+.2,.46,d+.2)
  for(let i=0;i<floors;i++){
   const Y=i*3.9
   b(milk,x,Y+3.75,z,w+.34,.27,d+.35)
   if(i===0){
    b(milk,x,1.62,F,3.27,3.24,.28)
    for(const k of [-1,1]){
     b(accent,x+k*.71,1.51,F+.17,1.35,3,.17)
     b(0x254656,x+k*.71,1.98,F+.27,1.07,1.63,.08)
     b(gold,x+k*.19,1.28,F+.36,.09,.37,.09)
    }
    b(0xa29c8c,x,.09,F+.55,4.16,.18,1.14)
   }
   const count=Math.floor((w/2-1)/2.92)
   for(let j=1;j<=count;j++)for(const k of [-1,1])windowPane(x+k*j*2.92,Y+1.96,F+.04)
   if(i>0){
    windowPane(x,Y+1.94,F+.04,2.1,2.6)
    b(milk,x,Y+.06,F+.68,w+.1,.23,1.55)
    for(let j=-w/2;j<=w/2;j+=.6)b(accent,x+j,Y+.6,F+1.33,.065,1.1,.065)
    b(accent,x,Y+1.15,F+1.33,w+.12,.08,.08)
    b(0xb95d38,x-w*.23,Y+.37,F+1,w*.25,.46,.43)
    for(let j=0;j<4;j++)o(0x45753b,x-w*.34+j*w*.07,Y+.79,F+1,.78,.89,.8)
   }
   for(const k of [-1,1])for(let j=-1;j<=1;j++){
    b(glass,x+k*(w/2+.04),Y+2,z+j*d*.29,.1,1.85,1.43)
    b(milk,x+k*(w/2+.12),Y+1,z+j*d*.29,.29,.18,1.62)
   }
  }
  if(style==='tile')roof(x,y,z,w+1.47,d+1.7,tile,Math.min(d*.31,2.8))
  else{
   b(milk,x,y+.22,z,w+.57,.44,d+.6)
   cyl(0x8095a1,x-w*.23,y+1.34,z,1.78,2.1,1.78)
   for(let j=0;j<3;j++)cyl(0xc1d1cf,x-w*.23,y+.54+j*.79,z,1.86,.12,1.86)
   b(accent,x+w*.19,y+1,z,2.45,1.6,2.3)
  }
  if(name){
   const W=Math.min(w-.35,Math.max(5.7,name.length*.49))
   b(accent,x,3.79,F+1.52,W,.99,.19)
   sign(name,x,3.79,F+1.63,W,1.04,accent)
   for(let j=0;j<12;j++)b(j%2?milk:accent,x-w/2+(j+.5)*w/12,3.03,F+.99,w/12+.003,.15,1.91,.19)
  }
 }
 function gate(x,z,text){
  for(const j of [-1,1]){
   b(0xc36a43,x+j*4.16,3,z,1.22,6,1.49)
   for(const y of [.34,1,4.93,5.72])b(milk,x+j*4.16,y,z,1.57,.31,1.75)
   b(0x893328,x+j*4.16,2.96,z+.76,.81,3.55,.06)
   for(let i=0;i<5;i++)b(gold,x+j*4.16,1.64+i*.66,z+.81,.29,.29,.05,0,0,PI/4)
   lantern(x+j*3.01,4.57,z+.24)
  }
  b(0xffd789,x,5.84,z,9.8,1.61,1.9)
  sign(text,x,5.88,z+.98,6.85,1.25,0x842d21,gold)
  roof(x,6.62,z,11.5,3.88,tile,1.37)
  b(0xe8b24f,x,8.21,z,5.97,.74,1.25)
  roof(x,8.51,z,7.7,2.65,tile,.98)
  for(const j of [-1,1])beam(dark,x+j*5.6,6.66,z+2,x+j*6.3,7.18,z+2,.18)
 }
 return {b,o,cyl,beam,put,flush,sign,flag,tree,roof,lantern,building,gate,windowPane,lamps}
}

export async function pavement(world){
 const textures=await Promise.all([ground('asphalt',8,8,6),ground('concrete',12,12,6),ground('grass',100,100,8)])
 return (i,x,z,w,d,y=0)=>{
  const geo=new T.PlaneGeometry(w,d)
  const uv=geo.attributes.uv,k=[8,12,100][i]
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*w/k,uv.getY(j)*d/k)
  const obj=new T.Mesh(geo,textures[i])
  obj.rotation.x=-PI/2;obj.position.set(x,y,z);obj.receiveShadow=true
  world.add(obj)
 }
}
