// Episode cameras can move again after map.view(). Use the final pose before
// Three.js builds the frustum. Keep the original near plane for interiors.
export function installAerialDepth(scene,camera,exterior){
 const base=camera.near
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,world,active,target){
  previous?.call(this,renderer,world,active,target)
  if(active!==camera || !active.isPerspectiveCamera)return
  const height=active.matrixWorld.elements[13]-exterior.matrixWorld.elements[13]
  const near=exterior.visible ? Math.max(base,Math.min(12,(height-5)*.1,active.far*.1)) : base
  if(near!==active.near){
   active.near=near
   active.updateProjectionMatrix()
  }
 }
}
