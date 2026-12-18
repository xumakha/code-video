let t,i,u
function update(time){
 t=time;i=thumb?27:min(34,shots.findLastIndex(n=>n<=time));u=thumb?.54:(t-shots[i])/(shots[i+1]-shots[i]);let q=i+u
 const e=(a=0,b=1)=>S(a,b,u),walk=sin(t*11)
 const start=i<=3,tech=i>=4&&i<=29,zoom=i>=13&&i<=16,full=i>=28||thumb
 room.visible=!tech&&!thumb;shop.visible=i>=30;deco.visible=i>=30;floors.visible=i>=30
 grid.visible=!room.visible;bakery.visible=i===0
 ordinary.visible=i===1||i===2||i===3||i===32;ordinary.position.z=i===32?2.2:0
 ribbon.visible=i>=4&&i<=7;upway.visible=i>=8&&!zoom;downway.visible=i>=33
 cart.visible=i>=5&&i<=7||i===11||i===12||i>=17&&i<=24||thumb
 trim.visible=full&&!thumb;rail.visible=full;comb.visible=full
 drive.visible=i>=9;tracks.forEach(o=>o.visible=i>=12)
 exploded.visible=zoom;sample.visible=true
 for(let p of people)p.root.visible=false
 tray.visible=i===1||i===31
 world.background.setHex(room.visible?0xf4d9b3:0x122a42);world.fog.color.copy(world.background);world.fog.near=20;world.fog.far=42
 sun.intensity=2.19;fill.intensity=1.94
 let target=[0,1.43,0],pos=[0,1.67,5],mm=35
 const shot=(x,y,z,d,side=.01,h=.29,f=35)=>{target=[x,y,z];pos=[x+side,y+h,z+d];mm=f}
 let s=t*.58
 if(i===9)s=u*3.2
 if(i===11||i===12)s=.88+4.83*(q-11)/2
 if(i>=17&&i<=19)s=D*.32+(.84-.32)*D*(q-17)/3
 if(i===20||i===21)s=.72*D+.52*(q-20)
 if(i>=22&&i<25)s=L(.68*D,D+.22,(q-22)/3)
 if(i===25)s=D+.22+u*(pi*R-.22)
 if(i===26)s=D+pi*R+u*.52
 if(i===27)s=D+pi*R+.52+(loop-D-pi*R+.95-.52)*u
 if(i>=30)s=.83+(t-shots[30])*.54
 if(thumb)s=D*.55
 const coords=list(N,j=>path(s-j*pitch))
 mainSteps(coords.slice(1));heroStep([coords[0]])
 downSteps(i>=33?list(N,j=>path(-s+j*pitch)):[])
 gearsets.forEach(a=>a.rotation.z=-s/R)
 let [bx,by]=line(mod(s+1,D))
 tab.visible=rail.visible;tab.position.set(bx,by,0)
 let [x,y,a]=coords[0]
 cart.position.set(x,y+.015,.04);cart.rotation.z=0;cart.scale.setScalar(.93)
 tires.forEach(p=>p.rotation.z=0)
 bars.forEach((p,k)=>p.position.x=mod(t*.85+k*beltLength/bars.length,beltLength)-beltLength/2)
 exploded.rotation.set(0,0,0);exploded.scale.setScalar(1);exploded.position.set(0,1.5,0)
 sample.rotation.z=0
 if(i===0){
 person(chef,0,0,-.84,0,0,2,.28*sin(3*t));chef.arms[1].upper.rotation.z=1.87+.26*sin(9*t)
 shot(0,1.27,-.23,4.05-1.16*u,.72-u,.55)
 }else if(i===1){
 let n=u<.46?14-14*e(0,.46):14*e(.46,1),x=(n-7)*.36,y=.2*(Math.floor(n+.5)+1)
 tray.visible=u>=.46;person(chef,x,y,0,u<.46?-1.57:1.57,walk,1)
 shot(x,y+.84,0,5.11,-1.39,.88)
 }else if(i===2||i===3){
 person(chef,-2.97,0,.14,.37,0,i===2?0:2,.66*e(.12,.45))
 chef.head.rotation.x=i===2?.27:-.2
 if(i===3)chef.arms[1].upper.rotation.set(-1.71,0,.81*e(.07,.4))
 shot(-2.76,1.13,.16,i===2?3.02-.63*u:3.5+.74*u,1.18,.18)
 }else if(i<=7){
 const v=i===5?-.46+.39*u:i===6?-.07-1.45*e():-1.52-.97*e()
 cart.position.set(v*cos(A)-.008,1.512+v*sin(A),0);cart.rotation.z=A;tires.forEach(p=>p.rotation.z=-(v+.46)/.076)
 if(i===4)shot(0,1.41,0,8.96-1.67*u,-3.03,1.89,30)
 else shot(cart.position.x,cart.position.y+.19,.06,i===7?1.57:2.02+.62*u,.33,.57)
 }else if(zoom){
 const lean=i===13?-.09:i===14?.16:.02
 exploded.rotation.y=lean
 if(i===16){exploded.position.x=-.72+1.44*u;exploded.position.y=1.5+exploded.position.x*.577}
 shot(exploded.position.x,exploded.position.y-.12,.35,i===13?2.95-1.37*u:i===15?1.46:1.97,i===13?.82-.61*u:.18,.32)
 }else if(i===8||i===9){
 shot(0,1.41,0,i===8?4.22+.65*u:8.3-2.15*u,i===8?-.91:-3.51,1.72)
 }else if(i===10){
 shot(X,rise-R,0,3.87-.61*u,-1.75,.79)
 }else if(i===11||i===12||i===17||i===18){
 shot(x,y+.14,.18,i===11?3.39:i===12?2.43:i===17?2.96:2.16,i===17?.04:.74,.52)
 }else if(i===19||i===20||i===21){
 shot(i===19?x:X-.27,i===19?y+.02:rise-.38,0,i===19?3.21:4.56+.73*u,.57,.28)
 }else if(i===22||i===23||i===24){
 let run=i===24?1.49*e(.04,.95):0
 cart.position.set(min(X-.81,x)+run,y+.021,0)
 if(i===24){cart.position.y=rise+.021;tires.forEach(p=>p.rotation.z=-run/.076)}
 shot(i===24?X-.21:x,y-.14,.22,i===24?3.72:3.16,.52,.68)
 }else if(i===25||i===26||i===27){
 shot(x,y,0,i===27?4.72+.82*sin(pi*u):3.16,i===25?.34:-.29,.13)
 }else if(i===28){
 shot(bx,by+.62,0,3.53,.87,.95)
 }else if(i===29){
 shot(X-.52,rise+.04,.01,1.46,-.98,1.53)
 }else if(i===30){
 let f=e(.36,.94)
 shot(L(-X+.28,-X+1.51,f),.21+.65*f,.69,1.18+4.17*f,-.42-1.65*f,.49+.69*f)
 }else{
 for(let [j,o] of [chef,...guest].entries()){
 let d=s-j*pitch*3
 if(i===32&&j===0){let h=14*(1-e(.03,.97));person(chef,(h-7)*.36,.2*(Math.floor(h+.5)+1),2.2,-1.57,walk,0);continue}
 if(i>=33&&j===0)continue
 if(i>=33)d=mod(s-j*pitch*3,D-1.82)+.91
 if(d<.62||d>D-.46)continue
 let [xx,yy]=line(d);person(o,xx,yy+.014,0,1.57,0,2,-.2)
 if(j>0)o.arms[0].upper.rotation.z=-.67
 }
 if(i===31){
 let [xx,yy]=line(min(s,D));shot(xx,yy+.86,0,4.67,2.71,1.25)
 }else if(i===32){
 let p=chef.root.position;shot(p.x,p.y+.91,p.z,4.39,-1.48,1.03)
 }else{
 let d=D-mod(s*1.02,D-2)-1
 let [xx,yy]=line(d);person(chef,xx,yy+.014,1.85,-1.57,0,2,.24)
 if(i===33)shot(0,1.95,.91,8.5,-6.5,3.88,29)
 else shot(0,1.98,.91,8.12,-8.28+1.24*u,4.67,30)
 }}
 if(thumb){cart.visible=false;trim.visible=false;rail.visible=false;comb.visible=false;person(chef,x,y+.014,0,1.14,0,3,.21);shot(x,y+.61,0,4.87,.86,.98)}
 view(pos,target,mm);draw()
 const gradient=g.createLinearGradient(0,H*.61,0,H);gradient.addColorStop(0,'#05122700');gradient.addColorStop(1,'#0515299a');g.fillStyle=gradient;g.fillRect(0,H*.61,W,H*.39)
 if(thumb){text('BẬC THANG',540,98,'#fff',740);text('ĐI ĐÂU?!',675,119,'#ffcc20',740)}
 else{
 const tag=(s,c='#ffcc31')=>text(s,H*.204,H*.041,c,W*.78)
 if(i===6)tag(u<.5?'BĂNG ↗':'XE ↙')
 if(i===14||i===15){tag(u<.48?'RAY KÉO':'RAY DẪN HƯỚNG',u<.48?'#ff805a':'#58eaff')}
 if(i===26)tag('NHỚ BẬC NÀY!')
 if(i===34)tag('THANG CUỐN')
 captions(t)
 }
}
st.start(update)
</script></body></html>
