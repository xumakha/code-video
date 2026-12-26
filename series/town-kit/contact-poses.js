// R6. Call after play() each frame. Targets are world positions.
// Props must be direct scene children. Grip is in the unscaled prop's coordinates.
export function contactPoses(T) {
 const V=(...args)=>new T.Vector3(...args)
 function reach(actor,side,target){
   const key=side+' Arm',joint=actor.joints[key]
   const dir=target.clone().sub(joint.getWorldPosition(V())).normalize()
   // Keep the outer face of the R6 block on the outside of the shoulder.
   dir.applyQuaternion(joint.parent.getWorldQuaternion(new T.Quaternion()).invert())
   const outward=side==='Right'?1:-1
   const pitch=Math.atan2(-dir.z,-dir.y)
   const spread=Math.max(-.63*T.MathUtils.smoothstep(-dir.z,.46,.86),outward*Math.asin(T.MathUtils.clamp(dir.x,-1,1)))
   joint.rotation.set(pitch,0,outward*spread,'XYZ')
   return actor.parts[key].localToWorld(V(0,-.78,0))
 }
 function hold(prop,hand,grip,angles,scale=1){
   prop.visible=true
   prop.scale.setScalar(scale)
   prop.rotation.set(...angles)
   prop.position.copy(hand).sub(V(...grip).multiplyScalar(scale).applyQuaternion(prop.quaternion))
   return prop
 }
 function guard(actor,weapon,progress){
   const a=Math.sin(Math.PI*progress)
   hinge(actor,.105*a,2)
   const q=actor.joints['Right Arm'].getWorldPosition(V())
   const hand=reach(actor,'Right',q.add(V(-.24,-.66+.55*a,.86)))
   reach(actor,'Left',actor.joints['Left Arm'].getWorldPosition(V()).add(V(.19,-.98,.19)))
   return hold(weapon,hand,[0,-.76,0],[.13,.05,.49-.29*a])
 }
 function hinge(actor,a,hip,legs=0){
   const j=actor.joints
   j.Torso.rotation.set(-a,0,0)
   j.Torso.position.set(0,hip+Math.cos(a)-3,-Math.sin(a))
   for(const side of ['Right','Left'])j[side+' Leg'].rotation.set(a-legs,0,0)
   j.Head.rotation.x+=a*.55
 }
 function plant(actor,h){
   const legs=Math.PI*.5*h
   const hip=2*Math.cos(legs)+.5*Math.sin(legs)
   hinge(actor,.84107*h,hip,legs)
   return ['Right','Left'].map(side=>{
     const q=actor.joints[side+' Arm'].getWorldPosition(V())
     return reach(actor,side,q.add(V(0,-1,.56*(1-h))))
   })
 }
 function strike(actor,target,extension){
   hinge(actor,.31*extension,2)
   const q=actor.joints['Right Arm'].getWorldPosition(V())
   const h=q.clone().add(V(.26,-.77,.42)).lerp(target,extension)
   reach(actor,'Left',actor.joints['Left Arm'].getWorldPosition(V()).add(V(-.1,-.9,-.4)))
   return reach(actor,'Right',h)
 }
 function press(actor,h){
   for(const side of ['Left','Right']){
     const q=actor.joints[side+' Arm'].getWorldPosition(V())
     reach(actor,side,q.add(V(side==='Left'?.77:-.77,-.85+1.5*h,.25)))
   }
 }
 function hammer(actor,h){
   const q=actor.joints['Right Arm'].getWorldPosition(V())
   return reach(actor,'Right',q.add(V(-.04,.23-.83*h,.78)))
 }
 function brace(actor,shield){
   const q=actor.joints['Left Arm'].getWorldPosition(V())
   const hand=reach(actor,'Left',q.add(V(.36,-.64,.86)))
   return hold(shield,hand,[0,.13,-.12],[0,.09,0],.78)
 }
 function bite(actor,bread,h){
   const head=actor.parts.Head.getWorldPosition(V())
   const hand=reach(actor,'Right',head.add(V(.04,-1.08+.94*h,.72)))
   return hold(bread,hand,[-.22,0,0],[0,0,.18+.22*h],.72)
 }
 return {reach,hold,guard,plant,strike,press,hammer,brace,bite}
}
