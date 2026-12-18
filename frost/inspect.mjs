export function inspect({V,pt,xyz,project,W,H,shots,subs,update,posts,beams,envelope,entry,east,west,roof,hatch,span,pitch,panels,struts,rafters,walls,bedList,man,crop,guide,shed}){
 const total=Math.round(shots.at(-1)*30),errors={}
 const check=(key,ok,f)=>{if(!ok)errors[key]??=f??true}
 const near=(a,b)=>a.distanceTo(b)<1e-5
 check('frame',panels.length===10&&walls.length===10&&struts.length===12&&rafters.length===12)
 for(let k=0;k<12;k++){
 const x=k%2?6:0,y=-3+2*Math.floor(k/2),m=rafters[k]
 check('post',near(struts[k].position,pt(x,y,1.1)))
 check('joint',near(m.localToWorld(new V(0,-.5,0)),pt(x,y,2.2))&&near(m.localToWorld(new V(0,.5,0)),pt(3,y,3.5)))}
 for(const [x,y,d,inside] of bedList)if(inside)check('walkway',x>.45&&x<5.55&&Math.abs(x-3)>1.05&&d/2<5)
 check('titles',subs.at(-1)[2].includes('nhà kính')&&!subs.slice(0,-1).some(a=>a[2].includes('nhà kính')))
 let vent=0
 for(let f=0;f<total;f++){
 const {i,q}=update(f/30,true)
 check('wood',shed.visible===(i>=2),f)
 check('no reveal',i>=6||!posts.visible&&!beams.visible&&!envelope.visible,f)
 check('build',(!beams.visible||posts.visible)&&(!envelope.visible||beams.visible),f)
 check('harvest',crop[1].visible===(i>=11)&&crop[0].visible!==crop[1].visible,f)
 if(man.visible)check('ground',Math.abs(man.position.y)<.001,f)
 const a=hatch.rotation.z+pitch
 vent=Math.max(vent,a)
 check('vent',a>=-1e-6&&a<=.43634&&near(hatch.position,pt(3,2,3.5)),f)
 if(i!==9&&i!==10)check('closed',near(hatch.localToWorld(pt(span,0,0)),pt(6,2,2.2)),f)
 if(i===12){
 check('hero',roof.visible&&entry.visible&&east.visible&&west.visible&&entry.rotation.y===0,f)
 for(const y of [-3,7])for(const [x,z] of [[0,0],[0,2.2],[3,3.5],[6,0],[6,2.2]]){
 const [l,h]=project(...xyz(pt(x,y,z)));check('crop',l>.02*W&&l<.98*W&&h>.09*H&&h<.8*H,f)}}
 for(const j of [4,5,11,12]){
 const end=guide[j].path.getPoint(1)
 check('wind',j<6?end.z>.688:end.x>6,f)}
 }
 check('opening',vent>.4363)
 return {errors,total,ventDegrees:vent*180/Math.PI,roof:panels.length,posts:struts.length}
}
