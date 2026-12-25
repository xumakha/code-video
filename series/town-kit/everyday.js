import * as T from 'three'
import { GLTFLoader } from '/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from '/node_modules/three/examples/jsm/utils/SkeletonUtils.js'

const base='/series/town-kit/local-props/'
const sizes={
 poly:{schoolbus:8,rabbit:.7,cap:1,cell:.28,solar:2.6,dam:27,ambulance:5.8,footbridge:7,bus2:9,cottage:9,house:10,townhouse:11,villa:12,shed:4,cabin:8,shop:9,countryhouse:10,well:3,bamboo:5,bamboogrove:6,palm:7,flowers:.81,hedge:1.41,lilypad:.44,fountain:5,waterTower:13,waterTank:3.75,powerline:19,antenna:2.1,fence:2.91,bench:2.38,lamp:5,lantern:.76,schooldesk:1.69,faucet:.55,'kitchen-tap':.65,'basin-tap':.46,balloon:1.55,balloons:1.84,'balloon-alt':1.67,'hot-air-balloon':16,wrench:.56,saw:.72,mallet:.61,ladder:3.4,toolbox:.85,crowbar:1,sledgehammer:1.45,pipes:3,bike:2.35,motorbike:2.51,phone:.34,smartphone:.32,backpack:.85,bag:.74,ricecooker:.61,chicken:.62,market:10,stalls:6,book:.46,crops:1.42,barn:11,silo:12,farm:14,gold:.54,moneybag:.8,coin:.24,clock:.39,timer:.34,telescope:1.79},
 furniture:{books:.48,bear:.7,bathtub:2.42,bathroomMirror:1.17,bathroomSink:1.42,bathroomSinkSquare:1.42,shower:2.72,toilet:1.18,washer:1.24,dryer:1.24,bedBunk:2.92,bedDouble:2.85,bedSingle:2.85,lampRoundTable:.69,lampRoundFloor:2,loungeSofa:3,loungeChair:1.43,televisionModern:1.82,televisionVintage:.99,radio:.57,kitchenFridge:2.52,kitchenFridgeLarge:2.66,kitchenBlender:.6,kitchenMicrowave:.81,kitchenCoffeeMachine:.69,desk:2,laptop:.65,computerScreen:.94,computerKeyboard:.65,computerMouse:.21,bookcaseOpen:2.7,trashcan:.86,pottedPlant:1.1,bench:2.68,table:2.04,tableRound:1.8,tableCoffee:1.32,sideTable:.83,cardboardBoxOpen:.84,cardboardBoxClosed:.8,rugRectangle:2.71},
 food:{plate:.43,egg:.14,bowl:.34,bread:.52,can:.24,'cake-birthday':.63,'cooking-knife':.48,'frying-pan':.64,pot:.58,'bottle-ketchup':.43,'cutting-board':.55,'rice-ball':.23,fish:.58},
 survival:{'tool-axe':1.13,'tool-hoe':1.74,'tool-shovel':1.94,'tool-pickaxe':1.74,'tool-hammer':.72,bucket:.76,bottle:.46,fish:.58,tent:3.71,workbench:2.5,'tree-log':2.6},
 car:{tractor:4.8,truck:6.9,delivery:6.3,firetruck:8.6,'garbage-truck':8.3,'tractor-shovel':6.6},
 'mini-market':{'shopping-basket':.76,'cash-register':.64,'shopping-cart':1.48},
 'city-suburban':{planter:1.3,'tree-large':6.3,'fence-low':2.8},
 nature:{canoe:4.6,cactus_short:1.13,campfire_logs:1.2,bridge_wood:6.8,rock_largeA:2.2,tree_oak:6.6,tree_palm:7.22},
 factory:{'lever-single':.87,'button-floor-round':1.3,'cog-a':1.28,crane:9.5}
}
function sizeFor([group,name]){
 return sizes[group]?.[name]??({'city-suburban':12,'city-commercial':name.includes('skyscraper')?38:16,food:.33,furniture:1.42,car:5.5,'mini-market':2.45,survival:1.28,factory:3.2}[group]??1)
}
export async function everyday(){
 const res=await fetch(base+'catalog.json')
 if(!res.ok)throw Error('Run python series/town-kit/get-props.py first')
 const items=await res.json(),cache=new Map(),used=new Set()
 const loader=new GLTFLoader()
 async function load(id){
  const gltf=await loader.loadAsync(base+items[id].file)
  const node=gltf.scene
  node.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  return node
 }
 async function place(parent,id,{size=sizeFor(id.split('/')),at=[0,0,0],yaw=0,center=false}={}){
  if(!Object.hasOwn(items,id))throw RangeError('Unknown prop '+id)
  if(!cache.has(id))cache.set(id,load(id).catch(e=>{cache.delete(id);throw e}))
  const obj=clone(await cache.get(id))
  obj.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(obj,true),mid=bounds.getCenter(new T.Vector3())
  const span=Math.max(...bounds.getSize(new T.Vector3()).toArray())
  if(!Number.isFinite(span)||span<=0||!(size>0))throw Error('Invalid prop dimensions '+id)
  if(!center)mid.y=bounds.min.y
  obj.position.sub(mid)
  const root=new T.Group()
  root.name=id;root.add(obj);root.scale.setScalar(size/span);root.position.fromArray(at)
  root.rotation.y=yaw;root.userData.source=items[id].source
  parent.add(root);root.updateWorldMatrix(true,false);root.updateMatrixWorld(true);used.add(id)
  return root
 }
 function credits(ids=used){
  return [...ids].filter(id=>items[id].license!=='CC0 1.0').map(id=>{
   const {title,author,source}=items[id]
   return title+' — '+author+' • '+source+' • CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ • Scaled and staged in 3D.'
  }).join('\n')
 }
 return {items,place,credits,used}
}
