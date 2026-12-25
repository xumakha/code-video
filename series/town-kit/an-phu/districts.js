import {tile,dark,gold,milk,teal,glass,pick} from './build.js'
import {places} from './places.js'
import * as T from 'three'
const pi=Math.PI
const palette=[0xfdd786,0xa6d4bd,0xffdea4,0xf8be97,0xf0e8ce,0x96cacf]
export async function districts(g,world,lib,plane,animate){
 const {b,o,cyl,beam,put,tree,roof,building,gate,flag,sign,lantern}=g
 const jobs=[]
 function prop(k,x,z,s=.44,r=0,y=0){
   if(!lib)return
   const m=lib.prop(world,k,s);m.position.set(x,y,z);m.rotation.y=r
 }
 function model(k,x,z,s=.44,r=0){
   if(!lib)return
   jobs.push(lib.model(world,k,s).then(m=>{m.position.set(x,.02,z);m.rotation.y=r}))
 }
 function wall(x,z,w,c=0xe3b379){
  b(c,x,.69,z,w,1.38,.28)
  b(tile,x,1.4,z,w+.04,.14,.44)
  for(const k of [-1,1])b(milk,x+k*w*.48,.82,z,.43,1.66,.48)
 }
 function pot(x,z,s=1){
  put('cap',0xbd5d37,x,.46*s,z,1.14*s,.88*s,1.14*s,pi)
  cyl(0xe3864b,x,.84*s,z,1.23*s,.18*s,1.23*s)
  for(let j=0;j<6;j++)o(j%2?0x43813e:0x87a333,x+.36*Math.sin(j),s*1.43,z+.36*Math.cos(j),.52*s,1.58*s,.57*s,.32,j,.38)
 }
 function stall(x,z,c,label,food=false){
   for(const i of [-1,1]){
    b(dark,x+2.32*i,1.61,z,.16,3.24,.16)
    b(dark,x+2.32*i,1.46,z+1.69,.13,2.92,.13)
   }
   b(0x93512f,x,.62,z+.72,4.85,1.23,1.75)
   b(0xd69851,x,1.24,z+.72,5,.16,1.93)
   for(let i=0;i<10;i++){
    b(i%2?milk:c,x-2.43+i*.54,3.17,z+.46,.55,.17,3.68,.19)
    b(i%2?milk:c,x-2.43+i*.54,2.69,z+2.24,.54,.34,.1)
   }
   sign(label,x,2.89,z+2.31,3.24,.69,c)
   for(let j=-1;j<=1;j++){
    if(food){cyl(0xf7e2c7,x+j*1.54,1.54,z+.96,1.1,.41,1.1);cyl(0xb45127,x+j*1.54,1.76,z+.96,.92,.05,.92)}
    else{
      b(0xf1b355,x+j*1.56,1.4,z+.81,1.5,.23,1.39)
      for(let n=0;n<12;n++){
       const X=x+j*1.56+((n%4)-1.5)*.32,Z=z+.49+.34*Math.floor(n/4)
       o([0xe53b23,0x78aa30,0xffab1f][j+1],X,1.64+pick(n)*.12,Z,.41,.45,.45)
      }
    }
   }
 }
 function shops(x,z,labels){
  labels.forEach((label,j)=>{
   const X=x+(j-1)*9.83
   building(X,z-6,9.43,12,2+(j===1?1:0),palette[(j+Math.abs(z))%6],label,'flat',[0x1c7f79,0xb42725,0x21486b][j])
   pot(X-3.3,z+1.34)
   model('Flower Bed',X+3.48,z+1.84,.16,pi/2)
  })
 }
 function benches(x,z){
  for(const j of [-1,1]){
   b(0xb2713b,x,1.05,z+j*.38,3.23,.19,.66)
   for(const i of [-1,1])b(0x585f61,x+i*1.23,.53,z+j*.38,.18,1.06,.18)
  }
  b(0xad592d,x,1.53,z-.6,3.2,.68,.14)
 }
 function scooter(x,z,c,dir=1){
  for(const i of [-1,1]){
   cyl(0x24252c,x+i*.92,.46,z,.84,.25,.84,pi/2)
   cyl(0xb4afa3,x+i*.92,.46,z,.44,.27,.44,pi/2)
  }
  b(c,x-.45*dir,.91,z,1.58,.61,.65,0,0,-dir*.14)
  b(0x3b3031,x-.46*dir,1.23,z,1.52,.23,.61)
  b(c,x+.78*dir,1.04,z,.39,1.03,.58,0,0,dir*.21)
  b(0x28282c,x+.62*dir,1.63,z,.12,.12,1.02)
  o(milk,x+.88*dir,1.46,z,.35,.34,.53)
  for(let i of [-1,1])beam(dark,x+.62*dir,1.62,z+i*.36,x+.59*dir,1.97,z+i*.51,.043)
 }
 function pagoda(x,z){
  b(0xe5b878,x,2.6,z-4,21,5.2,10)
  for(let i=-3;i<=3;i++){
   const X=x+i*2.94
   for(let j=0;j<5;j++)b(0x773222,X-.94+.47*j,2.18,z+1.1,.42,4.35,.2)
   cyl(0x942e1e,X-1.4,2.7,z+2.1,.48,5.4,.48)
   lantern(X,4.63,z+2.1,.88)
  }
  for(let i=0;i<3;i++)b(0xbfae91,x,.11+i*.19,z+3.4-i*.62,21-i,.21,1.1)
  roof(x,5.42,z-3.33,24,13,tile,3.55)
  roof(x,8.29,z-3.33,17,7.8,tile,2.1)
  for(let k of [-1,1])for(let i=0;i<2;i++){
   const X=x+k*(12-i*3.5),Z=z+3.13-i*2.6,Y=5.5+i*2.84
   beam(dark,X,Y,Z,X+k*1.44,Y+1.54,Z,.23)
   beam(gold,X+k*1.44,Y+1.54,Z,X+k*1.28,Y+2.12,Z,.14)
  }
  sign('ĐÌNH AN PHÚ',x,5.28,z+3.33,6.6,1.19,0x762020,gold)
  for(const k of [-1,1]){pot(x+k*6,z+5,1.4);tree(x+13*k,z+6,1.23,'palm')}
 }
 function field(x,z,corn=false){
  for(let i=-1;i<=1;i++)for(const k of [-1,1]){
   const X=x+i*10.5,Z=z+k*6.36
   b(corn?0x87562f:i===0?0xc0a83c:0x9da936,X,.027,Z,10,.12,11.91)
   for(let n=-5;n<=5;n++){
    b(corn?0x709a34:i===0?0xe0c346:0xb8c642,X+n*.86,.28,Z,.54,.49,11.42)
    for(let j=-5;j<=5;j+=2){
     const Y=pick(X+n+j)
     o(corn?0x69942b:Y<.5?0xe8cb46:0xf7dc59,X+n*.86,.45+Y*.23,Z+j,.68,1.28,1.51,.24,0,Y*.4)
     if(corn)o(0xc13722,X+n*.86+.21,.99,Z+j,.39,.42,.44)
    }
   }
  }
 }
 function turbine(x,z,s){
  put('cap',0xe4eeeb,x,7*s,z,1.11*s,14*s,1.11*s)
  const rot=new T.Group();world.add(rot);rot.position.set(x,14*s,z+.67*s);rot.scale.setScalar(s)
  for(let j=0;j<3;j++){
   const arm=new T.Group();rot.add(arm);arm.rotation.z=j*pi*2/3
   const blade=new T.Mesh(new T.CylinderGeometry(.12,.47,6.4,5),new T.MeshStandardMaterial({color:0xfaf5de}))
   blade.position.y=3.34;blade.scale.z=.4;arm.add(blade)
  }
  o(0xe96039,x,14*s,z+1*s,1.2,1.2,1.2)
  animate.push((t,state)=>rot.rotation.z=state.power?t*.92+x:0)
 }
 for(const {id,x,z} of places.slice(0,24)){
  const plaza=!['forest','paddy','farm','orchard','pond','energy','stadium'].includes(id)
  if(plaza)plane(1,x,z,31,31,-.012)
  if(plaza&&!['gate','square','temple'].includes(id)){
   tree(x-13.3,z+8,.94,id==='school'?'flame':'tree')
   tree(x+13.2,z+8.4,1.14,'palm')
  }
  switch(id){
   case 'forest':
    for(let i=0;i<39;i++){
     const X=x+pick(i+543)*31-15.5
     if(Math.abs(X)>5.8)tree(X,z-14+pick(i+213)*28,1.38+pick(i),i%3?'tree':'bamboo')
    }
    b(0xb29564,x,.02,z,3.76,.1,30)
    sign('LỐI VÀO RỪNG',x-3,2,z+7,4,.77,dark)
    b(dark,x-3,1,z+6.89,.21,2,.19);break
   case 'warehouse':
    building(x,z-5,23,14,2,0x8e887e,'KHO SỐ 36','tile',0x594436)
    b(0x444043,x,1.58,z+2.4,4.3,3.14,.46)
    for(const i of [-1,1])b(0x855130,x,1.55,z+2.7,4.68,.31,.23,0,0,.52*i)
    for(let j=0;j<9;j++)b(j%2?0x9b774e:0xad683e,x+5+(j%3)*2.2,1+Math.floor(j/3)*2,z+4,2.1,2,2.2)
    break
   case 'factory':
    for(let j=-1;j<=1;j++)building(x+j*9.5,z-5,8.94,14,2,0xb6906f,j?'':'XƯỞNG CƠ KHÍ','tile',0x6e3e32)
    for(const j of [-1,1]){
      put('cap',0xaa5d3d,x+j*8,8.5,z-10,3,17,3)
      for(let i=0;i<4;i++)cyl(milk,x+j*8,11+i*1.6,z-10,2.48-i*.1,.64,2.48-i*.1)
    }
    break
   case 'energy':
    turbine(x,z-8,1.29);turbine(x-11,z+1,.79);turbine(x+12,z+.4,.83)
    for(let j=0;j<8;j++)b(0x244169,x-11+j*3,1.32,z+8,2.8,.26,4,.41)
    break
   case 'lab':
    building(x,z-5,19,12,3,0xe1eff1,'VIỆN NGHIÊN CỨU','flat',0x264a6d)
    o(0x96c8cb,x+4,12.77,z-4,8,7,8)
    for(let j of [-1,1])b(0x46adb6,x+6.4*j,6.2,z+1.6,.6,12.44,.5)
    break
   case 'stadium':
    b(0x4b9c54,x,.02,z,29,.11,20)
    for(let i=-4;i<5;i+=2)b(0x53a75e,x+i*3.2,.085,z,3.2,.01,19.8)
    for(let k of [-1,1]){
     b(milk,x,.1,z+k*9.54,28.44,.018,.13)
     b(milk,x+k*14,.1,z,.13,.018,19.1)
     for(let j of [-1,1])b(0xffffff,x+k*14,1.62,z+j*2.44,.19,3.18,.19)
     b(milk,x+k*14,3.17,z,.2,.2,5)
    }
    b(milk,x,.11,z,.14,.02,19)
    for(let j=0;j<40;j++){
     const a=j*pi/20
     b(milk,x+Math.sin(a)*3.3,.11,z+Math.cos(a)*3.3,.56,.02,.12,0,a)
    }
    prop('soccer_ball',x,.3,.58,0,.12);prop('bleachers',x,-56,.61)
    break
   case 'school':
    building(x,z-8,26,10,2,0xffcf64,'TRƯỜNG AN PHÚ','tile',0x942d23)
    for(let j of [-1,1]){
     wall(x+10*j,z+12,10)
     tree(x+9*j,z+3,1.42,'flame')
     benches(x+9*j,z+5.44)
    }
    flag(x-4,z-.55,8.6);prop('bike',x+5.76,z+7,.49,pi/2)
    prop('swing_set',x-9,z+8,.39)
    break
   case 'hall':
    building(x,z-7,23,12,2,0xffd285,'ỦY BAN XÃ AN PHÚ','tile',0x9c201a)
    for(const i of [-2,-1,1,2])cyl(milk,x+i*3.86,3.79,z+.13,.68,7.56,.68)
    flag(x-7,z+4,9);flag(x+6,z+4,9)
    for(let i of [-1,1])pot(x+i*3.3,z+3.24,1.31)
    break
   case 'hospital':
    building(x,z-6,25,13,3,0xe2f2df,'BỆNH VIỆN AN PHÚ','flat',0x087e82)
    b(0xf5fff7,x,12.2,z+1,4,3.75,.35)
    for(let [w,h] of [[.87,2.83],[2.83,.87]])b(0xd42730,x,12.2,z+1.26,w,h,.25)
    for(const i of [-1,1]){benches(x+i*7,z+4);pot(x+i*4.7,z+3)}
    sign('KHOA SẢN',x+7.2,3.25,z+1.1,4.7,.88,teal);break
   case 'police':
    building(x,z-5,19,11,2,0xfde0a0,'CÔNG AN XÃ','tile',0x902321)
    flag(x-6,z+4,8);scooter(x+7,z+5,0x263d35)
    wall(x+10,z+10,9);wall(x-10,z+10,9);break
   case 'alley':
    for(const j of [-1,1]){
     for(let i=-1;i<=1;i++){
      const Z=z+i*9.68
      building(x+j*9.5,Z,10,7.3,i===0?3:2,palette[2+i+j],'','flat')
      pot(x+j*3.67,Z)
     }
    }
    b(0x967d59,x,5,z-2,11,.08,.09)
    for(let i=-2;i<=2;i++)b(palette[i+2],x+i*1.42,4.35,z-2,1.2,1.29,.11,0,0,i*.09)
    break
   case 'home':
    building(x,z-5,16,10,1,0xf8ca77,'','tile',0x14665b)
    for(const j of [-1,1]){
      wall(x+9.5*j,z+10,12);pot(x+j*3.5,z+1.17);tree(x+10*j,z-5,1.57,'palm')
      b(0xf2c685,x+j*3.36,1.47,z+10,.73,2.95,.8)
      b(tile,x+j*3.36,3,z+10,1,.32,1.1)
    }
    sign('36',x-3.36,2.2,z+10.44,.68,.49,0x14509b)
    scooter(x+5.55,z+4,0xbe3926)
    for(let j=0;j<5;j++)b(0xc77b4b,x,.014,z+1.76+j*1.7,5.86,.048,1.57)
    break
   case 'square':
    for(let j of [-1,1]){
     tree(12*j,z-8,1.65,'flame')
     tree(12*j,z+7,1.27)
     benches(9*j,z+6);benches(9*j,z-4)
    }
    cyl(0xcabba5,x,.34,z-4,8.3,.68,8.3)
    cyl(0x68c1c1,x,.73,z-4,7.74,.15,7.74)
    b(0xf0c58c,x,4.31,z-4,3.6,7.61,3.6)
    roof(x,8.13,z-4,5.2,5.2,tile,2.18)
    cyl(milk,x,6.27,z-2.12,2.68,.23,2.68,pi/2)
    beam(dark,x,6.27,z-1.95,x+.72,6.65,z-1.95,.13)
    beam(dark,x,6.27,z-1.95,x-.42,7.14,z-1.95,.11)
    sign('AN PHÚ',x,3.5,z-2.14,3.11,.84,0x902820,gold)
    for(let i=-2;i<=2;i++)for(const k of [-1,1])b(0xb88a69,i*5.9,.008,z+5*k,.21,.034,20)
    break
   case 'market':
    building(x,z-9,24,8,1,0xeeb953,'CHỢ AN PHÚ','tile',0xa12d1d)
    for(let j of [-1,1])for(let k=0;k<3;k++)stall(x+j*(4.96+.8*k),z-2.64+k*5.08,[0xd85224,0x088577,0xab3327][k],(j>0?['CÁ TƯƠI','RAU SẠCH','TRÁI CÂY']:['HÀNG KHÔ','ĐỒ GỐM','HOA QUẢ'])[k])
    break
   case 'shops':
    shops(x,z,['TẠP HÓA','NGÂN HÀNG','BƯU ĐIỆN'])
    scooter(x-4,z+3.5,0x365d90)
    model('SnackVendingMachine',x+6,z+3,.38,pi);break
   case 'pond':
    cyl(0x408c89,x,.018,z,27,.09,23)
    for(let i=0;i<65;i++){
     const a=i*2.4,r=4+8*pick(i)
     const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r*.8
     cyl(0x65a850,X,.09,Z,.91,.04,.85)
     if(i%3===0)put('cap',0xf68fa2,X,.3,Z,.62,.45,.62,pi)
    }
    for(let i of [-1,1])tree(x+11*i,z+9,1.7)
    b(0x936340,x,.24,z+10,3.2,.28,9)
    prop('rocking_chair',x+1.5,z+8,.38,pi,.4)
    break
   case 'temple':pagoda(x,z);break
   case 'gate':
    gate(x,z,'LÀNG AN PHÚ')
    for(const i of [-1,1]){
     wall(10*i,z,11.7);tree(i*10,z-4,1.22,'bamboo')
     tree(i*12,z+7,1.25,'palm');pot(i*5,z+1.21)
    }
    for(let i=-7;i<=7;i++)b(0xce8c64,0,.017,z+i*2,6.8,.06,1.94)
    break
   case 'food':
    shops(x,z,['CÀ PHÊ','PHỞ BÒ','BÁNH MÌ'])
    stall(x-6.3,z+5,0xa12c1c,'BÚN CHẢ',true)
    stall(x+6.3,z+5,0x11655d,'CHÈ ĐẬU',true)
    for(let j of [-1,1]){
      cyl(0xba3537,x+3.4*j,.63,z+4.58,2.03,.17,2.03)
      for(let i of [-1,1]){b(0xb92c21,x+3.4*j,.39,z+4.58+i*1.31,.69,.81,.73);b(0xb92c21,x+3.4*j,.28,z+4.58+i*.54,.16,.6,.16)}
      prop('mug',x+3.4*j,z+4.58,.45,0,.72)
    }
    break
   case 'station':
    building(x,z-8,18,9,1,0xf5e8c4,'BẾN XE AN PHÚ','flat',0x275679)
    model('school bus',x-3,z+1,.39,pi/2);benches(x+6,z+6);scooter(x+7,z+8,0x37404a)
    break
   case 'paddy':field(x,z);break
   case 'farm':
    building(x-6,z-5,13,9,1,0xd8a456,'','tile')
    for(let k=0;k<5;k++)for(let i=0;i<11;i++){
     const X=x+4+k*2.17,Z=z-9+i*1.8
     b(0x674028,X,.15,Z,1.8,.36,1.8);o(0x529940,X,.88,Z,1.48,1.6,1.55);o(0xee3e18,X+.15,1.28,Z+.4,.59,.56,.54)
    }
    tree(x-13,z+3,1.52,'palm');break
   case 'pier':
    for(let i=0;i<14;i++)b(dark,x,.06,85.2-i*.78,4,.19,.73)
    for(let i of [-1,1])for(let j=0;j<4;j++)cyl(dark,x+2*i,-.57,85-j*3,.35,3,.35)
    stall(x+6,z-9,teal,'BẾN ĐÒ')
    tree(x-6,z-12,1.55,'palm');break
   case 'orchard':
    for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
     if(i===0&&j>0)continue
     const X=x+i*6.15,Z=z-10+j*6
     tree(X,Z,.78)
     for(let k=0;k<8;k++)o(0xff9429,X+Math.cos(k)*2.1,2.63+pick(k),Z+Math.sin(k)*2.2,.63,.64,.61)
    }
  }
 }
 for(let z of [-68,-36,-6,31])field(-122,z)
 for(let x of [-80,0,40,80]){
  if(x!==0&&x!==40)tree(x-7,95,1.4,'palm')
 }
 await Promise.all(jobs)
}
