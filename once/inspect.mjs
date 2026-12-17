export function inspect({update,shots,events,people,cart,crack,block,shutter,tokenN,tokenH,tokenA,grey,mint,music,bird,wheels,point,site}){
 const total=Math.round(shots.at(-1)*30),errors={},seen=[]
 let exchanges=0,was=false,firstBird=null,footGap=0,wheelGap=0
 for(let f=0;f<total;f++){
  const t=f/30,m=update(t,true),{i,q,used,door,broken,move}=m
  function check(k,v){if(!v)errors[k]??=f}
  if(i!==seen.at(-1))seen.push(i)
  check('Hoa',!tokenH.visible||tokenH.paint.color.getHex()===grey)
  check('Nam',!tokenN.visible||tokenN.paint.color.getHex()===(used?grey:mint))
  check('guest',!tokenA.visible||tokenA.paint.color.getHex()===(q>.804?grey:mint))
  if(used!==was){
   exchanges++;check('repair',door>.999&&i===16&&shutter.every(a=>a.visible)&&tokenN.visible&&tokenN.position.z< -2.77)
   was=used}
  if(i===16||i===17||i===15){
   check('cart in doorway',Math.abs(cart.position.x)+.535<.95&&-cart.position.z+.83<5.2)
   if(door>.02)check('shutter',-cart.position.z-1.15>2.86)
   if(door>.01)for(const a of people)if(a.root.visible)check('clearance '+a.id,-a.root.position.z<2.59)}
  if(cart.visible){
   check('broken wheel',broken===crack.visible&&block.visible===(i<15))
   for(const {spin,knuckle} of wheels){
    check('roll',Math.abs(spin.rotation.z*.275-move)<.0001)
    const h=point(knuckle,0,0,0).y-.03-.245*Math.cos(knuckle.rotation.z)
    wheelGap=Math.max(wheelGap,Math.abs(h))
    check('wheel height',Math.abs(h)<.004)}
  }
  if(music.visible&&bird.visible&&bird.rotation.y!==0){
   firstBird??=t
   check('bird',t>events[32].end&&i>=22)}
  for(const a of people)if(a.root.visible){
   const h=Math.min(...a.legs.map(({sole})=>point(sole,0,0,0).y))
   footGap=Math.max(footGap,Math.abs(h))
   check('ground '+a.id,Math.abs(h)<.006)}
  if(i===25)check('end',tokenN.visible&&used&&bird.visible&&music.visible)
 }
 if(exchanges!==1||seen.length!==26||total>5250||!firstBird)errors.sequence=true
 return {total,errors,shots:seen.length,exchanges,firstBird,wheelGap,footGap}
}
