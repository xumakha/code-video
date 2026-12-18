const room=group(),pastry=group(room),shop=group(room),floors=group(room),deco=group(room)
const blush=0xf0876f,brown=0x78422f
function cake(p,x,y,z,r=.2){
 let a=group(p,x,y,z);a.scale.setScalar(r)
 for(let j=0;j<5;j++)pin(a,[0xd88845,white,0xe95a57,0xf8bf78,white][j],0,0,.107+j*.195,1,.205)
 for(let j=0;j<6;j++){let q=j*pi/3;mesh(a,rock,red,cos(q)*.68,1.134,sin(q)*.68,.18,.236,.18)}
 batch(a);return a
}
for(let j=-5;j<=5;j++)for(let k=-6;k<7;k++)b(room,(j+k)%2?0xffecd0:0xefd9b6,1.4*j,-.091,1.4*k,1.393,.178,1.393)
b(room,0xf3c896,0,2.84,-4.32,28,8,.29)
for(let j=-3;j<=3;j++){
 let x=j*3.34
 b(room,ivory,x,3.37,-4.08,2.97,5.43,.23);b(room,sky,x,3.37,-3.91,2.61,5.11,.13)
 for(let y of [2.33,4.47])b(room,ivory,x,y,-3.75,2.92,.097,.148)
 b(room,ivory,x,3.37,-3.73,.102,5.18,.13)
 b(room,brown,x,.64,-3.71,3.1,.15,.44)
}
for(let k=0;k<2;k++){
 let x=k?X:-X,y=k?rise:0,s=k?1:-1
 b(floors,tan,x+s*3.97,y-.19,0,8.68,.385,8.24)
 b(floors,aqua,x+s*3.97,y-.29,4.15,8.69,.18,.09)
 if(k)for(let z of [-2.8,2.8])b(floors,0xc58f60,x+.24,1.36,z,.52,2.69,.52)
}
b(shop,aqua,6.65,3.43,-1.25,3.57,.86,1.11,.041);b(shop,brown,6.65,3.92,-1.25,3.73,.133,1.26,.04)
for(let j=0;j<5;j++)cake(shop,5.26+.68*j,4,-1.14,.251)
for(let j=0;j<13;j++)b(shop,j%2?ivory:red,4.81+j*.314,5.42,-1.38,.316,.137,1.79,.027).rotation.x=.15
for(let x of [4.74,8.61])b(shop,brown,x,4.19,-2.1,.11,2.36,.14)
for(let x of [-6.6,-5.15,6.2,7.83]){
 let p=group(deco,x,x<0?0:3,-2.57)
 pin(p,blush,0,0,.33,.32,.66);pin(p,white,0,0,.59,.344,.084)
 for(let j=-2;j<=2;j++)mesh(p,rock,0x409967,j*.102,.94,0,.16,.39,.2).rotation.z=-j*.4
}
const bakery=group()
b(bakery,tan,0,.41,0,6,.82,1.07);b(bakery,white,0,.865,0,6,.103,1.16)
for(let j=-3;j<=3;j++)cake(bakery,j*.731,.92,0,.27)
for(let j=-8;j<=8;j++)b(bakery,j%2?ivory:blush,j*.352,2.635,-.53,.354,.2,2,.024).rotation.x=.146
for(let o of [room,shop,bakery,deco,floors])batch(o)
const chef=character('Baker',white,0x294459,0x452839,0xfaba83,1.57)
const guest=[character('Linh',0xf05859,0x3e3355,0x3b2530,0xffc18f,1.56),character('Minh',0x3283cc,navy,brown,0xffbd84,1.41),character('guest',0x008c84,ink,0x2e2630,0xd18c63,1.72)]
for(let a of people)a.apron.visible=a===chef
b(chef.head,white,0,.334,.03,.71,.19,.612,.04)
for(let j=-1;j<=1;j++)b(chef.head,white,j*.258,.507,.035,.354,.33-.064*abs(j),.714,.106)
b(chef.trunk,red,0,.493,0,.53,.074,.39,.033)
const tray=group(chef.trunk,0,.229,.417)
b(tray,brown,0,0,0,.612,.049,.456,.015);cake(tray,0,.028,0,.183)
const cart=group(),tires=[]
b(cart,fire,0,.121,0,.415,.088,.292,.021);b(cart,cream,0,.181,0,.436,.043,.311,.017)
for(let s of duo)for(let d of duo){let a=group(cart,.132*s,.076,.159*d);disc(a,navy,0,0,0,.076,.046);disc(a,lemonY,0,-d*.029,0,.044,.029);b(a,ivory,0,0,.051*d,.064,.009,.006);tires.push(a)}
cake(cart,0,.205,0,.145)
const grid=group()
for(let j=-19;j<=19;j++){b(grid,0x25415b,j*.72,1.5,-2.9,.01,22,.01);b(grid,0x25415b,0,j*.72+.06,-2.9,32,.011,.011)}
batch(grid)
function person(a,x,y,z,dir,w=0,m=2,look=0){
 a.root.visible=true;a.root.position.set(x,y,z);a.root.rotation.y=dir
 a.smiles.forEach((p,k)=>p.visible=k===m);a.lipsOpen.visible=m===3
 a.trunk.position.y=.545+.023*abs(w);a.trunk.rotation.x=.027*sin(3*t)+.053*abs(w)
 a.head.rotation.set(.043*sin(3.8*t),look,.023*cos(4*t))
 a.brows.forEach((o,k)=>{o.rotation.z=(k?1:-1)*(m===3?-.28:m===0?-.18:.039);a.eyes[k].scale.y=sin(t*4+x)>.994?.16:1})
 a.arms.forEach(({upper,lower,s},k)=>{
 upper.rotation.set(.57*w*s,0,.082*s);lower.rotation.set(-.14,0,0)
 a.legs[k].thigh.rotation.x=-s*w*.64;a.legs[k].shin.rotation.x=.71*max(0,w*s)
 if(a===chef&&tray.visible)reach(a,k,tray.localToWorld(new V(.277*s,0,-.048)))
 })
}

