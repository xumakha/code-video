function mid(t,q,r,go,say,milo,bark){
 let dash=q(36,37.58),approach=q(55.67,57.82),depart=q(81.09,85.9),lower=q(46.24,47.52),behind=q(80.27,81.34)
 const returnToBag=q(80.14,82.27),pick=q(81.79,82.46)
 let dogZ=2.49-.686*q(51.6,52.96)+5.75*q(81.68,85.64)
 const dogX=.184-1.286*approach+.86*depart
 const out=new V(1.49,.472,4.848)
 let fx=.67-2.51*approach+2.45*returnToBag+.38*depart,
 fz=5.49-4.475*approach+3.51*returnToBag+8.64*q(82.21,85.94)
 fx+=3.33*(q(73.14,74.64)-q(80.14,82.27))
 const step=q(57.84,59.02),take=q(66.23,67.18),show=q(74.11,75.22)
 const s1=q(58.99,60.91),pull=q(62.79,63.64)
 gate.rotation.y=1.353*(1-q(36,37.41)+q(82.82,83.73)-q(84.27,85.69))
 doorState(0,q(58.53,59.02))
 pose(f,fx,0,fz,pi+.11-.316*approach-pi*behind,t<77.89?'happy':'plain',0,say(9)||say(10)||say(13))
 pose(h,-2.06+3.91*dash-3.316*step+.83*take+1.76*show,0,-6.33+5.46*dash-2.21*take+2.01*show,.521-.67*dash+.497*step-3.12*take+2.86*show,t<39?'worry':'shock',0,say(15))
 if(t<39||t>=57.7&&t<59.3||t>66&&t<67.23)run(h,t,max(arc(dash),arc(step),arc(take)))
 relax(h,t);h.head.rotation.y=-.235+.136*sin(t*2.43)
 if(t<46){f.head.rotation.y=.131*sin(t*2.11);f.arms[1].rotation.z=.753*arc(r(43.59,45.98))}
 const bend=q(46.14,47.4)-q(54.4,55.8)
 f.body.rotation.x=.498*bend+.51*arc(r(81.55,82.67));f.head.rotation.x=.274-.366*bend-.286*approach
 if(t>55.4)run(f,t,.736*max(arc(approach),arc(returnToBag),arc(q(82.2,85.7))))
 f.body.rotation.x+=.53*arc(r(81.45,82.69))
 carry(f,lower*(1-pick),out)
 const offer=q(47.98,49.57)
 if(t>=46&&t<55.86){
 let dest=loc(f.body,.339,.81,.72).lerp(new V(-.043,1.43,4.02),offer)
 aim(f,1,dest,q(46.94,47.96)*(1-q(54.47,55.34)))
 if(t>47.79){
 const drop=r(53.74,54.36)
 at(treat,hand(f));treat.position.z-=.437;treat.position.x-=.077;treat.position.y+=.106;treat.rotation.y=.53
 treat.position.lerp(new V(.089,.116,3.47),drop*drop);treat.rotation.z=.221+4.79*drop;treat.rotation.x=drop*1.48}
 }
 if(t>=56){
 let knock=t<77.41?abs(sin(6.47*t))*.241:0
 aim(f,0,new V(-.801,t<60?1.852:2.68,.432+knock),q(56.46,57.5)*(1-q(77.49,78.63)))
 f.head.rotation.y=-.513*(q(60.25,62)-q(73,74.44))+.188*q(73.23,75);if(t>73)f.root.rotation.y+=.183*q(73.23,75)*(1-behind)
 }
 if(t>=57.74&&t<66.05){
 aim(h,1,latchPoint().add(new V(-.13,-.317,0)),q(57.89,58.67)*(1-q(59.29,60.31)))
 pose(m,3.65-2.98*s1,0,-6.99+5.83*s1,-.51,t<63?'worry':'shock',0,say(14))
 run(m,t,.751*arc(s1));relax(m,t)
 aim(m,0,latchPoint().add(new V(.15,-.29,-.103)),q(60.54,62.52)*(1-.65*pull))
 aim(h,1,hand(m,0),q(62.4,63.13))
 h.root.rotation.y+=.93*pull;h.head.rotation.y=.75*q(60.78,62.77)
 h.arms[0].rotation.x=-1.8*q(64.07,64.64)
 }
 let targeted=q(55.36,58.26)-q(80.43,81.95)
 milo(dogX,dogZ,.16-2.29*targeted,{...bark,gait:.81*arc(q(81.68,85.64))+.46*arc(q(51.56,53.14)),turn:.073*sin(t*6),pitch:-.261-.16*arc(q(49.1,51.66)),tilt:.09*sin(3*t)})
 at(food,new V(.421,1.344,-4.34))
 if(t>=66&&t<77.35){
 let dx=-1.69+.87*take+.19*show,dy=1.32+1.046*take,dz=-4.23-.182*take+1.88*show
 mobile(t,dx,dy,dz,.049+.17*show,-pi/2*(1-take)-.081*take,say(16)||say(17),t<66.98)
 aim(h,1,phone.position,take)
 }
 food.visible=t>=66&&t<72.8; if(t>=43.8&&t<55.95)h.root.visible=false; if(t>37.73&&t<41.68||t>74.64&&t<87.38)h.root.visible=false; if(t<37.74){living.visible=true;furniture.visible=false;view([-3.25,3.34,-7.24],[h.root.position.x,2.06,h.root.position.z+1.36],21)}
 else if(t<39.83){living.visible=false;windowShot([.591,1.94,4.18],5.27-.63*q(37.75,39.8))}
 else if(t<41.68){frontStreet();bag.visible=f.root.visible=false;focus(dog.skull,go(39.81,41.67,2.331,1.601),.412,.013)}
 else if(t<43.81){yard.visible=false;dog.root.visible=false;onFace(h,go(41.68,43.8,2.25,1.726),-.176,.023)}
 else if(t<46.17){frontStreet();onFace(f,go(43.81,46.17,3.466,2.23),pi-.257,-.073)}
 else if(t<48.3){frontStreet();shot(1.07,1.614,5.36,4.61,pi-.634,.268)}
 else if(t<50.69){frontStreet();dog.root.visible=false;focus(treat,go(48.3,50.69,2.03,1.16),pi+.89,.052)}
 else if(t<52.22){frontStreet();bag.visible=f.root.visible=treat.visible=false;focus(dog.skull,go(50.69,52.22,1.814,1.267),.013,.106)}
 else if(t<53.87){frontStreet();shot(.253,1.386,3.35,4.29,-1.58,.182)}
 else if(t<55.95){frontStreet();bag.visible=f.root.visible=false;shot(.11,.491,3.42,2.129,-.15,.143)}
 else if(t<57.88){living.visible=false;dog.root.visible=false;shot(-1.29,2.156,.53,go(55.95,57.86,5.48,2.764),1.05,.112)}
 else if(t<60.12){furniture.visible=false;h.head.visible=false;aim(h,1,latchPoint().add(new V(-.376,-.37,-.053)),q(57.89,58.34));shot(-.623,2.443,-.433,go(57.88,60.12,2.316,1.357),pi-.864,.353)}
 else if(t<61.89){living.visible=true;furniture.visible=false;shot(-.374,2.514,-1.063,4.762,pi-.24,.14)}
 else if(t<63.51){furniture.visible=false;h.head.visible=m.head.visible=false;shot(-.544,2.416,-.555,1.766,pi+.047,.856)}
 else if(t<66){back();f.root.visible=dog.root.visible=m.root.visible=false;h.arms[0].rotation.x=-.826;h.root.rotation.y=.423;h.head.rotation.y=.274;onFace(h,go(63.51,66,2.483,1.878),.623,.002)}
 else if(t<67.29){back();h.root.visible=false;focus(phone,1.429,.01,1.476-1.437*take)}
 else if(t<72.8){back();h.root.visible=false;focus(phone,go(67.29,72.8,1.58,1.118),.093,.094)}
 else if(t<74.64){back();phone.visible=f.root.visible=bag.visible=dog.root.visible=false;h.arms[1].rotation.set(-.073,0,0);h.root.rotation.y=go(72.8,74.64,.781,.093);h.head.rotation.y=.026;onFace(h,2.363,.181,.013)}
 else if(t<77.14){living.visible=false;phone.visible=false;windowShot([1.491,2.719,1.071],3.572)}
 else if(t<80.32){frontStreet();dog.root.visible=false;onFace(f,go(77.14,80.32,2.61,1.488),pi-.121,.024)}
 else if(t<82.59){frontStreet();shot(.491,1.671,3.69,go(80.32,82.56,4.98,5.47),2.18,.187)}
 else if(t<86){living.visible=false;windowShot([.11,1.99,7.74],4.65+.86*q(82.59,86))}
 else ending(t,q,r,go,say,milo,bark)
}
function ending(t,q,r,go,say,milo,bark){
 f.root.visible=bag.visible=phone.visible=false;gate.rotation.y=0
 let ret=q(86.67,89.72),enter=q(90.06,91.87),pat=q(91.73,92.89),walk=q(95.13,97.65),put=q(97.08,99.12),rise=q(99.18,101.67),threat=q(100.42,101.83),retreat=q(104.076,105.67),guard=q(105.11,106.78)
 const open=q(89.53,90.37)-q(91.79,92.34)
 doorState(open,1-q(89.31,89.69)+q(92.26,92.67))
 pose(h,1.87-2.417*q(88.18,89.672)-.77*enter-.468*guard,0,-1.096-1.41*enter-.412*guard,.088-1.07*q(88.2,89.51)+1.799*enter-.78*q(94.4,96.4),
 t<87.33?'worry':t<88.41?'blink':t<102?'happy':'shock',0,say(23))
 relax(h,t);h.head.rotation.x=.114+.206*pat-.43*q(105.53,107.62);h.head.rotation.y=.416*(walk-guard)
 h.body.position.y-=.349*pat;h.body.rotation.x=.076*pat
 for(let a of h.legs)a.rotation.x=-.779*pat
 aim(h,0,latchPoint(),arc(q(88.86,90.22)))
 let x=.15-2.008*ret+.379*enter+.539*q(92.38,93.67)+.42*walk-.43*retreat-.745*guard
 let z=7.82-5.77*ret-3.59*enter-.274*walk+.481*guard
 let yaw=pi-2.082*q(91.66,92.726)-.251*guard
 let happy=q(86.53,87.78)*(1-threat)
 milo(x,z,yaw,{gait:arc(ret)+arc(enter)+.44*arc(retreat)+.38*arc(guard),wag:happy,happy:happy*.915,angry:threat,earsUp:threat*.94,turn:.118*sin(4*t)+.268*guard,pitch:-.23-.142*happy+.33*arc(put),crouch:.77*guard,tilt:.154*sin(t*3)*(1-threat)})
 aim(h,1,loc(dog.skull,0,.518,.082+.165*sin(t*12)),pat*(1-q(95.4,96.75)))
 if(t>=95){
 pose(m,4.14-2.379*walk,0,-7.7+5.91*walk,-.83-.47*walk,'happy',0,say(24)||say(27)||say(28))
 if(t<97.83)run(m,t,.784*arc(walk));relax(m,t,.83-.77*guard)
 m.body.rotation.x=.626*(put-rise);m.body.position.y-=.403*(put-rise)
 m.head.rotation.x=.293-.369*(put-rise)-.198*guard
 m.head.rotation.z+=-.13*q(107,111)
 at(bowl,loc(m.body,0,.483,1.37).lerp(new V(.638,.036,-1.344),put))
 for(let j=0;j<2;j++)aim(m,j,bowl.position.clone().add(new V(.214,.121,j?.552:-.552)),1-rise)
 }
 if(t>95){table.visible=false;food.visible=false;tv.visible=false}
 if(t<87.38){living.visible=false;h.root.visible=false;windowShot([0,1.951,9.51],6.128)}
 else if(t<89.18){dog.root.visible=false;yard.visible=false;onFace(h,2.13,.113,.013)}
 else if(t<90.59){living.visible=true;furniture.visible=false;shot(-1.699,1.496,-.113,3.874,pi-.224,.172)}
 else if(t<92.12){living.visible=true;furniture.visible=false;h.root.visible=false;focus(dog.skull,go(90.59,92.12,3.48,2.31),pi+.172,.066)}
 else if(t<95.047){back();shot(-1.23,1.531,-2.019,go(92.12,95,4.21,3.36),.126,.248)}
 else if(t<97.74){back();dog.root.visible=h.root.visible=false;shot(m.root.position.x-.596,1.995,m.root.position.z+.334,go(95,97.74,4.5,3.62),-.918,.193)}
 else if(t<99.49){back();shot(.647,.907,-1.467,3.306,-.13,.46)}
 else if(t<101.181){back();h.root.visible=false;focus(dog.tail,go(99.49,101.18,2.179,1.643),-.418,.169)}
 else if(t<104.02){back();focus(dog.skull,go(101.18,104,2.638,1.618),.737,.05)}
 else if(t<105.24){back();shot(-.917,1.404,-1.739,4.33,.344,.135)}
 else if(t<106.349){back();dog.root.visible=false;h.head.rotation.x=.286-.346*q(105.22,106.34);h.head.rotation.y=.66;onFace(h,2.08,.61,.075)}
 else if(t<108.38){h.root.visible=false;view([-4.618,2.07,-.765],[1.722,2.215,-1.853],26.75)}
 else if(t<111.81){onFace(m,go(108.38,111.81,2.78,1.651),-1.418,.07)}
 else {back();m.root.visible=false;focus(dog.skull,go(111.81,112.78,2.04,1.739),1.049,.103)}
}
st.start(t=>{
 h.head.visible=m.head.visible=true;dog.root.scale.setScalar(1);if(!thumb&&t>=112.8){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
 if(thumb){
 frame(43.13);frontStreet();dog.root.visible=true;yard.visible=true;h.root.visible=false;f.root.visible=true
 pose(f,.492,0,5.568,pi+.044,'happy')
 carry(f);dog.act(1,-.457,4.204,pi-.216,{angry:1,crouch:.44,bark:.92,earsUp:.77,pitch:-.131})
 dog.root.scale.setScalar(1.115);shot(.034,2.067,4.76,3.243,pi+.064,.021,28)
 }else frame(t)
 draw()
 const v=g.createRadialGradient(W*.5,H*.454,H*.148,W*.5,H*.451,H*.703)
 v.addColorStop(0,'#100e3b00');v.addColorStop(1,'rgba(12,9,35,'+(thumb?.34:.14+.32*S(28,46,t)+.18*S(101,112,t))+')')
 g.fillStyle=v;g.fillRect(0,0,W,H)
 if(!thumb)subtitle(t)
})
</script></body></html>
