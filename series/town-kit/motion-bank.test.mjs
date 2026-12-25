import test from 'node:test'
import assert from 'node:assert/strict'
import {motions,compileMotion,ensemble,groupNames,pairs} from './motion-bank.js'

test('100 unique motions, finite R6 transforms, exact loop seams and 60 Hz keys',()=>{
 const keys=Object.keys(motions)
 assert.equal(keys.length,100)
 const signatures=new Set()
 for(const id of keys){
  const clip=compileMotion(id)
  assert.equal(Object.keys(clip.tracks).length,6)
  assert.ok(clip.times.length>=clip.duration*60)
  assert.equal(clip.times[0],0)
  assert.ok(Math.abs(clip.times.at(-1)-clip.duration)<1e-8)
  for(const track of Object.values(clip.tracks)){
   assert.equal(track.length,clip.times.length)
   for(const {q,p} of track){
    assert.ok(Number.isFinite(p.length())&&Math.abs(q.length()-1)<1e-7,id)
   }
   assert.ok(track[0].p.distanceTo(track.at(-1).p)<1e-6,id)
   assert.ok(track[0].q.angleTo(track.at(-1).q)<1e-6,id)
  }
  signatures.add(JSON.stringify(motions[id].frames))
 }
 assert.equal(signatures.size,100)
 for(const [,a,b] of Object.values(pairs)){
  assert.ok(motions['v_'+a]&&motions['v_'+b])
  assert.notEqual(a,b)
 }
})
test('no adjacent repeats for groups of any length, deterministic when seeking',()=>{
 for(const group of groupNames){
  const sample=(t)=>{
   const log=[]
   const actors=Array.from({length:31},()=>({play(...args){log.push(args)}}))
   const ids=ensemble(actors,group,t,9)
   assert.equal(new Set(ids.slice(0,10)).size,10)
   ids.forEach((id,i)=>{assert.ok(motions[id]);assert.notEqual(id,ids[i-1])})
   return log
  }
  const before=sample(.75);sample(.18);assert.deepEqual(sample(.75),before)
 }
})
