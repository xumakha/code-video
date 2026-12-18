export function inspect({shots,events,hits,update,leaves,people,wheels,stations,glass,palms,below,guide,plan,meter,stage,well}){
 const total=Math.round(shots.at(-1)*30),errors={}
 const check=(k,ok,f=0)=>{if(!ok)errors[k]??=f}
 let opened=0,first,contact=0
 for(let f=0;f<total;f++){
 const {i,q,open,crank}=update(f/30,true)
 if(!first&&open>0)first=f
 check('continuity',open>=opened&&open<=1&&Number.isFinite(open),f)
 opened=open
 check('tracks',Math.abs(leaves[1].position.x-leaves[0].position.x-8-16*open)<1e-5,f)
 check('roof',leaves.every(a=>a.position.z===0&&a.position.y===-.797),f)
 check('fixed',stage.position.z===-9&&well.position.z===9&&well.position.x===-11,f)
 for(const a of people)if(a.root.visible){
 const p=a.root.position
 check('clearance_'+a.id,p.y< -1.6||Math.abs(p.z)>6.32||Math.abs(p.x)>8.32,f)}
 if(i<3)check('hook',!below.visible,f)
 if(i===3){
 contact++
 check('glass',palms[0].position.y+.047<=glass.position.y-.0244&&palms[1].position.y-.047>=glass.position.y+.0244,f)}
 if(i<22)check('no spoiler',!guide.visible&&!stations.visible,f)
 check('sync',wheels.every(a=>a.rotation.z===crank),f)
 if(i===12)check('dial',meter.filter(m=>m.visible).length===60,f)
 }
 check('end',events.length===30&&opened===1&&events.at(-1).who==='Linh'&&shots.at(-1)-events.at(-1).end>=1.49&&total<=5250)
 check('knocks',hits.every(a=>Math.abs(a[2]-a[0]-.772)<1e-6&&Math.abs(a[1]-a[0]-.31)<1e-6))
 return {total,errors,first,contact,travel:8*opened,lines:events.length}
}
