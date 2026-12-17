export function inspect({T,V,pt,nodes,links,allowed_intersection,mark,W,H,site,world,rig,man,update,
   floors,modules,slab,shots,hookHeight,mastBase,step,cords,wheels,stopper,little,
   storage,head,arms,wire,smallHook,demoCord,demoCargo}){
 const {tower,foundation,terrain,slew_pivot,jib,counter_jib,counterweight,trolley,cable,hook,load,building,delivery_pad}=nodes
 const total=Math.round(shots.at(-1)*30), errors={}, phases=[], samples={}, up=new V(0,1,0),down=new V(0,-1,0)
 let f=0,rays=0,tests=0,maxGripDist=0,closest=Infinity
 function expect(label,ok){tests++;if(!ok){if(!errors[label])errors[label]={first:f,n:0};errors[label].n++}}
 const pos=a=>a.getWorldPosition(new V()),eq=(a,b)=>Math.abs(a-b)<.0001, near=(a,b)=>a.distanceTo(b)<.0001
 const cast=(root,xyz,dir=down,dist=100)=>{
   rays++
   const ray=new T.Raycaster(xyz,dir,0,dist)
   return ray.intersectObject(root,true)[0]?.point.y
 }
 expect('axis',near(pt(1,2,3),new V(1,3,-2)))
 expect('graph',tower.parent===site&&slew_pivot.parent===tower&&jib.parent===slew_pivot&&counter_jib.parent===slew_pivot&&counterweight.parent===counter_jib&&trolley.parent===jib&&delivery_pad.parent===building)
 const phasesWanted='idle align_pickup descend_empty attach lift translate stop lower contact detach retract'
 const start=init=>{const x=update(init,true);world.updateMatrixWorld(true);return x}
 start(0)
 for(const k of [-1,1])for(const j of [-1,1]){
   expect('foundation corner',eq(cast(foundation,pt(-7+1.5*k,5+1.5*j,1)),.30))
   for(const a of [0,1,2,3,4])expect('floor '+a,eq(cast(floors[a].slab,pt(7+4.36*k,5+2.5*j,3*a+3.4)),3*a+3))
   for(const [i,m] of modules.entries()){
     expect('tower foot contact',eq(cast(m,pt(-7+k*.754,5+j*.754,mastBase+i*step-.2),up),mastBase+i*step))
   }
 }
 for(const a of [-.6,-.2,.2,.6]){
   const p=pt(-11.15+a,5,19.45)
   expect('rear support',eq(cast(counterweight,p.clone().setY(19.74)),19.585)&&eq(cast(counter_jib,p,up),19.585))
 }
 const checkWire=(cord,a,b)=>{
   const endpoint=s=>cord.localToWorld(new V(0,s*.5,0))
   return near(endpoint(-1),a)&&near(endpoint(1),b)&&cord.scale.y>.001
 }
 for(f=0;f<total;f++){
   const m=update(f/30,true),{r,q,phase,attached,hY,i,top}=m
   const a=pos(load),p=pos(hook)
   if(phases.at(-1)!==phase)phases.push(phase)
   if(!samples[i])samples[i]={f,phase}
   expect('fixed tower',near(pos(tower),pt(-7,5,0))&&near(pos(slew_pivot),pt(-7,5,19)))
   expect('horizontal travel',r>=2&&r<=13.501&&eq(pos(trolley).x,r-7))
   expect('no lift through ground or roof',a.y>=-1e-6&&(a.x<1.3||a.y>=12-1e-6))
   if(attached)expect('load seated on hook',load.parent===hook&&near(a,p.clone().add(new V(0,-hookHeight,0))))
   if(q<13.91)expect('ground',near(a,pt(-1.5,5,0)))
   if(q>=16.77)expect('delivered',near(a,pt(6.5,5,12)))
   if(q>=16.9)expect('released',load.parent===site)
   if(phase==='translate'||phase==='stop')expect('lift before translation',eq(a.y,14))
   if(phase==='lower'||phase==='contact')expect('aligned before landing',eq(a.x,6.5))
   if(i===12)expect('drum cable',checkWire(wire,pt(.619,-.341,1.65),smallHook.position.clone().add(new V(0,.8,0))))
   if(i===8)expect('prototype cable',checkWire(demoCord,pt(-4.79,5,18.836),pos(demoCargo).add(new V(0,.842,0))))
   if(i===3||i===4){
     expect('rope length',eq(cords[0].scale.y+cords[1].scale.y,4.96-.641-1.245))
     expect('trial load',pos(little).y>=0&&eq(pos(little).y+pos(stopper).y,1.245))
     for(const {lower} of arms){
       const hand=lower.localToWorld(new V(0,-.282,0))
       maxGripDist=Math.max(maxGripDist,Math.hypot(hand.x+1.632,hand.z-2))
     }
   }
   if(trolley.visible){
     expect('cable',checkWire(cable,top,p.clone().add(new V(0,.799,0)))&&eq(p.x,top.x)&&eq(p.z,top.z))
     if(i===13)for(const dy of [0,.8]){
       const [x,y]=mark(-1.5,5,hY+dy);expect('hook visible',x>0&&y>0&&x<W&&y<H)
     }
     if(f%5===0||phase==='translate'){
       trolley.updateMatrixWorld(true)
       for(const wheel of wheels){
         const c=pos(wheel)
         const rail=cast(jib,c.clone().add(new V(0,.116,0)),up,.12)
         expect('rail contact',eq(rail,c.y+.135))
       }
     }
   }
   if(man.visible){
     const foot=pos(man)
     expect('standing',eq(foot.y,i<3?9:0))
     if(f%10===0){
       for(const x of [-.14,.14]){
         const check=man.localToWorld(new V(x,.06,0))
         expect('feet supported',eq(cast(i<3?floors[2].slab:terrain,check,down,.08),foot.y))
       }
     }
     if(attached)expect('clear of load',Math.hypot(a.x-foot.x,a.z-foot.z)>2)
   }
   if(q>=13.85&&q<=17.9){
     const bb=new T.Box3().setFromObject(load,true)
     expect('base mesh',eq(bb.min.y,a.y))
     const checked=floors.flatMap(b=>[b.slab,b.wall,b.railing]).filter(x=>x.visible)
     for(const dx of [-.697,0,.697])for(const dz of [-.537,0,.537]){
       const topPoint=new V(a.x+dx,a.y+.004,a.z+dz)
       const padLevel=cast(slab,topPoint.clone().setY(15))
       if(q>=16.07)expect('receiving slab',eq(padLevel,12))
       const z=bb.max.y-a.y-.008
       if(a.x>1.20)for(const part of checked){
         if(cast(part,topPoint,up,z)!=null || cast(part,topPoint.clone().addScaledVector(up,z),down,z)!=null)expect('structural clearance',false)
       }
       if(a.x<1.20)expect('yard clearance',cast(storage,topPoint,up,z)==null)
       if(phase==='translate'&&Number.isFinite(padLevel))closest=Math.min(closest,a.y-padLevel)
     }
   }
   if(i===19)for(const p of [[-9,3,0],[-9,7,0],[-5,3,0],[-5,7,0],[-7,5,23.7],[-12.02,5.8,21],[10,4.5,21],[10,5.5,21]]){
     const [x,y]=mark(...p)
     expect('hero composition',x>0&&x<W&&y>0&&y<H)
   }
 }
 expect('phase order',phases.join(' ')===phasesWanted)
 return {total,tests,rays,phases,closest,maxGripDist,errors,entities:Object.keys(nodes),allowed_intersection}
}
