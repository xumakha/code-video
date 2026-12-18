 const reading=j===2||j===3||j===4||j===33,waterTest=j>=16&&j<=19
 study.visible=reading;demo.visible=waterTest
 if(reading||waterTest)scene.visible=lab.visible=false
 if(reading||j===1){
 let lum=j===1?.24:j===2?1-.94*e(.21,.81):j===33?1:.061
 let lean=j===2?.099*e(.36,.99):j===3?.099+.293*e(.02,.66):j===33?.14-.12*e(.08,.48):.392-.37*e(.025,.52)
 lights.forEach((m,k)=>m.color.setHex(j===2&&u<k*.13?0x152341:0xffc957))
 bulbMat.color.setRGB(lum,.77*lum,.36*lum)
 lamp.intensity=lum*.96
 if(reading){
 fill.intensity=.69;sun.intensity=.37
 student.trunk.rotation.x=lean;student.head.rotation.x=j===4?-.14*e()+.24*(1-e()):.291+.074*sin(3*t)
 student.head.rotation.y=j===4?-.88*e(.1,.65):.075*sin(2*t)
 student.eyes.forEach((o,k)=>{o.scale.y=cos(t*3.21)>.991?.13:1;student.brows[k].rotation.z=(k?1:-1)*(j===33?.06:-.24)})
 student.smiles.forEach((m,k)=>m.visible=k===(j===33?2:0));student.lipsOpen.visible=false
 for(let k of [0,1])reach(student,k,new V(.15+(k?1:-1)*.408,.927,.206))
 shot([j===3?.92:.57,1.71,2.82-.342*u],[-.094,1.115,.187],32)
 if(j===4)shot([-.51,1.52,2.23],[.051,1.226,-.011],31)
 }
 }
 if(j===0)shot([10.01-u,8.62,18.8-1.56*u],[3.78,.5,9],29)
 if(j===1){lights.forEach((m,k)=>m.color.setHex(0x946838));shot([5.76,4.61,13.24],[6.47,1.03,8.42],31,6.4)}
 twig.visible=j<10
 twig.rotation.x=-1.19*t+.61*sin(1.98*t)
 if(j===5||j===8||j===9)shot([1.69+u,3.7,13.68],[.05,.27,7.4],31,j===8?7.63:0)
 if(j===6||j===7)shot([2.46-u,1.66,10.41],[.34,.11,7.96],30)
 mill.visible=j>=10&&j<=15
 if(j===10){
 let v=.17+.83*e(.03,.54);mill.scale.setScalar(v)
 mill.position.y=1.11+1.13*(1-e(.54,.92))
 shot([1.71-u,3.56,11.72],[-2.39,1.03,7],30)
 }else{mill.scale.setScalar(1);mill.position.y=1.1}
 if(j===11)shot([1.67,1.01+u,8.79],[-1.91,.89,7],30)
 wheel.rotation.x=-(t-shots[10])*.91+(j===15?.69*(t-shots[15])*e(0,.82):0)
 board.visible=j>=12&&j<=15
 if(board.visible){
 let n=j<14?1:j===14?1+Math.floor(3.99*e(.09,.88)):4
 let v=j===12?.023:j===13?.07+.93*e(.01,.23):j===14?1-.86*e(.17,.93):.135
 lamps.forEach(({p,m},k)=>{p.visible=k<n;m.color.setRGB(v,.68*v,.13*v)})
 if(j===12)shot([-.16-2.79*u,2.23,11.14],[-2.51-1.54*u,1.046,7.74],30)
 else if(j===15)shot([-.69,2.65,12.93],[-3.34,1.06,7.55],30,5.4)
 else shot([-3.73,1.8,11.13],[-4.51,.99,8.42],30,2.66)
 }
 if(waterTest){
 const high=j>=17,h=high?3.63:2.34
 const start=shots[high?17:16],duration=shots[high?18:17]-start,sec=t-start
 const tip=S(.12,.33,sec/duration),delay=high?.71:.39,pour=1.53,dt=sec-.25*duration-delay
 jug.rotation.z=1.55*tip;jug.position.set(.98,h+.19,0);jug.visible=j<=17
 contents.visible=sec<.27*duration+pour
 contents.position.y=.19-.39*S(0,pour,sec-.25*duration)
 for(let [k,o] of pouring.entries()){
 let v=(sec-.25*duration-k*pour/36)/delay
 o.visible=v>=0&&v<1.13
 o.position.set(.714-.107*v+.028*sin(k*7),h-.13-(h-1.33)*v*v,.06*cos(k*4))
 }
 let elapsed=max(0,dt),accel=high?3.68:1.32
 let w=min(elapsed,pour)
 testWheel.rotation.z=-accel*(w*w*.5+max(0,elapsed-pour)*pour)
 if(j===19){testWheel.rotation.z=-accel*(w*w*.5+max(0,elapsed-pour)*pour)}
 marker.forEach((o,k)=>{o.visible=j===19&&k<16*e(.025,.48);o.position.set(-1.16,1.4+k*.159,.06)})
 shot([.64,2.38,6.82],[.042,2.02,0],34,3.62)
 if(j===18)shot([1.75,1.63,4.11],[0,1.09,0],32)
 }
 if(j===20||j===21||j===22){
 shot([j===20?-3.3:2.1,3.23+u*1.33,11.29-u*2.3],[0,.66,-.67],30)
 if(j===22)shot([4.22,6.98+u*2.54,13.2],[0,1,-.6],32,10.98)
 }
 if(j===25||j===26)shot([.03,3.73,12],[-.33,2.34,0],35,j===25?9.46-.62*u:8.81-1.75*u)
 if(j===27){jet.forEach(a=>a.visible=false);trace.forEach(a=>a.visible=false);gate.position.y=3.77;shot([.04,4.52,11.22],[-.68,2.28,.21],34,8.26-1.51*u)}
 if(j===28){
 let v=.08+.92*e(.04,.38);plant.scale.setScalar(v);flow.forEach(a=>a.visible=false);rotor.rotation.y=.26*u
 }else plant.scale.setScalar(1)
 if(j===29){
 let v=e(.025,.78)
 gate.position.y=3.77+.76*e(.01,.15)
 trace.forEach((a,k)=>a.visible=(k/trace.length+t*.435)%1<min(1,v*1.6))
 backflow.forEach((a,k)=>a.visible=(k/10+t*.713)%1<max(0,(v-.6)*2.5))
 rotor.rotation.y=-max(0,u-.39)*10
 shot([.79,3.67,10.42],[.64,1.86,.3],33,8.32)
 }
 if(j===30)shot([4.16,4.92,5.57],[1.84,2.33,.57],32)
 if(j===32)lights.forEach((m,k)=>m.color.setHex(k<=e(0,.89)*9?0xffda69:0x243754))
 if(j===34){lake.position.y=4.75;lights.forEach(m=>m.color.setHex(0xffda69));shot([3.54-u*2.8,10.02,16.24],[0,2.22,1.87],30,12.51)}

