const echo=[0,1].map((j)=>{let arm=group();b(arm,yellow,0,-.32,0,.511,.88,.494,.06);b(arm,0xffbe68,0,-1.014,0,.577,.442,.414,.096)
 let move=fingers(arm,0xffbe68,1-j);let dial=j?watch(arm):null;if(dial){dial.band.rotation.z=pi;dial.band.position.y=-.715}return {arm,move,dial}})
function flex(a,t){const phase=min(1,max(0,t/2.02));for(let j=0;j<2;j++){
 a.hands[j](phase,true);a.arms[j].rotation.x=-2.73*S(-.4,.21,t)+.081*sin(t*5);a.arms[j].rotation.z=(j?1:-1)*.126}}
function late(t,time,q,go,r,say,breathe){
 let stand=q(122.48,123.29),down=q(96.14,97.36),turn=q(96,96.53),kneel=q(102.98,104.12),rush=q(97.1,100.7)
 const floor=t>=99.75,finish=t>=122
 pose(m,-3.96+2.37*rush,0,-.68+2.26*rush,.49,t<96?'worry':'shock',t>=99?3:0)
 pose(f,-1.65+1.42*rush,0,-.76+.79*rush,-.23,t<95?'worry':t<102?'shock':'worry')
 let sprint=q(126.91,127.89),rebound=q(127.98,128.95)
 let x=1.46-4.76*sprint+4.42*rebound,z=-.3+1.69*kneel-.26*stand+1.61*sprint+.14*rebound
 let jump=arc(r(125.44,126.03))+arc(r(126.22,126.81))
 pose(u,x,jump*1.07,z,t<93?-.42:t<122?-.7:-.7+.71*stand-1.54*q(126.73,127.1)+3.11*q(127.75,128.12)-1.54*q(128.69,129.13),
 t<96?'worry':t<112?'fear':t<122?'shock':t<130.1?'plain':'grin',t>=98&&t<122?3:0)
 let sideJump=arc(r(74.34,75.06))+arc(r(75.26,75.98)),wall=q(76.1,77.45),back=q(77.68,78.65),leap=r(78.84,79.79)
 let X=-.12+6.32*wall-1.6*back-2.65*leap,Y=sideJump*1.28+1.16*leap+1.16*arc(leap),Z=.83+1.71*leap
 let yaw=-1.31*q(73.02,73.32)+2.67*q(73.51,73.89)-1.4*q(74.02,74.28)+1.56*q(76,76.21)-2.9*q(78.32,78.86)+1.37*q(79.57,80.61)
 if(t>=83){X=4.3-4.93*q(83,85.2);Y=0;Z=2.65;yaw=.08}
 pose(h,X,Y,Z,yaw,'fear');h.head.rotation.y=.19*sin(t*5)*(1-turn)
 if(t<83){
 let walk=arc(wall)+arc(back)
 run(h,t,walk);h.arms[0].rotation.z=-.92*(sideJump+arc(leap));h.arms[1].rotation.z=-h.arms[0].rotation.z
 h.head.rotation.x=.18*sin(t*3)+.39*q(79,80.63);h.body.rotation.z=.26*arc(r(77.39,77.78))
 const hit=r(79.59,80.29)
 cup.position.set(3.29+1.61*hit,1.424+arc(hit)*.58-1.174*hit+.164*arc(r(80.29,80.51)),2.82+.4*hit)
 cup.rotation.z=-hit*4.715+.19*arc(r(80.29,80.59))
 for(let [j,a] of [m,f].entries()){a.head.rotation.y=(j?-1.12:.75)*q(80,81.69)+.266*sin(3*t);breathe(a,j)}
 u.root.position.set(-5.72,0,-.53);u.head.rotation.y=1.09+.25*sin(t*2)
 if(t<76.1)shot(-.31,2.12,.68,go(73,76,5.54,6.67),.08,.096)
 else if(t<79.43)shot(X*.79+.45,1.88,Z,5.19,-.31,.128)
 else if(t<80.92)shot(3.65+.37*hit,1.12,3.13,3.96,-.12,.129)
 else shot(-2.88,2.94,-.56,4.64-.54*q(81,83),.044,.059)
 }else if(t<93){
 m.root.position.set(-.75,0,-.49);m.root.rotation.y=.13;f.root.position.set(-3.33,0,-.72);
 u.root.position.set(1.27,0,-.34);u.root.rotation.y=.019;u.head.rotation.x=-.103+.09*sin(t*3)
 for(let a of [m,f,u])breathe(a)
 if(t<85.58){
 h.root.visible=false;let s=q(83,85.58)
 view([5.46-6.25*s,2.61+.086*sin(t*17),4.55-s],[.16-2.58*s,2.23,-1.53],26)
 }else if(t<88.16){
 h.body.visible=true;h.head.visible=false;h.body.rotation.x=.153*q(85.58,86.35)
 view([X,2.42,Z+1.42],[X+.09*sin(4*t),.06,Z+.21],26)
 }else{
 h.root.visible=false
 let snap=q(88.12,88.54),low=q(90.12,92.72)
 shot(-1.9+snap*3.18,.25+1.81*(1-low),-.281,4.68-3.11*low,-.11,.24-.109*low)
 }
 }else if(t<102){
 const speed=arc(r(97.15,100.46))
 run(m,t,speed);run(f,t+.41,speed)
 m.head.rotation.y=.28;f.head.rotation.y=.16
 h.body.position.y=1.22-.58*turn+.28*down;h.body.rotation.z=1.51*down;h.body.rotation.x=.29*arc(turn)
 for(let a of h.legs)a.rotation.x=-.68*arc(turn)
 h.head.rotation.y=.3*down;h.arms[1].rotation.x=-1.37*turn
 u.head.rotation.x=.45*q(96.37,98.83);u.body.position.y-=.44*q(100.46,102)
 if(t<94.97)shot(-.57,2.24,2.63,go(93,94.99,3.45,2.44),.042,.014)
 else if(t<96)closeDial(h,1.03,.072)
 else if(t<97.98)shot(-.64-.72*down,1.78-.95*down,2.73,4.66,.196,.124)
 else if(t<100.83){h.root.visible=false;shot(-1.51+2.64*q(97.67,100.62),.46,2.76-2.23*q(97.67,100.62),1.91,.17,.26)}
 else{h.root.visible=false;view([-.87,.48,4.86],[0,1.56,.71],24);roll(-pi/2*q(100.83,102))}
 }else{
 h.root.visible=false
 const fixed=t<112
 m.root.position.set(-2.19,0,1.18);f.root.position.set(-.091,0,.19)
 f.body.position.y=.835;f.body.rotation.x=.49-.27*q(104,105.86);f.head.rotation.x=.45-.28*q(104.1,105.34)
 f.head.rotation.y=.37*sin((t-104)*6)*arc(r(104,106.96))+.76*q(114.46,116.28)
 f.legs.forEach(a=>a.rotation.x=-.81)
 m.body.position.y=.77;m.body.rotation.x=.38+.37*q(105,107.44)+.027*sin(t*13);m.body.rotation.z=-.29;m.head.rotation.y=.44*q(114,115)
 for(let j=0;j<2;j++)reach(m.arms[j],new V(-.81+j*.32,.32,2.74),.93)
 reach(f.arms[1],new V(.09,.57,2.27),q(101.2,102.96)*(1-q(104.53,105.75)))
 u.body.position.y-=.57*(1-stand)
 u.legs.forEach(a=>a.rotation.x=-.96*(1-stand))
 u.body.rotation.x=.37*(1-stand)+.47*arc(r(106.32,109.9))
 u.head.rotation.x=.26+.07*sin(t*3)
 if(t<122){
 let panic=q(112,113.1),release=q(118,119.64)
 raise(u,.26+.73*panic-.28*release)
 u.arms[1].rotation.z=.12*sin(t*16)*panic*(1-release)
 reach(u.arms[0],new V(1.02,.21,.79),arc(r(106.47,109.93)))
 reach(u.arms[0],loc(u.dial.band,-.417,-.218,.18),q(113,114)*(1-q(116.4,117.9)))
 reach(u.arms[0],new V(.392,.42,2.31),release)
 }else{
 u.head.rotation.x=.235*(1-stand)+.63*q(128.94,129.69)-.48*q(130,131)
 u.body.rotation.x=.12*(1-stand)
 if(t<125.56)flex(u,t-123.36)
 else{u.arms[0].rotation.z=-jump;u.arms[1].rotation.z=jump;run(u,t*1.37,arc(sprint)+arc(rebound))}
 }
 if(fixed){
 view([-.05,.33,6.39],[-.14,1.55,.785],18.6);roll(-pi/2)
 }else if(t<115.29||t>=116.44&&t<118.29||t>=119.54&&t<122.33){closeDial(u,go(112,122,1.02,.606),.083*sin(t*3))}
 else if(t<122){if(t>118){resting.visible=true;shot(.87,1.04,1.74,2.78,.68,.29)}else shot(1.11,1.34,1.61,2.92,-.43,-.16)}
 else{
 if(t>123.12){m.root.position.z-=1.43*stand;f.root.position.z-=.79*stand};let sc=go(122,123.49,2.354,3.91)+.84*q(125,126)-2.84*q(128.65,130.07)
 shot(x*.94,1.36+.32*stand+.46*q(129,130),z,sc,-.045,-.176)
 }
 }
 medal.visible=t<109.96
 if(t<96.46){attached(medal,h.arms[0],[0,-1.36,.318]);medal.rotation.z=.38*sin(t*6);medal.scale.setScalar(.73);if(!h.root.visible)medal.visible=false}
 else{
 let p=r(96.49,97.67),k=q(97.67,100.62),pick=q(107.91,109.27)
 medal.position.set(-1.61+2.71*k,1.41-1.11*p*p+.167*arc(r(97.67,98.07))-.22*q(100,100.64),2.76-2.23*k)
 medal.rotation.z=-k*10;medal.rotation.x=-1.56*q(100,100.64)+1.56*pick
 medal.position.lerp(hand(u,0),pick)
 }
}
const resting=group()
b(resting,yellow,0,0,0,.594,.613,1.76,.077)
b(resting,0xffbc7b,0,0,-1.02,.54,.543,.48,.069)
const stillWatch=watch(resting);stillWatch.band.rotation.x=-pi/2;stillWatch.band.position.set(0,0,-.691);stillWatch.set('00:00',true)
st.start(time=>{
 if(!thumb&&time>=cut){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 let t=thumb?27.02:inverse(time);
 u.head.visible=true;h.head.visible=true;h.body.visible=true;resting.visible=t>=101&&t<122.86
 resting.position.set(.032,.397,3.29);resting.rotation.y=-.37;resting.visible=resting.visible&&t<112
 for(let [j,e] of echo.entries()){
 e.arm.visible=t>=63.17&&t<65.96;
 let p=qf(t);e.arm.position.set((j?1:-1)*.399,.51+.89*p,-.24);e.arm.rotation.set(-pi+.34*(1-p),.05,j?-.109:.109)
 e.move(S(63.56,65.58,t),true);if(e.dial)e.dial.set('00:00',true)
 }
 scene(t,time)
 if(thumb){
 pose(h,-.49,0,0,.132,'shock');pose(u,.736,.346,-.67,-.156,'worry');h.arms[1].rotation.set(-.42,-.45,-.094,'YXZ');h.dial.band.scale.setScalar(1.37);h.head.rotation.z=.083
 h.dial.set('00:01',true);u.dial.set('68 NĂM')
 shot(-.067,2.357,.01,2.216,.025,.143,27)
 }
 draw()
 let cold=S(47,54,t)
 if(cold){let v=g.createRadialGradient(W/2,H*.462,H*.088,W/2,H*.462,H*.701);v.addColorStop(0,'#0d205500');v.addColorStop(1,'rgba(8,17,54,'+(.54*cold)+')');g.fillStyle=v;g.fillRect(0,0,W,H)}
 if(t>=53.59&&t<55.2){let n=S(54,55.2,t);g.fillStyle='#040511';g.beginPath();g.rect(0,0,W,H);g.ellipse(W/2,H/2,W*.727,H*.8*n,0,0,2*pi);g.fill('evenodd')}
 if(!thumb)subtitle(time)
})
function qf(t){return S(63.14,63.86,t)}
</script></body></html>
