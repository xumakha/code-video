import * as T from 'three'
import {GLTFLoader} from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js'

export async function villageAssets(names){
 const loader=new GLTFLoader(), library=new Map()
 const db=await (await fetch(new URL('./parts.json',import.meta.url))).json()
 await Promise.all([...new Set(names)].map(async name=>{
  const m=(await loader.loadAsync('/out/village-kit/'+name+'.glb')).scene
  const bounds=new T.Box3().setFromObject(m),center=bounds.getCenter(new T.Vector3())
  m.position.sub(center);m.position.y+=bounds.getSize(new T.Vector3()).y/2
  m.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true;if(x.material?.map)x.material.emissive?.setHex(0x0b0c09)}})
  library.set(name,m)
 }))
 function put(parent,name,x,z,height,yaw=0,y=0){
  const o=new T.Group()
  if(library.has(name))o.add(library.get(name).clone())
  else if(db[name]&&!name.startsWith('wear/')){
   for(const [color,a,b,c,w,h,d,r,mat,shape,,text] of db[name]){
    let geo=shape==='Ball'?new T.SphereGeometry(.5,14,10):new T.BoxGeometry()
    let m=mat==='Neon'?new T.MeshBasicMaterial({color:'#'+color}):new T.MeshStandardMaterial({color:'#'+color,roughness:.84})
    let part=new T.Mesh(geo,m);part.position.set(a,b,c);part.scale.set(w,h,d);part.rotation.z=r
    part.castShadow=part.receiveShadow=true;o.add(part)
    if(text){
     let cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w)
     let ctx=cv.getContext('2d');ctx.fillStyle='#'+color;ctx.fillRect(0,0,768,cv.height)
     ctx.fillStyle='#fff3c1';ctx.font='900 '+cv.height*.67+'px Mont,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,cv.height*.52,722)
     let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
     let label=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex}));part.add(label);label.position.z=.63
    }
   }
  }else throw Error('Unknown scenery asset '+name)
  const h=new T.Box3().setFromObject(o).getSize(new T.Vector3()).y
  if(height)o.scale.setScalar(height/h)
  o.position.set(x,y,z);o.rotation.y=yaw;o.name=name;parent.add(o);return o
 }
 return put
}

const nature='nature-kit/',house='city-kit-suburban/',road='city-kit-roads/'
export const villageSquareModels=[
 ...'tree_oak tree_detailed tree_detailed_fall tree_pineRoundA grass_large flower_redB flower_yellowA flower_purpleB rock_largeA crops_cornStageD crops_wheatStageB crop_pumpkin crops_bambooStageB'.split(' ').map(x=>nature+x),
 ...'building-type-a building-type-m building-type-h fence'.split(' ').map(x=>house+x),
 road+'electricity-pole',road+'light-curved','car-kit/tractor','car-kit/delivery','food-kit/loaf-baguette'
]
export async function villageSquare(scene,rig){
 const put=await villageAssets(villageSquareModels),o=new T.Group()
 scene.add(o)
 const {box:B}=rig
 const ground=rig.surface('90bd52',2);ground.map.repeat.set(13,17)
 const lane=rig.surface('d1af80',2);lane.map.repeat.set(5,20)
 B(o,ground,0,-.14,0,80,.26,90).receiveShadow=true
 B(o,lane,0,-.04,0,6.45,.09,64).receiveShadow=true
 const add=(...a)=>put(o,...a), N=(id,...a)=>add(nature+id,...a)
 const waving=[]
 for(let i=-4;i<3;i++)for(let k of [-1,1]){
  const z=i*7.75
  if(k<0&&i===0)add('market',-7.95,z,3.82,1.23)
  else if(k>0&&i===0){
   for(let j=0;j<6;j++)for(let v=0;v<5;v++)waving.push(N(v<3?'crops_wheatStageB':'crops_cornStageD',5.1+v*.58,z-2.9+j*.83,v<3?.72:1.51,j))
   add('car-kit/tractor',6.1,2.65,1.75,-.71)
   N('crop_pumpkin',4.13,1.76,.58)
  }else add(house+'building-type-'+['a','m','h'][Math.abs(i+k)%3],8.43*k,z,4.09,-k*1.51)
  N(i%3===0&&i!==0?'tree_detailed_fall':'tree_oak',k*4.65,z-3.02,4.92+.44*Math.cos(i),i)
  N('tree_detailed',k*10,z-3,6.31,i)
  if(i<0&&i%2===0)add(road+(k===1?'electricity-pole':'light-curved'),k*4.16,z-2.04,k===1?5.17:4.37,k)
  if(i!==0||k===1)add('fence',k*4.47,z,.77,1.57)
  for(let j=0;j<11;j++){
   let s=i*41+j*13+k*2
   let x=k*(3.27+.48*Math.abs(Math.sin(s)))
   let a=N(j%3===0?['flower_redB','flower_yellowA','flower_purpleB'][Math.abs(s)%3]:'grass_large',x,z-3.5+j*.7,.16+.22*Math.abs(Math.sin(s*8)),s)
   if(j%3===0)waving.push(a)
  }
 }
 add('stall',-3.42,.83,2.44,.76)
 add('crate',-2.71,2.18,.73,.2)
 add('food-kit/loaf-baguette',-2.72,2.22,.23,.72,.75)
 add('bench',3.48,-4.58,1.05,-1.35)
 add('car-kit/delivery',-2.01,-12.51,1.73,.34)
 add('school',0,-24,6.2)
 for(let i=0;i<13;i++)N('tree_pineRoundA',i*1.77-11,-29,7.5+2*Math.cos(i),i)
 const pennants=[]
 for(let z of [-2.7,-10.45,-18.2]){
  for(let j=-8;j<=8;j++){
   let x=j*.52,y=4.53+x*x*.049
   B(o,'694937',x,y,z,.55,.023,.022).rotation.z=.098*x
   let knot=new T.Group();o.add(knot);knot.position.set(x,y,z)
   let geo=new T.ConeGeometry(.274,.45,3)
   let flag=new T.Mesh(geo,new T.MeshStandardMaterial({color:[0xff5441,0xffd444,0x20bab4,0xfff5cc][Math.abs(j+8)%4]}))
   knot.add(flag);flag.position.y=-.21;flag.rotation.z=Math.PI;flag.scale.z=.1;pennants.push(knot)
  }
 }
 return {root:o,put,seek(t){
  waving.forEach((v,i)=>v.rotation.z=.055*Math.sin(t*3.1+i*.68))
  pennants.forEach((v,i)=>v.rotation.x=.19+.31*Math.sin(t*4.1+i*.63))
 }}
}
