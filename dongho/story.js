const {map,cut,duration}=await(await fetch('/out/dongho/edit.json')).json()
const inverse=s=>{let i=map.findIndex(e=>e[1]>s);if(i<=0)return i===0?0:132;let [a,b]=map[i-1],[c,d]=map[i];return L(a,c,(s-b)/(d-b))}
const attached=(obj,a,pos=[0,0,0])=>{obj.position.copy(loc(a,...pos))}
function scene(t,time){
 let q=(a,b)=>S(a,b,t),go=(x,y,a,b)=>L(a,b,q(x,y)),r=(a,b)=>min(1,max(0,(t-a)/(b-a))),say=i=>time>=lines[i][0]&&time<=lines[i][1]&&sin(time*29)>.03;
 const cool=q(47,54),later=q(92,101),interior=t>=35&&!thumb;
 for(let a of actors)a.root.visible=false;
 cam.up.set(0,1,0);cam.rotation.set(0,0,0);
 sun.color.set(0xfff2d9).lerp(new T.Color(0xabceff),cool);
 hemi.color.set(0xfff8ee).lerp(new T.Color(0x9cbdf4),cool);hemi.groundColor.set(0xffefe0).lerp(new T.Color(0x928bb9),cool);
 sun.intensity=(interior?1.64:2.16)-.39*cool;side.intensity=1.1-.41*cool;side.color.set(cool>.5?0x8fb9ff:0xffeddd);
 hemi.intensity=2.04-.22*cool-.18*later;
 world.background.set(interior?0xcbd9e4:0x78caff)
 room.visible=interior;outside.visible=!interior;bench.visible=t<8;race.visible=t>=17;market.visible=t>=11&&t<14
 can.visible=plant.visible=t>=14&&t<17;drops.forEach(d=>d.visible=can.visible)
 table.visible=cup.visible=t>=73&&t<83.08
 medal.visible=false;medal.rotation.set(0,0,0);medal.scale.setScalar(1)
 minute.rotation.z=-1.33-1.1*q(45,46.55)-.00175*max(0,t-46.55);hour.rotation.z=-1.8-.1*q(45,46.55)
 let seconds=t<45?Math.ceil(599.0-(t-29.57)):Math.ceil(53.3-t);
 h.dial.set(t<45?'00:'+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'):clockText(53.3-t),seconds<10,t>=59.66&&t<63.13,t>95.2&&t<95.38)
 u.dial.set(t<112?'68 NĂM':clockText(122-t),t>=112)
 o.dial.set(clockText(3-t),true);baby.dial.set('90 NĂM');m.dial.set('42 NĂM');f.dial.set('38 NĂM');v.dial.set('25 NĂM');aunt.dial.set('3 NĂM')
 const breathe=(a,k=0)=>{a.head.rotation.z=.038*sin(t*2.7+k);a.body.position.y+=.018*sin(t*4+k)}
 if(t<8){
 let fall=q(3.63,4.45);
 pose(o,-.24,0,.493,0,t<3.12?'worry':t<3.92?'shock':'blink')
 sit(o,1.32);raise(o,1-fall*.74);o.head.rotation.x=.36-.76*q(3,3.25)+.69*fall;
 o.body.rotation.z=fall*1.24;o.body.position.y+=.23*fall;o.body.rotation.x=.12*fall
 for(let [a,d] of [[m,-1],[v,1]]){
 let n=q(4.13,6.48+.18*d);pose(a,d*(6.43-4.45*n)-.34,0,1.14+.28*n,-d*1.17,'shock')
 run(a,t,1-q(6,6.6));a.body.rotation.x+=.38*q(6.21,7.34);a.head.rotation.x=.36*q(6.57,7.74)
 a.arms[1].rotation.x-=q(6,7)
 }
 if(t<3.39)closeDial(o,go(0,3.4,.841,1.18),.115-.18*q(0,3.4))
 else shot(-.68,1.84,.92,go(3.39,4.71,2.62,7.34)-1.23*q(4.94,8),go(3.4,8,.12,-.29),.176)
 }else if(t<11){
 pose(m,(t-9.51)*.94,0,-.3,.291,'happy');m.walk(t*.74)
 m.arms[0].rotation.set(-1.34,.19,.47);m.arms[1].rotation.set(-1.33,-.23,-.48)
 pose(baby,m.root.position.x-.32,1.5+.04*sin(t*7),.69,-.06,'laugh')
 baby.body.rotation.z=.78;baby.arms[1].rotation.z=.2+.16*sin(t*6)
 m.head.rotation.x=.42;m.head.rotation.y=-.49
 if(t<9.79)shot(m.root.position.x-.24,2.32,.366,go(8,9.79,4.07,2.67),.1,.13)
 else {m.root.visible=false;baby.arms[1].rotation.z=.56;closeDial(baby,.397+.012*sin(t*5),-.07)}
 }else if(t<14){
 pose(v,0,0,-.71,0,'happy',0,sin(15*t)>.3);breathe(v);v.arms[0].rotation.x=-1.05+.46*sin(5*t)
 raise(v,q(11.15,12.58));v.head.rotation.y=.2*sin(3*t)
 if(t<12.74)shot(0,2.19,-.15,go(11,12.74,4.69,2.88),-.19,.09);else {market.visible=false;closeDial(v,1.06,.086)}
 }else if(t<17){
 pose(aunt,0,0,.29,.08,'happy');raise(aunt,.94);breathe(aunt)
 aunt.arms[1].rotation.z=.32+.11*sin(t*3);attached(can,aunt.arms[1],[.12,-1.32,.38]);can.rotation.z=-.57+.09*sin(t*3)
 drops.forEach((d,i)=>{let k=(t*2.28+i/9)%1;d.position.copy(loc(can,.821,.207,0)).add(new V(k*.21,-1.22*k*k,.059*sin(i*5)))})
 if(t<15.81)shot(1,1.69,.6,go(14,15.81,4.9,3.87),.3,.16)
 else {can.visible=false;drops.forEach(d=>d.visible=false);closeDial(aunt,.99,-.1)}
 }else if(t<26){
 const e=r(17.66,22.02),k=r(17.66,22.79),X=-6.2+10.66*e,Y=-6.16+9.04*k;
 pose(u,X,.035,-.57,1.57-1.99*q(22.04,23.48),t>=24?'laugh':'happy',0,say(3))
 pose(h,Y,.035,1.37,1.57-1.12*q(22.51,23.29),t<21.45?'happy':'worry')
 run(h,t,(1-q(22.29,22.95))*q(17.21,17.83));run(u,t+.174,(1-q(21.7,22.1))*q(17.3,17.82))
 let bend=q(22.59,23.44)
 h.body.rotation.x+=bend*(.91+.063*sin(t*8));h.head.rotation.x=-.44*bend
 for(let i=0;i<2;i++)h.arms[i].rotation.x-=.84*bend;
 u.arms[0].rotation.x-=1.55*(q(21.35,22.01)-q(22.16,22.92));u.arms[1].rotation.z=1.3*q(23.45,24.32)+.2*sin(t*11)*q(23.9,24.4)
 u.head.rotation.y=-.69*q(22.22,23.62);u.head.rotation.z=.15*sin(t*5)*q(23.2,24.5)
 if(t<22.27)shot((X+Y)*.5+.15,1.59,.36,4.85+1.23*sin(e*pi),go(17,22.2,.74,-.16),.09)
 else if(t<24.17)shot(3.61,1.45,.67,4.65,-.48,.14)
 else shot(X,2.05,-.57,2.14,-.87,.03)
 }else if(t<35){
 let step=q(31.72,33.39);
 pose(h,-1.27,0,.4,.17,'worry');pose(u,1.42-.54*step,0,.42,-.32,t<29?'happy':'worry')
 breathe(h);breathe(u,2);raise(u,1-.82*step);raise(h,.31+.69*q(28.36,29.92)-.66*step)
 h.head.rotation.y=.58-.86*q(28,30.85);u.head.rotation.y=-.41
 u.arms[0].rotation.z=-.31*step;reach(u.arms[0],hand(h),step)
 if(t<27.29)shot(.19,1.98,.46,4.8,.16,.25)
 else if(t<29.57)closeDial(u,go(27.29,29.57,1.18,.88),-.08)
 else if(t<32.14)closeDial(h,go(29.56,32.15,1.24,.857),.104)
 else shot(-.46,2.11,.64,go(32.14,35,4.13,2.82),-.09,.08)
 }else if(t<45){
 pose(h,-.11,0,-1.75,.11,'worry');sit(h,1.69);h.head.rotation.x=.18+.26*q(39.3,40.76);breathe(h)
 pose(m,-2.02,0,-1.82,.47,'worry',3);sit(m,1.69);m.body.rotation.z=-.26-.07*sin(2*t);m.head.rotation.x=.24
 reach(m.arms[1],loc(h.body,.39,.65,.39),1)
 pose(f,2.16,0,-1.83,-.34,'worry');sit(f,1.69);f.head.rotation.x=.23+.56*q(35,36.43)+.042*sin(4*t)
 pose(u,1.06,0,.22,-1.386,'worry',3,say(6)||say(7));breathe(u,1)
 let take=q(36.23,38.39),hold=q(40,42.33)
 h.arms[1].rotation.x=-.9-.54*take-.36*hold
 h.arms[1].rotation.y=-.09-.69*hold
 const dest=hand(h);dest.y+=.236;dest.z+=.183
 reach(u.arms[0],dest,(.42+.58*take)*(1-q(39.72,41.38)))
 medal.visible=true;medal.position.copy(hand(u,0)).lerp(dest,take);medal.position.z+=.244+.22*take;medal.rotation.z=.31-.42*take
 h.hands[1](.82*hold);u.head.rotation.x=-.25+.07*sin(t*6)
 if(t<36.98)shot(0,2.24,-1.37,7.76-.81*q(35,37),-.24,.18)
 else if(t<38.33)shot(1,2.03,.2,2.23,-1.01,.01)
 else if(t<40.77){u.head.visible=false;shot(...medal.position.toArray(),1.34-.324*q(38,40.88),-.13,.092)}
 else if(t<41.97)shot(1,2.13,.23,1.86,-1.03,.01)
 else {u.root.visible=false;shot(-.48,3.12,-1.56,3.38-.99*q(42,45),.16,.036)}
 }else if(t<73){
 const awake=q(65.69,66.53),rise=q(66.36,66.97),hold=q(68.61,70.5)
 pose(h,-.14,0,-1.73+rise*1.48,0,t<51.86?'fear':t<54?'blink':t<63?'worry':'shock')
 sit(h,1.713-.575*rise);h.body.rotation.z=1.565*(1-awake)
 h.body.position.y+=.366*(1-awake)-.13*arc(q(67.98,68.74))
 for(let leg of h.legs)leg.rotation.x=-1.52*awake*(1-rise)
 h.head.rotation.x=.05*sin(t*4)+.23*q(67.28,68.7)
 h.arms[1].rotation.x=-.63-.46*q(46,48)-1.01*q(57.46,59)+2.1*rise
 h.arms[0].rotation.x=-.54*(1-rise)
 pose(m,-2.44+.54*hold,.02,-.211+.15*hold,.72,t<67?'worry':t<68?'shock':'laugh',t<67?3:0)
 pose(f,2.48,0,-.74,-.72,t>66?'shock':'worry');pose(u,1.13,0,.35,-.26,'worry',3)
 for(let [j,a] of [m,f,u].entries()){breathe(a,j);a.head.rotation.x=.24+.119*sin(3*t+j);a.body.rotation.x=.16+.05*sin(t*4+j)}
 reach(m.arms[1],hand(h,0),1-q(60,62));m.body.rotation.z=-.28*hold;m.root.rotation.y+=.46*hold;m.root.position.x+=.223*hold
 reach(m.arms[1],loc(h.body,.145,.68,.41),hold);reach(m.arms[0],loc(h.body,-.36,.79,-.43),hold)
 if(t>=47.5&&t<48.3)u.root.visible=false;
 if(t<46.57)shot(0,4.65,-3.91,go(45,46.57,3.19,2.27),.11,.054)
 else if(t<48.3)shot(-.32,2.17,-1.16,6.74,-.41,.42)
 else if(t<51.68||t>=52.78&&t<53.72){m.root.visible=f.root.visible=u.root.visible=h.head.visible=false;h.arms[1].rotation.x=-.74;closeDial(h,1.04+.06*sin(t*3),-.058)}
 else if(t<54){m.root.visible=false;u.root.visible=false;h.arms[1].rotation.x=-.05;shot(...loc(h.head).toArray(),1.96,.23,.35);roll(.165)}
 else if(t<58.32){
 h.root.visible=false
 for(let [j,a] of [m,f,u].entries()){
 a.root.position.set([1.18,-1.25,.14][j],j===2?.16:0,[1.13,1.16,.22][j])
 a.root.rotation.y=pi+(j-1)*.26;a.body.rotation.x=.29+.061*sin(t*5+j);a.head.rotation.x=.21}
 view([0,1.7,-2.83],[0,2.66,.82],15.2)
 }else if(t<63.17){closeDial(h,go(58.32,62.7,1.24,.81),go(58.32,61,.157,0))}
 else if(t<65.96){
 h.root.visible=false
 for(let [j,a] of [m,f,u].entries()){a.root.rotation.y=pi;a.root.position.z+=2.5}
 view([0,1.55,-2.7],[0,2.44,.6],25)
 }else if(t<68.85)shot(-.34,2.06,-.79,go(65.95,68.85,5.14,4.26),-.37,.08)
 else {u.root.visible=false;shot(-.95,2.37,-.31,go(68.85,73,5.06,2.98),.23,.078)}
 }else late(t,time,q,go,r,say,breathe)
}

