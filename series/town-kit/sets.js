import * as T from 'three'
import {street, clinic, ground} from './index.js'

// The actor origin is the middle of the open foreground. Cameras look down -Z.
export async function townSet(lib, rig, world, name) {
  const group = new T.Group()
  const add = async (key,x,z,scale=.44,turn=0) => {
    const object = await lib.model(group,key,scale)
    object.position.set(x,0,z)
    object.rotation.y=turn
    return object
  }
  const box = (color,x,y,z,w,h,d) => {
    const b=rig.box(group,color,x,y,z,w,h,d)
    b.receiveShadow=true
    return b
  }
  if (name==='street') {
    await street(rig,group)
    box(await ground('concrete',32,12,4),0,-.1,8,32,.2,12)
    await Promise.all([
      add('Small House',1,-14,.38,Math.PI),
      add('StreetLamp_A',-3.6,-1.75,.26),
      add('MailBox',2.95,-1.5,.34,-.6),
      add('Flower Bush',-2.3,-1.64,.17),
      add('Flower Bush',2.1,-1.46,.16),
      add('Picket fence',-3.8,-9.9,.4),
      add('Picket fence',5.5,-9.9,.39),
      add('Bush',-5.8,-10.8,.68),
      add('Bush',5.2,-11,.6)
    ])
  } else if (name==='school' || name==='clinic') {
    const school=name==='school'
    box(await ground('concrete',14,16,5),0,-.06,1,14,.12,16)
    box(school?'ffe1a8':'e3f2ea',0,3,-6,14,6,.18)
    box(school?'b37648':'67afa7',0,.68,-5.88,14,1.36,.1)
    for(const x of [-5,5]){
      box('edfcff',x,3.4,-5.84,2,3,.12)
      box('b0dfe9',x,3.4,-5.74,1.84,2.84,.08)
      box('ffffff',x,3.4,-5.68,.1,3,.06)
      box('ffffff',x,3.4,-5.68,2,.1,.06)
    }
    if(school){
      box('844f30',0,3.12,-5.73,6,2.85,.25)
      box('1f574a',0,3.12,-5.57,5.78,2.63,.09)
      box('f8eaac',1.8,1.89,-5.43,.4,.06,.1)
      await add('Bookshelf',-3.7,-4.6,.38,Math.PI)
      for(const x of [-2.4,0,2.4]){
        for(const z of [-2.1,-4.1])await add('School Chair and Desk',x,z,.41,Math.PI)
      }
    } else {
      clinic(rig,group).room.position.set(.35,0,-3.4)
      for(const [w,h] of [[.48,1.5],[1.5,.48]]) box('169d90',0,3.35,-5.8,w,h,.12)
    }
  } else throw RangeError(name)
  world.add(group)
  return group
}
