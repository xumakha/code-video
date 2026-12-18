function update(t){
 const i=thumb?28:min(28,shots.findLastIndex(x=>x<=t)),u=thumb?.51:(t-shots[i])/(shots[i+1]-shots[i]),e=(a=0,b=1)=>S(a,b,u)
 const indoor=[4,5,10,11,12,13,14,15,16,17,18,22,23,25,27].includes(i),night=[0,2,3,19,20,21].includes(i),storm=i===24||i===26
 scene.visible=!indoor;lab.visible=indoor
 const bg=indoor?0x0e213a:night?0x213658:storm?0x6a93b5:0x9bdcfa
 world.background.setHex(bg);world.fog.color.setHex(bg);world.fog.near=indoor?21:12;world.fog.far=indoor?42:36
 sun.intensity=indoor?2.04:night?.43:storm?1.23:2.33
 fill.intensity=indoor?1.86:night?.82:storm?1.59:2.07
 sun.color.setHex(night?0x87baff:0xfff4d7)
 wheel.rotation.x=-t*.94;mill.visible=i>=1&&i<4
 dam.visible=i>=8;dam.scale.y=i===8?.012+.988*e(.13,.96):1
 lake.scale.y=1
 lake.position.y=i<9?0:i===9?4.77*e(.026,.944):i>=24?5.21:4.75
 house.visible=i>=19;cables.visible=i>=19;spill.visible=i>=26
 rain.visible=storm;rain.position.y=-t*6%6
 for(let a of streaks)a.position.z=(a.userData.offset+t*(a.parent===lake?.27:.86))%22.75
 for(let [j,a] of spray.entries()){
 let v=(j*.237+t*1.23)%1
 a.visible=i!==26||v<e(.08,.47)
 if(j<54){a.position.set(-2.46+(j%3)*1.02+.29*sin(j*2.15),5.23-5.16*v,1.24+1.77*v);a.rotation.x=1.22}
 else{a.position.set(-1.49+1.45*sin(j*2.21),.047+.38*sin(v*pi),3.01+v*1.83);a.rotation.x=.1}
 }
 for(let [j,a] of signal.entries()){
 let v=(j/17+.36*t)%1
 a.position.set(2.42+1.88*min(1,3*v),3.32-.35*sin(pi*(v*3%1)),3.39+v*10.29)
 a.visible=i===19||i===20
 }
 lights.forEach((m,k)=>m.color.setHex((i===2&&u>.47&&k<=1||i===3&&k<=1||i===20&&k<=u*16||i===21&&k<10-9*e(.22,.82)||i>=22&&k===0)?0xffda69:0x203d50))
 graph.visible=i===4||i===5
 for(let {bits,h} of examples)bits.forEach((m,j)=>{let v=(t*.99/Math.sqrt(h)+j/16)%1;m.position.set(.088*sin(j*9),h*(1-v*v),.231+.27*v);m.scale.y=.058+.121*v})
 const rig=[14,16,17,18,22,23,25].includes(i)
 section.visible=!graph.visible&&!rig
 intake.visible=i>=12;outlet.visible=i>=15;plant.visible=i>=14;shaft.visible=i>=16;gen.visible=i>=16&&i!==22&&i!==23&&i!==25;field.visible=i===17||i===18;wires.visible=i===18
 gate.position.y=3.77+.76*(i===12?e(.04,.24):1)
 for(let [j,a] of trace.entries()){
 let v=(j/trace.length+t*.435)%1;a.visible=i!==12||v<e(.18,.9)
 a.position.copy(route.getPointAt(v));a.position.z+=.371
 }
 for(let [j,a] of backflow.entries()){let v=(j/10+t*.713)%1;a.position.copy(tail.getPointAt(v));a.position.z+=.33}
 for(let [j,a] of jet.entries()){let v=(j/35+t*1.21)%1;a.visible=i===13||i===12&&u>.86;a.position.set(1.82+2.19*v,1.2-1.1*v*v+sin(j*9)*.106,.63+.17*cos(j*4))}
 const phase=-t*2.93,closed=i===23?e(.085,.51):i===22?.2:i===25?.02:.15
 shaft.rotation.y=rotor.rotation.y=magnet.rotation.y=field.rotation.y=phase
 shaft.scale.y=i===16?.14+.86*e(.01,.43):1
 gen.position.y=2.05*shaft.scale.y
 slats.forEach(a=>a.rotation.y=.98-.91*closed)
 for(let [j,o] of flow.entries()){
 let v=(j*.153+t*1.12)%1,angle=j*2.399+v*1.37,d=1.23-.98*v
 o.visible=j<46-closed*34;o.position.set(d*cos(angle),.044+sin(j*3)*.11-.55*S(.73,1,v),d*sin(angle));o.rotation.y=-angle
 }
 let pos,target,mm=35,span=0
 function shot(a,b,f=35,w=0){pos=a;target=b;mm=f;span=w}
 switch(i){
 case 0:shot([10,9-u*2,21-3*u],[3,0,9],29);break
 case 1:shot([2.43-u,2.76,10.24],[-2.57,1,7],30);break
 case 2:if(u<.5)shot([.44,1.75,9.4],[-1.93,1.04,7],32);else shot([8.23,4.3,11.44],[6.41,1.12,5.56],27);break
 case 3:shot([9.41+u,8+u*4,16+u*3],[6.17,.5,8.64],30);break
 case 4:case 5:shot([.66,2.66,8.45-u*.67],[0,1.98,0],35,5.35);break
 case 6:case 7:shot([2.34-3*u,5.4+1.94*u,11.76],[0,0,-.66],30);break
 case 8:case 9:shot([i===8?5.21:-4.61,9.11+2.74*u,14.32-1.53*u],[0,2.51,-1.42],30,13.56);break
 case 10:case 11:shot([1.63,3.8,12],[-.39,2.61,0],35,9.21-.71*u);break
 case 12:{let a=route.getPointAt(e(.18,.93));shot([a.x+.19,a.y+1,6.94],[a.x,a.y,.58],31);break}
 case 13:shot([2.32,2.67,7.11-u],[2.59,.99,.53],31);break
 case 14:shot([4.64,4.85-u,3.78],[1.84,1.21,.57],32);break
 case 15:case 27:shot([1.4,4.17,11.87],[i===15?1.17:.42,i===15?1.42:2.51,0],35,i===15?6.34:10.17);break
 case 16:shot([4.29,3.74,5.75-u],[1.84,2.19+u*.17,.57],31);break
 case 17:case 18:shot([2.57,7.26-u*.51,2.41],[1.84,3.23,.57],30);break
 case 19:shot([6.8+u*2,6,8.3+8.92*u],[3.58,1.87,3+9.01*u],28);break
 case 20:case 21:shot([10.8,10+u*2,19.34],[6.23,.55,9.61],30,8.87);break
 case 22:case 23:case 25:shot([2.15,5.77-.66*u,1.52],[1.84,1.21,.57],34);break
 case 24:shot([-4.24,10.46,12.67],[0,4,-1],29,12.24);break
 case 26:case 28:shot([4.17-3.21*u,9.71-u*1.7,14.86],[0,2.64,.39],29,thumb?10.83:12.31);break
 }
 if(i===27&&u>.52){scene.visible=true;lab.visible=false;shot([1.12,8.42,13.68],[0,2.68,.51],30,11.46)}
 view(pos,target,mm,span);draw()
 const shade=g.createLinearGradient(0,.59*H,0,H);shade.addColorStop(0,'#06102100');shade.addColorStop(1,'#051a35c9');g.fillStyle=shade;g.fillRect(0,H*.59,W,H*.41)
 const tag=(s,c='#ffce51')=>text(s,H*.204,H*.04,c,st.safe.w*.93)
 if(thumb){text('NƯỚC TẠO ĐIỆN',527,82,'#fff',746);text('THẾ NÀO?',652,113,'#ffcb37',735)}
 else{
 if(i===4||i===5)tag('CÙNG LƯỢNG NƯỚC')
 if(i===10||i===11){
 tag('CHÊNH LỆCH ĐỘ CAO')
 const [x,y]=project(-2.11,4.78,.62),[,yy]=project(-2.11,.13,.62)
 g.save();g.strokeStyle='#ffd94b';g.lineWidth=.006*H;g.beginPath();g.moveTo(x,y);g.lineTo(x,yy)
 for(let a of [y,yy]){g.moveTo(x-H*.022,a);g.lineTo(x+H*.022,a)}g.stroke();g.restore()}
 if(i===12)tag('ỐNG ÁP LỰC')
 if(i===14)tag('TUA-BIN')
 if(i===16||i===17)tag('MÁY PHÁT ĐIỆN')
 if(i===22||i===23)tag('CÁNH HƯỚNG NƯỚC')
 if(i===26)tag('TRÀN XẢ LŨ')
 if(i===27)tag(u>.52?'XẢ NƯỚC DƯ':'PHÁT ĐIỆN')
 if(i===28)tag('ĐẬP THỦY ĐIỆN')
 captions(t)}
}
st.start(update)
</script></body></html>
