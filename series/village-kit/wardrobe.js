import * as T from 'three'
export const outfits={
 student:'Học sinh',teacher:'Giáo viên',office:'Văn phòng',director:'Giám đốc',doctor:'Bác sĩ',nurse:'Điều dưỡng',
 builder:'Thợ xây',mechanic:'Thợ máy',farmer:'Nông dân',delivery:'Giao hàng',policeNPC:'Công an',security:'Bảo vệ',
 cook:'Đầu bếp',barista:'Pha chế',vendor:'Bán hàng',grandpa:'Ông',grandma:'Bà',sailor:'Thủy thủ',
 hoodie:'Áo hoodie',casual:'Dạo phố',sport:'Thể thao',football:'Bóng đá',raincoat:'Áo mưa',pajamas:'Đồ ngủ'
}
const dressed=new WeakMap()
export async function loadWardrobe(){
 const db=await (await fetch(new URL('./parts.json',import.meta.url))).json()
 const cube=new T.BoxGeometry(),materials=new Map()
 function undress(a){
  const entry=dressed.get(a)
  if(!entry)return
  for(const [mesh,visible] of entry.old)mesh.visible=visible
  for(const group of entry.groups)group.removeFromParent()
  dressed.delete(a)
 }
 function wear(a,id,options={}){
  const rows=db['wear/'+id]
  if(!rows)throw Error('Unknown village outfit '+id)
  undress(a)
  const old=[],groups=[]
  const mount=(parent,hide)=>{
   for(const child of parent.children)if(child.isMesh&&hide(child)){
    old.push([child,child.visible]);child.visible=false
   }
   const g=new T.Group();g.name='wear/'+id;groups.push(g);parent.add(g);return g
  }
  const body=mount(a.body,o=>o.position.y<.751)
  const slots={body:[body],arm:[],leg:[],knee:[],elbow:[]}
  for(const l of a.lim){
   slots.arm.push(mount(l.arm,o=>o.position.y>-.17))
   slots.elbow.push(mount(l.elbow,o=>o.position.y>-.1))
   for(const s of ['leg','knee'])slots[s].push(mount(l[s],()=>true))
  }
  dressed.set(a,{old,groups})
  const box=(parent,c,x,y,z,w,h,d,angle=0)=>{
   if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:'#'+c,roughness:.86}))
   const o=new T.Mesh(cube,materials.get(c))
   o.position.set(x,y,z);o.rotation.z=angle;o.scale.set(w,h,d)
   o.castShadow=o.receiveShadow=true;parent.add(o)
  }
  const base=rows[0][0],trim=rows[2][0],pants=rows[3][0]
  for(const [c,x,y,z,w,h,d,r,,,slot] of rows){
   const col=c===base?options.shirt:c===trim?options.trim:c===pants?options.pants:null
   for(const g of slots[slot])box(g,col||c,x,y,z,w,h,d,r)
  }
  const top=options.shirt||base, edge=options.trim||trim, dark=options.pants||pants
  const long=['doctor','teacher','director','office','grandma','grandpa','hoodie','raincoat','pajamas','mechanic','cook'].includes(id)
  const front=(c,x,y,w,h,r=0,z=.26)=>box(body,c,x,y,z,w,h,.018,r)
  if(long)for(const g of slots.elbow){
   box(g,top,0,-.062,0,.379,.26,.381)
   box(g,edge,0,-.176,0,.385,.042,.386)
  }
  if(['student','farmer','delivery'].includes(id)){
   const bag=id==='delivery'?'db3125':id==='farmer'?'8e593c':'274778'
   if(id!=='farmer'){
    box(body,bag,0,.395,-.35,.685,.684,.3)
    box(body,edge,0,.33,-.512,.55,.043,.025)
    for(const k of [-1,1])front(bag,k*.307,.51,.061,.484,k*.065)
   }else{
    front('bf7743',0,.107,.77,.115)
    front('efd182',0,.107,.145,.089,0,.277)
    for(const g of slots.knee)box(g,'422d29',0,-.21,.01,.388,.275,.398)
   }
  }
  if(id==='mechanic'||id==='builder'){
   front('50342c',0,.101,.79,.115)
   for(const k of [-1,1])front('91572d',.255*k,.104,.156,.161,0,.28)
   front('fbbf33',0,.1,.132,.074,0,.28)
  }
  if(id==='raincoat'||id==='hoodie'){
   front(edge,0,.346,.023,.675,0,.254)
   if(id==='raincoat')front('eeffbe',0,.27,.78,.054)
  }
  if(id==='nurse'||id==='doctor'){
   front('203653',-.194,.424,.193,.164)
   front('e9ffff',-.194,.408,.158,.098,0,.275)
   if(id==='doctor')for(const k of [-1,1])front('92b7cd',k*.085,.608,.056,.328,-k*.35)
  }
  if(id==='cook')for(let j=0;j<3;j++)front('fff3cc',.156,.185+j*.12,.036,.036)
  if(id==='pajamas')for(let j=0;j<4;j++)for(let k=0;k<2;k++)front(edge,.116+k*.16,.16+.155*j,.051,.051,.785)
  if(id==='sailor')for(const k of [-1,1])front(dark,.109*k,.638,.051,.348,-k*.69)
  if(id==='football'){
   front(top,0,.361,.39,.5)
   front('ffffff',0,.55,.236,.052,0,.281)
   front('ffffff',.033,.354,.058,.414,-.34,.282)
  }
  return a
 }
 return {wear,undress,outfits}
}
