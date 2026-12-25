import {gold,milk,teal,dark,tile,builder,pick} from './build.js'
import * as T from 'three'
export function details(g,exterior,animate,lib){
 const {b,beam,put,cyl,sign,tree,o,flag}=g
 // The long elevation behind the market is lined with narrow village shop houses.
 const pi=Math.PI
 for(let i=-4;i<=4;i++){
  const x=i*9
  g.building(x,-100,8.4,5.5,1+(i+6)%3,[0xf9dd97,0xf5b38c,0x85c8ba][(i+6)%3],'','flat')
 }
 // Narrative props sit at the margin of the acting area.
 function kiosk(x,z,label,c,small){
  b(c,x,1.69,z,2.3,3.38,1.42)
  b(0xf9e7a3,x,2.67,z+.72,2.16,1.33,.12)
  b(0x173840,x,2.31,z+.8,1.68,.71,.12)
  b(0x30313c,x,1.08,z+.75,1.36,.55,.14)
  b(milk,x,1.63,z+.96,1.76,.17,.67)
  sign(label,x,3.06,z+.81,2.17,.64,c)
  sign(small,x,2.34,z+.89,1.46,.51,0x16333b,0x9efad9)
 }
 kiosk(76,1,'ATM • AURA',teal,'+ 1.000')
 kiosk(47,-39,'TUỔI THỌ',0xa52e2b,'− 1 NĂM')
 kiosk(35,-83,'MÁY NGỦ',0x354976,'36:00')
 for(let i=0;i<5;i++){
  const x=-48+i*1.46
  b(0xb65738,x,.47,-41,1.46,.89,1.35)
  for(let j=0;j<4;j++)o(j%2?0xf57025:gold,x+pick(j+i)*1.35-.65,1.33+pick(j*5+i)*.44,-41+pick(i*3+j)*.7,.5,.59,.5)
 }
 const board=(x,z,text,color)=>{
  b(dark,x-2.3,1.46,z,.15,2.98,.14)
  b(dark,x+2.3,1.46,z,.15,2.98,.14)
  b(color,x,2.23,z,5.44,1.54,.19)
  sign(text,x,2.23,z+.12,5.37,1.47,color)
 }
 board(-7,-36,'THÔNG BÁO',0x11635b)
 board(8,42,'← CHỢ • TRƯỜNG →',0x265d8a)
 board(-87,-36,'FC AN PHÚ',teal)
 board(86,44,'HÀ NỘI • 06:30',teal)
 // Loudspeakers and ceramic planters on the main square.
 for(const j of [-1,1]){
  cyl(0x767471,j*6.8,3.72,-5,.23,7.6,.23)
  for(let k of [-1,1])put('cap',0x688281,j*6.8+k*.57,7.16,-5,1.15,1.22,1.15,0,0,k*1.53)
  for(const z of [2,-8]){
   b(0xb9744e,6.7*j,.4,z,3.5,.8,1.47)
   for(let n=-3;n<=3;n++){
    const x=6.7*j+n*.46
    o(0x438048,x,.98,z,.91,1.08,.89)
    o(n%2?0xe3431c:0xfbc939,x,1.39,z,.5,.55,.47)
   }
  }
 }
 for(const z of [-68,-28,12,52]){
  for(let i=-4;i<=4;i++){
   const x=i*22+3
   if(Math.abs(x-20)<6||Math.abs(x+20)<6||Math.abs(x-60)<6||Math.abs(x+60)<6)continue
   if(Math.abs(x)>9)tree(x,z+5.45,.81+pick(x+z)*.47,i%2?'palm':'tree')
  }
 }
 for(let i=0;i<4;i++){
  const xx=-41+i*1.4
  b(0x996547,xx,.04,107,1.33,.08,8)
 }
 // Wooden footpath and watch hut on the far side of the lotus pond.
 for(let n=0;n<14;n++)b(0xa86b3b,-80,.36,26-n*.44,2.48,.17,.41)
 for(const i of [-1,1])for(const j of [-1,1])cyl(dark,-80+i*1.58,1.7,24+j*1.52,.17,3.78,.17)
 g.roof(-80,3.55,24,5.1,5,tile,1.7)
 for(let j=-1;j<=1;j++)tree(-89+9*j,15,.71,'bamboo')
 // Orchard banks, kitchen gardens, fishing nets and straw stacks.
 for(const x of [-95,-65,-54,-25])for(let j=0;j<3;j++){
  cyl(0xbc8730,x,.84,99+4*j,3.2,1.81,3.2)
  put('cone',0xffcf52,x,2.46,99+4*j,3.5,1.66,3.5)
 }
 for(let j of [-1,1]){
  const x=40+j*10
  beam(dark,x,0,87,x+2*j,6,77,.17)
  beam(dark,x+2*j,6,77,x+6*j,2,74,.09)
  beam(dark,x+2*j,6,77,x-2*j,2,80,.09)
 }
 for(let i=0;i<14;i++){
  const x=76+pick(i*14)*16
  tree(x,93+pick(i)*16,.54)
 }
 for(const i of [-1,1]){
  const x=i*10.9
  for(let j=0;j<4;j++)tree(x,88+j*7,.93,'palm')
 }
 // Use locally converted objects for the school yard and hospital waiting area.
 for(const [key,x,z,s] of [
  ['slide',-31,-36,.37],['bike',-45,-37,.47],['skateboard',-45,-35,.46],
  ['sandbox',-51,-38,.33],['soccer_ball',-33,-39,.47],['lamp_broken',-44,-79,.51],
  ['plate_stack',47,39,.36],['pizza_box',48,38,.45]
 ]){

  lib.prop(exterior,key,s).position.set(x,.023,z)
 }
 // Cargo traffic uses the two east-west roads, leaving the central stage clear.
 const colors=[0x00948a,0xc65734,0x356388]
 for(let i=0;i<3;i++){
  const m=new T.Group();exterior.add(m)
  const f=builder(m),color=colors[i]
  f.b(0x383e40,0,.92,0,5.26,.33,2.2)
  f.b(color,1.63,1.69,0,2,1.49,2.27)
  f.b(0x324f60,1.67,2.17,0,1.61,.81,2.32)
  f.b(0x3a656b,2.64,2.17,0,.07,.81,2.11)
  f.b(color,1.67,2.69,0,2.13,.17,2.39)
  f.b(0xede7d0,-1.11,2.08,0,3.2,2.05,2.26)
  for(const k of [-1,1]){
   f.b(color,-1.11,1.64,k*1.15,3.18,.35,.09)
   f.b(milk,2.69,1.46,k*.74,.08,.3,.43)
   for(let j of [-1,1]){
    f.cyl(0x2f3131,1.74*j,.6,k*1.1,1.24,.33,1.24,pi*.5)
    f.cyl(0xceccc4,1.74*j,.6,k*1.28,.71,.06,.71,pi*.5)
   }
  }
  f.flush()
  m.rotation.y=i===1?pi:0
  animate.push((t,state)=>{
   m.visible=state.traffic
   m.position.set(((t*5.9+75*i+20)%206-103)*(i===1?-1:1),0,[-66,-30,14][i])
  })
 }
}
