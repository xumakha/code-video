import test from 'node:test'
import assert from 'node:assert/strict'
import { checkTravel } from './check-travel.js'

test('detects running in place, including a stationary segment', () => {
  for (const distance of [()=>0, t=>Math.min(t, .5)]) {
    assert.throws(()=>checkTravel([0,1], (i,t,add)=>add('lead','v_sprint',distance(t),0,t)), /without travel/)
  }
})
test('allows walking, waiting and static poses', () => {
  const tracks = checkTravel([0,1,2], (i,t,add)=>{
    add('lead',i?'watch':'march',0,Math.min(t,1),t)
    add('statue','sprint',3,0,0)
  })
  assert.ok(tracks.some(([id,d])=>id==='0/lead/march' && d>.99))
})
