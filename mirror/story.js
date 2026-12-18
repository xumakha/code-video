const glow=c=>new T.MeshBasicMaterial({color:c}), ice=glow(0xa9f8ff),hot=glow(0xffc578),scarlet=glow(0xff4138)
const boy=()=>character('Minh',0xf79626,0x274667,0x382533,0xffb67d,1.58),K=boy(),A=boy(),M=character('Linh',0xda4864,0x31244a,0x372030,0xffbd9a,1.78),B=character('Linh',0xda4864,0x31244a,0x372030,0xffbd9a,1.78),cop=character('cop',0x25519c,0x192848,ink,0xf4ac72,1.8),D=character('evil',0x10111e,0x090a15,0x060511,0x050511,2.16)
b(cop.head,0x172e66,0,.31,0,.74,.2,.7,.04);b(cop.head,amber,0,.31,.36,.12,.12,.03)
D.head.clear();b(D.head,0x10111b,0,0,0,.59,.66,.57,.15);b(D.head,0x020209,0,-.024,.24,.475,.5,.15,.07)
for(let s of duo)b(D.head,scarlet,s*.103,.009,.32,.071,.018,.018).rotation.z=s*.19
b(D.trunk,0x090913,0,.07,0,.57,.79,.39,.045)
for(let a of [K,A]){b(a.trunk,0xf59120,0,.46,-.15,.54,.19,.26,.05);b(a.trunk,amber,0,.21,.19,.37,.15,.03,.01)}
const phone=group(K.arms[1].lower,0,-.22,.092);b(phone,ink,0,0,0,.17,.32,.03,.014);b(phone,ice,0,0,.02,.15,.28,.01)
const brushes=[K,A].map(a=>{let p=group(a.arms[0].lower);b(p,0x39eacb,.11,-.22,0,.42,.032,.035);b(p,edge,.29,-.2,0,.1,.048,.036);return p})
const room=group(),frame=group(),bath=group(),bed=group(),foyer=group(),exit=group(),street=group()
const teak=0x813f31,trim=0xe8b886,blue=0x315571
for(let i=0;i<32;i++)b(room,[0x85513c,0x915c48,0x724439][i%3],0,-.06,6-i*.42,15,.12,.415)
b(room,blue,0,2.1,-5.5,16,5,.15)
for(let s of duo){
 b(room,0x345977,s*4,2,0,.16,5,12)
 b(room,trim,s*3.9,.12,0,.09,.23,12)
 b(frame,0x265367,s*3,1.6,0,3.6,4.6,.11)
 b(frame,teak,s*1.24,1.38,0,.135,2.88,.2,.024)
 b(frame,amber,s*1.175,1.38,.1,.026,2.7,.032)
 b(frame,ice,s*1.15,1.38,.08,.014,2.66,.018)
 for(let j=0;j<4;j++)b(frame,trim,s*1.24,.18+j*.8,.111,.085,.085,.02).rotation.z=.785
 b(frame,hot,s*1.6,1.76,.12,.13,.46,.14,.04)
 b(frame,teak,s*1.6,1.51,.12,.19,.08,.17)
}
for(let y of [.048,2.73]){b(frame,teak,0,y,0,2.61,.12,.21,.02);b(frame,amber,0,y,.11,2.38,.021,.024)}
b(frame,blue,0,3.8,0,3,2,.1)
const glass=b(frame,new T.MeshBasicMaterial({color:0x69dbff,transparent:true,opacity:.105,depthWrite:false}),0,1.38,0,2.34,2.65,.025);glass.castShadow=false
for(let x of [-1.03,.89,.99]){let a=b(frame,new T.MeshBasicMaterial({color:0xb6edff,transparent:true,opacity:.16}),x,1.4,.04,x==.89?.086:.02,2.56,.01);a.rotation.z=-.075;a.castShadow=false}
for(let j=0;j<2;j++)for(let l=0;l<8;l++)for(let h=0;h<8;h++)b(bath,h==2?0x287988:0x89c4c8,(j?1:-1)*(1.06+l*.4),.2+h*.4,-2.69,.396,.395,.09)
b(bath,0x225574,0,2.77,-2.69,2,.81,.12)
for(let s of duo)b(bath,trim,s*.88,1.2,-2.59,.11,2.4,.2)
b(bath,trim,0,2.37,-2.58,1.87,.12,.2)
b(bath,0x142039,0,1.7,-4.95,8,3.4,.12)
b(bath,hot,0,2.19,-4.8,.62,.09,.14)
const sink=group(frame);b(sink,edge,0,.72,.31,2.6,.13,.59,.05)
for(let s of duo)b(sink,0x396675,s*.61,.345,.32,1.2,.68,.54)
b(sink,metal,0,.9,.15,.069,.28,.069);b(sink,lite,0,1.02,.245,.07,.07,.23)
for(let j=0;j<3;j++){b(sink,[orange,cyan,ivory][j],.74+.145*j,.92,.26,.113,.28-j*.04,.14,.028);b(sink,ink,.74+.145*j,1.065-j*.02,.26,.07,.056,.087)}
const wardrobe=group(bed,.27,0,-2.85)
b(wardrobe,0x0c0816,0,1.15,-.52,1.86,2.3,.12)
for(let s of duo){b(wardrobe,teak,s*.9,1.17,0,.12,2.34,1.08);b(wardrobe,wood,0,1.17+s*1.12,0,2,.13,1.23,.025)}
const doors=duo.map(s=>{let a=group(wardrobe,s*.86,0,.54);b(a,teak,-s*.428,1.16,0,.85,2.18,.09,.018);b(a,wood,-s*.428,1.17,.048,.68,1.94,.025,.012);b(a,amber,-s*.75,1.07,.12,.07,.16,.12,.025);return a})
b(bed,teak,-1.52,.21,-2,1.54,.42,2.65);b(bed,ivory,-1.52,.48,-2,1.56,.24,2.68,.07);b(bed,0x227197,-1.52,.56,-1.65,1.58,.25,1.99,.085);b(bed,ivory,-1.52,.69,-2.94,1.1,.2,.52,.09)
for(let j=0;j<10;j++){b(foyer,wood,0,j*.16+.074,-2.4-j*.3,2.1,.16,.3);b(foyer,trim,0,j*.16+.16,-2.4-j*.3,2.12,.039,.32)
for(let s of duo)b(foyer,teak,s*1.05,.61+j*.16,-2.4-j*.3,.073,.92,.077)}
for(let s of duo)b(foyer,trim,s*1.05,1.77,-3.76,.104,.11,3.46).rotation.x=.49
for(let x of [-2,0,2]){b(room,teak,x,2.33,-5.33,1.46,1.87,.12);b(room,0x517ed9,x,2.33,-5.24,1.32,1.73,.06);b(room,trim,x,2.33,-5.18,.07,1.73,.065);b(room,trim,x,2.33,-5.18,1.35,.07,.065)}
for(let s of duo)b(exit,blue,s*2.48,1.5,-1.21,3.5,3.5,.16)
const gate=group(exit,-.74,0,-1.21);b(gate,teak,.74,1.2,0,1.48,2.4,.14);for(let y of [.61,1.78])b(gate,wood,.74,y,.08,1.21,.96,.043,.04)
b(gate,amber,1.31,1.04,.16,.14,.14,.18,.045)
b(exit,blue,0,3,-1.2,2,1.21,.16)
for(let j=-1;j<=1;j++){const p=group(street,j*3.76,0,-1.7-abs(j));b(p,j?blue:0x4886a0,0,1.85,0,3.48,3.7,2.42);for(let s of duo){b(p,teak,s*.94,4.17,0,2.3,.18,2.82).rotation.z=-s*.51;for(let y of [.98,2.72]){b(p,ink,s*1.07,y,1.24,.87,1.08,.09);b(p,j?steel:hot,s*1.07,y,1.31,.72,.91,.065);b(p,teak,s*1.07,y,1.37,.056,.91,.055)}}b(p,teak,0,.92,1.29,.95,1.84,.15);b(p,hot,.32,.9,1.4,.09,.09,.1)}
b(street,0x203853,0,-.11,0,28,.2,23);mesh(street,rock,ice,1.1,6,-5,.7,.7,.7)
for(let a of [room,bath,foyer,frame,bed])batch(a)
const lamp=new T.PointLight(0xff8c4a,4.1,7);world.add(lamp)

