import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Group} from 'three'
import {installAerialDepth} from './depth.js'
const scene=new Scene(), camera=new PerspectiveCamera(44,.5625,.06,750), ground=new Group()
scene.add(ground)
installAerialDepth(scene,camera,ground)
const initial=camera.projectionMatrix.clone()
function renderAt(y,visible=true){
 ground.visible=visible
 camera.position.y=y
 camera.updateMatrixWorld()
 scene.onBeforeRender(null,scene,camera,null)
 return camera.near
}
for(const y of [166,432,60,20,100]){
 const near=renderAt(y)
 const distance=y*2
 // Check 24-bit depth resolution for road markings separated by 1 cm.
 assert.ok(distance**2*(1/near-1/camera.far)/2**24 < .01)
 assert.ok(!camera.projectionMatrix.equals(initial))
 assert.equal(renderAt(100,false),.06)
 assert.equal(renderAt(1.7),.06)
 assert.ok(camera.projectionMatrix.equals(initial))
}
