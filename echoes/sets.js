const glow=c=>new T.MeshBasicMaterial({color:c}),honey=glow(0xffda79),ice=glow(0x9affff),black=0x0e1520,wall=0x445569,bean=0x703f31,coral=0xe93842,teal=0x13998e
const street=group(),mine=group(),tunnel=group(),fork=group(),home=group(),clinic=group(),maze=group(),sand=group(),dam=group(),pool=group(),stageList=[street,mine,tunnel,fork,home,clinic,maze,sand,dam,pool]
function stone(p,x,y,z,r,c=wall,h=.84,d=1){let a=mesh(p,rock,c,x,y,z,r,r*h,r*d);a.rotation.set(rand(-.28,.28),rand(-1,1),rand(-.41,.41));return a}
function pine(p,x,z,r){let o=group(p,x,0,z);o.scale.setScalar(r);b(o,bean,0,.7,0,.24,1.4,.24);for(let k=0;k<3;k++)mesh(o,cone,[0x175750,0x24816a,0x4da15e][k],0,1.13+.57*k,0,.92-.16*k,1.36,.92-.16*k)}
b(street,asphalt,0,-.105,0,30,.2,13)
for(let j=-8;j<=8;j++){b(street,ivory,j*1.9,.006,1.5,1.14,.018,.066);b(street,lite,j*1.4,.065,-2.9,1.39,.14,2)}
for(let j=-2;j<=2;j++){
 let o=group(street,j*4.8,0,-5.42)
 b(o,[0xf49068,0xf9c460,0xfbe3b0,0x60b4b2,0xe38a6d][j+2],0,2.09,0,4.44,4.2,3.26)
 for(let s of duo){
 b(o,j==0?0xb94238:0x365470,s*1.2,4.57,0,2.71,.23,3.87).rotation.z=-s*.4
 for(let y of [1.31,3.09]){b(o,ivory,s*1.41,y,1.65,1.09,1.28,.14);b(o,0x467197,s*1.41,y,1.75,.9,1.13,.06);b(o,edge,s*1.41,y,1.8,.05,1.18,.08);b(o,wood,s*1.41,y-.61,1.8,1.24,.1,.27)}
 }
 b(o,bean,0,1.14,1.68,1.17,2.28,.21);b(o,amber,.35,1.1,1.83,.094,.11,.13)
 for(let k=-3;k<=3;k++)b(o,k%2?coral:ivory,k*.26,2.38,1.99,.261,.13,.96).rotation.x=.26
 pine(street,j*4.8-2.08,-2.69,1.23);batch(o)
}
function arch(p,x,z,r=1){
 let a=group(p,x,0,z);a.scale.setScalar(r)
 for(let s of duo){b(a,bean,s*1.69,1.48,0,.29,2.96,.34,.03);b(a,wood,s*1.69,1.48,.17,.165,2.86,.02)
 b(a,wood,s*1.38,2.56,.17,.19,1.05,.21).rotation.z=s*-.8
 for(let y of [.31,2.21,2.85])b(a,steel,s*1.69,y,.01,.33,.13,.41)}
 b(a,wood,0,2.97,0,4,.32,.43,.027);b(a,black,0,2.73,.16,.46,.19,.24);b(a,honey,0,2.61,.16,.322,.087,.19);batch(a);return a
}
const rocks=[0x344456,0x4f5a67,0x64707c,0x3d515a,0x646269]
b(mine,0x8aa05a,0,-.13,0,46,.22,40);b(mine,0xb89970,0,-.059,0,4,.12,22)
for(let j=0;j<62;j++){
 const x=rand(2.71,11)*(j%2?1:-1),z=rand(-7,-2)
 stone(mine,x,rand(.1,3.68),z,rand(1.11,1.83),rocks[j%5],1.56)
 if(j<17)pine(mine,x*1.22,z+rand(1,6),rand(1.13,2.61))
}
for(let j=0;j<12;j++)stone(mine,rand(-1.94,1.94),4.4+rand(.18,1.5),-2.15,1.67,rocks[j%5])
for(let s of duo){for(let j=0;j<5;j++)stone(mine,s*2.69,.33+j*.77,-1.21,1.09,rocks[j]);b(mine,wall,s*1.72,1.5,-4,.27,3,6)}
b(mine,black,0,1.62,-6.22,4.1,3.4,.4)
for(let z of [-.64,-2.36,-4.21])arch(mine,0,z)
for(let s of duo)b(mine,steel,s*.57,.057,-1.88,.071,.076,8.42)
for(let z=-6;z<2.41;z+=.54)b(mine,bean,0,.02,z,1.79,.058,.187)
for(let j=0;j<32;j++)stone(mine,(j%2?1:-1)*rand(1.92,2.96),.1,rand(.2,6.8),rand(.08,.37),rocks[j%5])
const seal=group(mine,0,0,.11)
for(let s of duo)b(seal,bean,s*1.55,.64,0,.13,1.28,.13)
for(let j=-7;j<=7;j++)b(seal,j%2?black:amber,j*.22,.94,0,.22,.16,.06)
const clouds=[]
for(let j=0;j<15;j++)clouds.push(stone(mine,rand(-7,7),rand(7,10),rand(-8,-4),rand(1.2,3.3),0x687e95,.52))
b(tunnel,0x50525a,0,-.13,0,18,.25,30);b(tunnel,black,0,2,-12,10,5,.1)
for(let z=2;z>-12;z-=2.52){
 arch(tunnel,0,z)
 for(let s of duo)for(let h=0;h<3;h++)stone(tunnel,2.91*s,h*1.22,z,1.3,rocks[floorRand()],.98,1.47)
 stone(tunnel,0,4.05,z,2.45,0x293a4e,.46,.9)
}
function floorRand(){return Math.floor(rand(0,5))}
for(let j=0;j<62;j++)stone(tunnel,(j%2?1:-1)*rand(1.42,1.85),.02,rand(-11,2.1),rand(.08,.29),rocks[j%5])
b(fork,0x997b58,0,-.14,0,26,.25,28)
for(let j=-1;j<=1;j++){
 const a=group(fork,2.95*j,0,-2.6+abs(j)*.34)
 a.rotation.y=-j*.22
 b(a,black,0,1.47,-.64,3.23,3.02,1.03)
 arch(a,0,0,.79)
 for(let k=0;k<7;k++)stone(a,rand(-1.42,1.42),3.3+rand(0,1.26),-.27,1.12,rocks[k%5])
 for(let s of duo)for(let h=0;h<3;h++)stone(a,s*1.67,h*1.05,-.27,.71,rocks[h],1.23)
 batch(a)
}
for(let j=0;j<58;j++)stone(sand,rand(-1.85,1.85),-.04,rand(-3,2),rand(.14,.65),j%2?0xcfa671:0xc29562,.18)
const chunks=[]
for(let h=0;h<6;h++)for(let j=-2;j<=2;j++){
 let a=stone(dam,j*.69+rand(-.12,.12),.22+h*.51,-1.01-h*.16+rand(-.13,.13),rand(.54,.73),rocks[(h*3+j+2)%5],.84,1.1)
 chunks.push([a,a.position.clone(),j,h])
}
const wet=glow(0x3b96b3)
b(pool,0x26698c,0,-.46,0,6,.92,17)
for(let j=0;j<47;j++)b(pool,j%3?wet:ice,rand(-1.99,1.99),.012,rand(-6,4),rand(.09,.61),.02,.038)
const ledge=group();stone(ledge,0,.28,-1.77,1.02,0x59616a,.51)
for(let p of [clinic,home]){
 b(p,0xa96c4a,0,-.11,0,13,.22,10);b(p,p===home?0xffd68a:0xa6e5de,0,1.9,-2.14,12,4,.16)
 for(let s of duo){b(p,ivory,s*1.36,1.87,-2,1.51,1.47,.13);b(p,0x7ac7ea,s*1.36,1.87,-1.9,1.36,1.32,.062);b(p,ivory,s*1.36,1.87,-1.82,.08,1.39,.09)}
}
b(home,0x914b36,0,1.56,-.41,.16,3.15,3.34)
for(let s of duo){b(home,wood,1.69*s,.26,-.36,1.24,.53,2.32);b(home,s===1?cyan:coral,1.69*s,.56,-.36,1.27,.17,2.32,.07)}
b(clinic,metal,0,.35,-.3,1.34,.7,2.7);b(clinic,edge,0,.74,-.3,1.39,.28,2.8,.07)
b(clinic,cyan,0,1.03,.26,1.43,.42,1.55,.12);b(clinic,edge,0,1,-1.24,1.16,.39,.54,.11)
for(let a of [0,pi/2])b(clinic,coral,0,2.23,-1.92,.68,.191,.17).rotation.z=a
b(maze,0x263447,0,-.36,0,18,.67,22)
for(let j=-4;j<5;j++)for(let k=-4;k<5;k++){
 b(maze,rocks[(j+k+12)%5],j*1.6,.22,k*1.67,1.18,.46,1.25,.08)
 if(rng()<.53&&abs(j)>0)b(maze,wall,j*1.6+.79,.22,k*1.67,.59,.45,1.24)
 if(rng()<.41&&k!=-1)b(maze,wall,j*1.6,.22,k*1.67+.82,1.16,.45,.59)
}
for(let o of [street,mine,tunnel,home,fork,clinic,maze,sand,pool,seal])batch(o)

