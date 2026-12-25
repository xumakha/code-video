import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { spring, poseTrack, clinic, ground } from './index.js'

test('spring settles and delayed poses survive random seeks', () => {
  assert.equal(spring(-1), 0)
  assert.ok(spring(0.1) > 1)
  assert.ok(Math.abs(spring(1) - 1) < 1e-6)
  const act = poseTrack([[0, { turn: 1, right: -1 }], [1, { turn: 0 }]])
  const sample = t => {
    const actor = { head: new T.Group(), lim: [{}, { arm: new T.Group() }] }
    act(actor, t)
    return [actor.head.rotation.y, actor.lim[1].arm.rotation.x]
  }
  const a = sample(0.05)
  assert.ok(a[0] > 0 && a[1] === 0)
  assert.ok(Math.abs(sample(2)[0]) < 1e-6)
  assert.deepEqual(sample(0.05), a)
  assert.throws(() => poseTrack([[1, {}], [0, {}]]))
})

test('clinic stands on the floor and has separate props', async () => {
  const group = (parent, x = 0, y = 0, z = 0) => {
    const obj = new T.Group()
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  const box = (parent, color, x, y, z, w, h, d) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d))
    parent.add(mesh)
    mesh.position.set(x, y, z)
    return mesh
  }
  const { room, bed, cabinet } = clinic({ group, box }, new T.Scene())
  room.updateMatrixWorld()
  const bounds = new T.Box3().setFromObject(bed)
  assert.ok(Math.abs(bounds.min.y) < 1e-6)
  assert.ok(!bounds.intersectsBox(new T.Box3().setFromObject(cabinet)))
  await assert.rejects(ground('grass', 0, 2))
})
