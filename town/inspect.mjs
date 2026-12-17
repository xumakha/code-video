export function audit({T,V,pt,update,world,home,shop,street,people,Minh,Mom,client,cake,parcel,card,plate,chair,door,note,shots,events,now}){
 const total=Math.round(shots.at(-1)*30),paths={},errors={},samples=[],anchors=[],minGap={}
 let tests=0,f=0
 const test=(id,value)=>{tests++;if(!value)errors[id]??=f}
 const close=(a,b)=>Math.abs(a-b)<.003
 const box=o=>{o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true)}
 const pos=o=>o.getWorldPosition(new V())
 const top=(root,p)=>new T.Raycaster(p,new V(0,-1,0)).intersectObject(root,true)[0]?.point.y
 update(0,true);world.updateMatrixWorld(true)
 test('axes',pt(1,2,3).equals(new V(1,3,-2)))
 for(const x of [-.41,.41])test('table',close(top(home,home.localToWorld(pt(x,-.325,.791))),.9))
 test('chair',close(top(chair,home.localToWorld(pt(-.79,.313,.575))),.58))
 test('counter',close(top(shop,shop.localToWorld(pt(.47,.12,.962))),1.10))
 for(const [i,actor,n] of [[0,'A',2],[1,'B',2],[3,'Minh',9],[3,'Mom',3],[6,'Pal',5],[18,'Mom',4],[19,'Minh',3]]){
 const e=events.find(e=>e.who===actor&&e.start>=shots[i]&&e.start<shots[i+1])
 test(actor+' speech '+i,e.ticks.length===n)
 for(const [j,s] of e.ticks.entries()){
 const value=t=>update(t,true).find(x=>x[0]===actor)?.[1]
 test(actor+' tick '+i+' '+j,value(s-.001)===e.initial-j&&value(s+.001)===e.initial-j-1)
 }}
 for(f=0;f<total;f++){
 const t=f/30,r=update(t,true),i=now.i
 samples.push(JSON.stringify(r))
 test('no early reveal',cake.visible===(i>=18))
 for(const a of people.filter(x=>x.root.visible)){
 const {id,count}=a
 const arr=paths[id]??=[]
 if(arr.at(-1)!==count)arr.push(count)
 test(id+' range',count>=0&&count<=100)
 test(id+' talk',!a.lipsOpen.visible||id==='Minh'||events.some(e=>e.who===id&&e.start<=t&&t<e.end))
 const anchor=r.find(x=>x[0]===id)
 if(anchor)test(id+' bounds '+i,anchor[2]>=6&&anchor[2]<=94&&anchor[3]>5&&anchor[3]<66)
 if(i===8||i===10||i>=12&&i<=18||i===20)if(a===Mom)test('mother visible '+i,!!anchor)
 if(i===8&&a===Minh)test('glass',pos(a.root).x<5.6)
 if(f%5===0){
 const root=pos(a.root)
 for(const leg of a.legs){
 const shoe=box(leg.sole)
 test(id+' feet '+i,shoe.min.y>=root.y-.002&&shoe.min.y<=root.y+.079)
 }}
 }
 if(cake.visible)test('cake on table',close(box(cake).min.y,.9))
 if(parcel.visible)test('box supported',box(parcel).min.y>=.897)
 if(plate.visible)test('dish supported',box(plate).min.y>=.897)
 if(i===7)test('card',card.visible&&card.parent===Minh.arms[1].lower)
 if(i===10)test('paper',box(note).min.y>=1.097)
 if(r.length>1){
 const gap=Math.abs(r[0][2]-r[1][2])
 minGap[i]=Math.min(minGap[i]??100,gap)
 test('labels '+i,gap>=15||Math.abs(r[0][3]-r[1][3])>8)
 }
 }
 for(f=total-1;f>=0;f-=3)test('seek',JSON.stringify(update(f/30,true))===samples[f])
 return {total,tests,paths,minGap,errors}}
