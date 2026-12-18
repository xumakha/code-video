const lab=group(),section=group(lab),intake=group(section),outlet=group(section),plant=group(lab,1.84,1.21,.57),shaft=group(plant),rotor=group(plant),gen=group(plant),magnet=group(gen),gates=group(plant),field=group(gen)
const grid=group(lab)
for(let j=-19;j<=19;j++){b(grid,0x213d58,j*.64,2.21,-3.7,.013,23,.023);b(grid,0x213d58,0,j*.64,-3.7,24,.013,.023)}
batch(grid)
wedge(section,[[-1.8,-.51],[-1.8,5.48],[-.89,5.48],[1.06,-.51]],-1,1,0x92a7b9)
b(section,0x1578b9,-4.85,2.15,-.48,6.1,5.26,.94)
b(section,cyan,-4.84,4.78,-.45,6.08,.05,.96)
b(section,0x2388bb,4.88,-.22,-.43,6.41,.65,.93)
b(section,0x48627a,0,-1.19,-.62,18,1.33,1.05)
b(section,steel,-1.37,5.54,-.48,1.18,.13,1.12)
const points=[[-3.12,3.73,.57],[-1.64,3.73,.57],[-1.05,3.46,.57],[.41,1.63,.57],[.96,1.21,.57],[1.83,1.21,.57]]
const route=pipe(intake,navy,points,.323)
pipe(intake,blue,points.map(([x,y,z])=>[x,y,z+.14]),.236)
for(let j=0;j<5;j++)b(intake,white,-3.1+j*.11,3.74,.88,.044,.76,.06)
const gate=b(intake,yellow,-2.42,3.77,.94,.089,.72,.103)
const tailPoints=[[1.84,1.18,.56],[1.84,.65,.56],[2.11,.256,.56],[3.28,.164,.56],[4.66,.145,.56]]
const tail=pipe(outlet,navy,tailPoints,.304)
pipe(outlet,cyan,tailPoints.map(([x,y,z])=>[x,y,z+.124]),.222)
const trace=list(18,j=>mesh(intake,rock,foam,0,0,0,.101,.093,.061)),backflow=list(10,j=>mesh(outlet,rock,foam,0,0,0,.092,.078,.059))
const jet=list(35,j=>mesh(intake,rock,j%2?cyan:foam,0,0,0,.13,.066,.067))
const ring=(p,r,y,c,w=.04)=>{let a=mesh(p,new T.TorusGeometry(r,w,10,64),c,0,y,0);a.rotation.x=pi/2;return a}
const slats=[],flow=[]
drum(rotor,0xff981e,0,0,0,.162,.53)
ring(rotor,.563,-.207,white,.035);ring(rotor,.563,.207,yellow,.035)
for(let j=0;j<10;j++){
 let a=j*pi/5,r=group(rotor);r.rotation.y=a
 b(r,j===0?brick:yellow,.34,0,0,.442,.379,.066,.027).rotation.set(.21,.38,0)
 let p=group(gates);p.rotation.y=a
 let o=b(p,0x65d8dd,.754,0,0,.074,.388,.409,.027);slats.push(o)
 drum(p,white,.754,.222,0,.039,.067)
}
ring(gates,.754,-.22,steel,.043)
for(let j=0;j<46;j++)flow.push(mesh(gates,rock,j%3?mint:foam,0,0,0,.034,.033,.068))
drum(shaft,steel,0,1.13,0,.104,2.076)
for(let h of [.43,1.56,2])drum(shaft,yellow,0,h,0,.17,.088)
b(shaft,white,0,1.03,.102,.037,1,.032)
gen.position.y=2.05
drum(magnet,steel,0,.04,0,.205,.59)
for(let s of sides){b(magnet,s===1?brick:0x2089ff,s*.334,0,0,.56,.424,.302,.055);b(magnet,white,s*.487,.213,0,.126,.016,.193)}
ring(gen,1.037,-.234,steel,.072)
for(let j=0;j<8;j++){
 let a=group(gen);a.rotation.y=j*pi/4
 b(a,navy,.865,.006,0,.276,.493,.267,.036)
 for(let k=0;k<7;k++)mesh(a,new T.TorusGeometry(.193,.026,6,16),k%2?0xf57a32:0xffb057,.741+.042*k,0,0).rotation.y=pi/2
 batch(a)
}
for(let j=0;j<3;j++)for(let s of sides)pipe(field,glow(0xffe175),[[.53,.2,0],[.78,.427,.18*s],[.32,.394,s*(.53+.12*j)],[-.32,.394,s*(.53+.12*j)],[-.78,.427,.18*s],[-.53,.2,0]],.009)
const wires=group(gen)
for(let s of sides)pipe(wires,s===1?yellow:cyan,[[s*.91,0,0],[s*1.21,.19,-.06],[s*1.44,.64,-.09],[s*2.89,.7,-.09]],.025)
const graph=group(lab),floor=group(graph)
b(graph,slateColor(),0,-.28,0,6,.31,2.12,.06)
function slateColor(){return 0x325779}
const examples=sides.map((s,j)=>{
 let o=group(graph,s*1.31,0,0),h=j?3.84:1.89
 b(o,stone,0,h*.5,-.44,.184,h,.18)
 b(o,steel,0,h,-.19,1.02,.24,.65)
 b(o,cyan,0,h+.138,-.19,.95,.068,.59)
 b(o,blue,0,.017,.15,1.6,.154,1.47)
 return {o,h,bits:list(16,k=>mesh(o,rock,k%3?cyan:foam,0,0,0,.082,.122,.099))}
})

