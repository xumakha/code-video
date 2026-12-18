function update(time){
 t=time;i=thumb?26:min(48,shots.findLastIndex(a=>a<=t));u=thumb?.43:(t-shots[i])/(shots[i+1]-shots[i])
 const e=(a=0,b=1)=>S(a,b,u),walk=sin(11*t),q=i+u
 for(let p of [...stageList,...trail,signal,clockFace,bicycle,pebble,torch,beam,ledge,rain])p.visible=false
 for(let a of people)a.root.visible=false
 helmets.forEach((a,k)=>a.visible=i>=6&&i<45&&![13,34,40].includes(i))
 seal.visible=i>=45
 let city=i<5||i===13,exterior=[5,6,9,11,12,14,15,16,25,44,46,47,48].includes(i)||i===45&&u>.5
 street.visible=city;mine.visible=exterior
 maze.visible=i===7||i===18
 fork.visible=[20,21,22,23,24,26,27,28].includes(i)
 home.visible=i===34||i===40;clinic.visible=i===45&&u<=.5
 tunnel.visible=!(city||exterior||maze.visible||fork.visible||home.visible||clinic.visible)
 sand.visible=fork.visible;dam.visible=tunnel.visible&&i>=29&&i<=42
 ledge.visible=i===43
 rain.visible=i===25||i===44
 rain.position.y=-((t*6)%5)
 pool.visible=[10,23,31,32,33,35,36,37,38,39,41,42,43,44].includes(i)
 pool.position.set(0,i===10?.04+.8*e():i===44?.06+.4*e(.36,1):i===43?.33:i===23?.056:.092+.013*sin(6*t),i===44?-6.9+1.17*e():.04)
 const dark=tunnel.visible||fork.visible||maze.visible,storm=[9,25,44].includes(i),late=i===6||i===8
 world.background.setHex(storm?0x60758d:late?0x344875:dark?0x0b1726:0x87d7f6)
 world.fog.color.copy(world.background);world.fog.near=dark?4.5:10;world.fog.far=dark?15:36
 fill.intensity=dark?1.28:storm||late?1.42:2.13;sun.intensity=dark?1.13:storm||late?1.4:2.3
 sun.color.setHex(dark||storm?0x90bfff:0xffebc6)
 torchLight.position.set(-1.28,2.24,1.2);torchLight.intensity=dark?5:late?4:0
 sun2.position.set(1.1,2,-2.4);sun2.intensity=dark?4.2:0
 for(let [a,p,j,h] of chunks){
 const r=i===42?S(.08+.064*(5-h)+.04*abs(j),.48+.066*(5-h)+.04*abs(j),u):0
 a.position.copy(p);a.position.x+=(j>=0?1:-1)*r*1.85;a.position.y*=1-r*.94;a.position.z+=r*.62
 }
 let target=[0,1,0],pos=[0,1.5,5],mm=35
 function shot(x,y,z,d,side=0,height=.26,l=35){target=[x,y,z];pos=[x+side,y+height,z+d];mm=l}
 const lantern=()=>{torch.visible=true;girl.arms[0].upper.rotation.x=-.77;girl.arms[0].lower.rotation.x=-.86;torch.rotation.x=1.61}
 const groupWalk=(z,back=false)=>{[girl,chief,men[0],men[1]].forEach((a,k)=>actor(a,(k%2?1:-1)*.46,z+(back?1:-1)*(.33*k+Math.floor(k/2)*.52),back?pi:0,sin(t*10+k*1.4),0,.16*sin(t*2+k)));lantern()}
 const parked=()=>{bicycle.visible=true;bicycle.scale.setScalar(.88);bicycle.rotation.set(1.25,-.44,0);bicycle.position.set(.61,.106,2.63);bike.position.y=0}
 const alarm=(seconds)=>{clockFace.visible=true;clockFace.position.set(.43,1.14,.71);clockFace.scale.setScalar(.62);hour.rotation.z=-pi*(3+seconds/60)/6;minute.rotation.z=-pi*seconds/30}
 const streetBoy=(p)=>{ride(kid,p,.11,p);shot(p,.99,0,3.8,.57,.44)}
 const focus=()=>{actor(girl,-.58,.05,1.89,0,0,.16);actor(chief,.76,.28,-1.97,0,0,-.14);lantern()}
 switch(i){
 case 0:case 1:{
 let v=i===0?u:u/.39
 if(i===0||v<1){
 let x=-2.8+3.07*S(0,.72,v),f=S(.59,.82,v)
 ride(men[1],x,.04,x,f);shot(x,1.1-.54*f,0,4.08-.41*v,.76,1.13+f*.76)
 if(f>.34)wave(x,.38,.5,t*1.5,1.09)
 if(i===0&&u>.84){actor(girl,-.87,-1.04,.75,0,3);wave(.28,.48,.72,t*1.52,.88)}
 }else{
 actor(girl,-1.12+1.0*e(.4,.63),-.86,.43,walk*(1-e(.52,.66)),3,.55*sin(12*u));wave(.34,.42,.45,t*1.27,.93);shot(0,.91,0,4.8-1.03*e(.4,1),.51,.84)
 }break}
 case 2:actor(girl,-.77,-.88,1.31,0,3,-.41);if(u<.8)wave(.31,.46,.3,t*1.37,1.08*(1-e(.6,.82)));shot(0,.98,0,4.46-.82*u,-.24,.51);break
 case 3:actor(girl,-.57,-2.46,1.36,0,3,0,.15);actor(men[0],.56,-2.44,-1.37,0,3,0,.15);girl.arms[1].upper.rotation.x=-1.5-.4*sin(9*t);men[0].arms[0].upper.rotation.x=-1.58-.38*cos(8*t);shot(0,1.34,-2.56,4.45-u,.56);break
 case 4:actor(guard,-.62,.07,.61,0,0,.6*e(.38,.61));actor(kid,.44,-.68,0,0,3);actor(girl,.91,-1.12,-.38,0,3);wave(.34,1.28,-.19,t*1.3,.58);shot(0,1.23,0,4.56-u*.62,-.43);break
 case 5:parked();shot(0,1.29,1.11,7.83-2.62*u,-1.17,1.69);break
 case 6:parked();actor(chief,-.68,1.56,.53).head.rotation.x=.59;shot(.33,.51,2.29,3.64-.6*u,-.63,1.55);break
 case 7:case 18:{
 let s=i===7?u:1,x=-.8-1.6*e(.1,.43)+1.6*e(.58,.93)
 shot(0,0,0,3.55+1.39*s,-1.23+2*u,10.42-2.67*s)
 if(i===18){for(let j=0;j<17;j++){let a=trail[j];a.visible=j/17<u;a.position.set(-.8-1.6*S(.12,.39,j/17)+1.6*S(.59,.9,j/17),.55,3.41-j*.39)}wave(x,.68,3.41-6.26*u,t*1.6,.71,0xffd157,true)}break}
 case 8:case 17:case 19:{
 let z=-2.54+3.03*u
 groupWalk(z);if(i===17){wave(0,.1,z+.89,t*1.83,.75,0xffcf4e,true)}
 shot(0,1.12,z,i===8?6.07-2.26*u:4.63,.46*sin(u*3),i===19?1.89:.5);break}
 case 9:shot(.3,4.3+1.93*u,-1,7.84,-.29,.01);break
 case 10:shot(.04,1.08,-3.45+u,5.7,.33,.78);break
 case 11:case 12:actor(girl,-.17,.44,.41,0,3,.24).head.rotation.x=.41*e(0,.46);alarm(58);hand(girl,1,.36,1.05,.64);shot(i===11?0:.38,1.24,.54,i===11?3.41-1.07*u:1.57-.22*u,.21,.12);break
 case 13:streetBoy(-2.24+4.42*u);actor(men[0],.76,-2,.02,0,1,-.59+1.2*u,.14);break
 case 14:case 15:{
 if(i===14)wave(.24,.96,2.03,t*1.62,1.1)
 else{parked();let z=2.86-6.17*e(.19,1);wave(-.1,.136,z,t*2.11,.72,0xffda49,true)}
 shot(0,1.21,1.17,6.94-1.51*u,i===14?1.13:-.97,.91);break}
 case 16:actor(girl,0,1.12,-.24,0,3,-.16);girl.arms[1].upper.rotation.set(-1.67,0,1.1*e(.12,.49));actor(chief,-.79,-.58,.59);shot(0,1.27,1,3.23-.55*u,.36);break
 case 20:case 21:case 22:case 23:case 24:case 26:case 27:case 28:{
 if(i===20||i===24||i===26){actor(girl,-.53,1.11,pi+.42*e(.39,.7),0,0,.42*sin(6*u));actor(chief,.61,1.33,pi-.48);lantern()}
 if(i===20&&u<.6)wave(0,.19,.61-2*u,t*1.91,.7*(1-e(.28,.6)),0xffd455,true)
 if(i===22||i===23)for(let j=0;j<trail.length;j++){let a=trail[j];a.visible=j<12;a.position.set(j%2?.11:-.11,.086,-j*.24+1.51);a.scale.y=i===22?1-e(.56,.96):.4*(1-e(.04,.65))}
 if(i===23)wave(.13,.096,-.04,t*1.43,.91,0x84efff,true)
 if(i>=26)wave(-2.88,1.21,-1.65,t*1.61,1.33)
 if(i>=21&&i<=23)shot(0,.16,-.12,3.49-u*.66,.72,2.41)
 else if(i>=27)shot(-2.89,1.32,-1.79,5.48-1.66*u,1.09,.36)
 else shot(i===26?-1.76*e(.16,.92):0,1.43,-.53,11.1-(i===26?4.46:1.38)*u,0,1.61,26)
 if(thumb){actor(girl,.23,1.31,-.79,0,3,.44);lantern();wave(-1.49,1.28,-.58,.12,1.21);shot(-.31,1.84,.44,5.92,0,.66,29)}
 break}
 case 25:shot(0,2.05,-.46,7.66-1.1*u,.81,.88);break
 case 29:groupWalk(1.51-u*1.44,true);shot(0,1.36,-.55,5.61-u,.62,.89);break
 case 30:case 32:actor(chief,-.02,.33,-.42,0,0,.2*sin(3*u)).head.rotation.x=.24*e();shot(0,1.39,.31,2.96-u*.67,-.39);break
 case 31:case 33:focus();if(i===31)wave(0,1.3,-.17,t*1.4,1.01);shot(0,1.18,-.03,4.64-.64*u,.14,.66);break
 case 34:case 40:actor(girl,-.51,0,1.57,0,2);actor(kid,.47,0,-1.57,0,2)
 hand(girl,1,-.19-.14*abs(sin(t*8)),1.02,-.23);hand(kid,0,.18+.11*abs(sin(t*6)),.79,-.19)
 shot(0,1.03,0,4.24-u*.68,.16,.58);break
 case 35:case 36:case 37:case 38:case 39:{
 const j=[35,37,38,39].indexOf(i),a=hits[j]||[],ask=j%2===0
 let p=a.filter(k=>t>=k),dt=t-(p.at(-1)??-1),strike=max(0,...a.map(k=>1-S(0,.126,abs(t-k))))
 actor(girl,-.58,.06,2.32,0,i===39&&p.length===4?3:0,-.19)
 pebble.visible=true
 hand(girl,1,-.45,1.046,-.16-.26*strike)
 if(dt<.35)wave(-.44,1.06,-.23,dt*2.5,.52,ask?0xffda56:0x66edff)
 shot(-.41,1.14,-.02,3.52-.72*u,1.52,.57)
 break}
 case 41:actor(girl,-.13,.14,.31,0,u<.23?3:2,-.12);girl.arms[1].upper.rotation.x=-1.64*e(.12,.52);shot(-.08,1.21,0,2.77-.4*u);break
 case 42:for(let s of duo){let a=actor(s>0?chief:men[0],s*.84,.04,pi+s*.67,0,0);for(let k of [0,1])a.arms[k].upper.rotation.x=-1.41-.53*sin(t*9+s)}
 shot(0,1.26,-.26,4.97-u,.12,1.11);break
 case 43:actor(kid,0,-1.63,.31,0,0,0,.75).head.rotation.x=.57-.37*e(.42,.77)
 for(let [k,a] of kid.arms.entries())a.upper.rotation.x=-.91
 actor(girl,-.78,-.47,2.59,0,2);lantern();shot(0,1.37,-1.26,4.48-1.7*u,.93,.51);break
 case 44:{let z=.12+4.76*u
 actor(chief,.12,z,0,walk,0);actor(kid,.08,z+.46,-.38,0,0,0,.46)
 hand(chief,0,-.19,.92,z+.45);hand(chief,1,.37,.85,z+.39)
 actor(girl,-.72,z-.96,.11,walk,0);shot(0,1.26,1.2,6.24,.23,.76);break}
 case 45:if(u<.5){actor(kid,0,-.73,0,0,2,0,.46);actor(girl,-1.06,-.29,1.23,0,2);shot(-.21,1.25,0,3.81,.71,.6);break}
 case 46:case 47:case 48:{
 let x=i===45?-2.44+3.22*(u-.5):i===46?-.83+e(.01,.42)*.39:-.44
 actor(guard,x,1.8,i===48?2.42-1.13*e(.48,.85):i===47?1.57:1.48+1.45*e(.22,.71),i===45?walk:0,i===46?3:2,-.48)
 if(i===46||i===48)wave(0,1.45,-.03,t*1.09,1.22)
 if(i===47)shot(-.4,1.43,1.71,2.99-u*.45,1.31)
 else shot(0,1.27,.85,5.96+(i===48?u*1.55:-u),.43,.61)
 break}
 }
 if(torch.visible){
 let p=torch.localToWorld(new V(0,0,.2)),dir=new V(0,0,1).transformDirection(torch.matrixWorld)
 beam.visible=true;beam.position.copy(p).addScaledVector(dir,1.35);beam.quaternion.setFromUnitVectors(new V(0,-1,0),dir)
 torchLight.position.copy(p).addScaledVector(dir,.67);torchLight.intensity=3.3
 }
 view(pos,target,mm);draw()

