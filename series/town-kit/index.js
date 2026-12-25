import * as T from 'three'

// Town Story Engine's bounce/core/anim.py defaults. Evaluate the damped
// step response analytically so a seek never depends on the previous frame.
export function spring(seconds, damping = 0.5, period = 5 / 30) {
  if (!(damping > 0 && damping < 1 && period > 0)) throw RangeError('Invalid spring')
  if (seconds <= 0) return 0
  const phase = (2 * Math.PI * seconds) / period
  const w = Math.sqrt(1 - damping ** 2)
  return 1 - Math.exp(-damping * phase) *
    (Math.cos(w * phase) + (damping / w) * Math.sin(w * phase))
}

// Sparse, absolute pose targets in seconds and radians. An omitted channel
// keeps its previous target. Apply after rig.person or rig.walk each frame.
const channels = {
  lean: ['body', 'x', 0.5, 0], spin: ['body', 'y', 0.5, 0], rock: ['body', 'z', 0.5, 0],
  nod: ['head', 'x', 0.4, 1], turn: ['head', 'y', 0.4, 1], tilt: ['head', 'z', 0.4, 1],
  left: [0, 'x', 0.45, 2], right: [1, 'x', 0.45, 2],
  leftOut: [0, 'z', 0.45, 2], rightOut: [1, 'z', 0.45, 2],
}

export function poseTrack(keys) {
  let last = -Infinity
  const previous = {}
  const events = []
  for (const [time, pose] of keys) {
    if (!Number.isFinite(time) || time < last) throw RangeError('Expected ordered pose times')
    last = time
    for (const [name, value] of Object.entries(pose)) {
      if (!Object.hasOwn(channels, name) || !Number.isFinite(value)) throw TypeError(name)
      const [part, axis, damping, lag] = channels[name]
      events.push({ time: time + lag / 30, part, axis, damping, delta: value - (previous[name] ?? 0) })
      previous[name] = value
    }
  }
  return (actor, t) => {
    for (const e of events) {
      if (t <= e.time) continue
      const node = typeof e.part === 'number' ? actor.lim[e.part].arm : actor[e.part]
      node.rotation[e.axis] += e.delta * spring(t - e.time, e.damping)
    }
  }
}

export async function ground(kind, width, depth, tile = 4) {
  if (!['asphalt', 'concrete', 'grass'].includes(kind) ||
      ![width, depth, tile].every(v => Number.isFinite(v) && v > 0)) throw RangeError('Invalid ground')
  const loader = new T.TextureLoader()
  const [map, normalMap] = await Promise.all(['col', 'nrm'].map(async suffix => {
    const url = new URL('./ground/' + kind + '_' + suffix + '.jpg', import.meta.url)
    const texture = await loader.loadAsync(url.href)
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    texture.repeat.set(width / tile, depth / tile)
    texture.anisotropy = 4
    return texture
  }))
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshStandardMaterial({
    map, normalMap, normalScale: new T.Vector2(0.55, 0.55), roughness: 0.9,
  })
  material.addEventListener('dispose', () => { map.dispose(); normalMap.dispose() })
  return material
}

// Origin is at the actor's feet on the sidewalk. +Z faces the camera.
export async function street(rig, parent) {
  const width = 32
  const specs = [['asphalt', 8, -6, -0.09], ['concrete', 4, 0, 0], ['grass', 12, -16, -0.06]]
  const materials = await Promise.all(specs.map(([kind, depth]) => ground(kind, width, depth)))
  const group = rig.group(parent)
  specs.forEach(([, depth, z, y], i) => {
    rig.box(group, materials[i], 0, y - 0.1, z, width, 0.2, depth).receiveShadow = true
  })
  for (let x = -15; x <= 15; x += 2) {
    rig.box(group, 'c5bfb4', x, -0.05, -2.08, 1.99, 0.13, 0.16, 0.012)
    rig.box(group, 'ffe8a2', x, -0.086, -6, 1.2, 0.006, 0.08)
  }
  return group
}

// Adapted from bounce/render/proplib.py. Convert Z-up studs to village units.
export function clinic(rig, parent) {
  const room = rig.group(parent)
  const bed = rig.group(room, -0.85, 0, 0)
  const cabinet = rig.group(room, 0.95, 0, -0.9)
  const box = (p, color, x, y, z, w, h, d, bevel = 0.04) =>
    rig.box(p, color, x, y, z, w, h, d, bevel)
  for (const g of [bed, cabinet]) g.scale.setScalar(0.44)
  box(bed, '93c5fd', 0, 2.6, 0, 2.6, 0.5, 6, 0.12)
  box(bed, 'e5e7eb', 0, 2.3, 0, 2.7, 0.2, 6.1)
  box(bed, 'f8fafc', 0, 2.87, 0.1, 2.5, 0.04, 5.8, 0)
  box(bed, 'bfdbfe', 0, 3.1, -2.3, 2.4, 0.2, 1.6, 0.08).rotation.x = Math.PI / 9
  box(cabinet, 'f8fafc', 0, 1.6, 0, 4, 3.2, 1.6)
  box(cabinet, 'cbd5e1', 0, 3.25, 0, 4.1, 0.15, 1.7)
  for (const x of [-1, 1]) {
    for (const z of [-2.6, 2.6]) box(bed, '9ca3af', x * 1.1, 1.1, z, 0.25, 2.2, 0.25)
    box(cabinet, 'e2e8f0', x, 1.6, 0.82, 1.85, 2.8, 0.06, 0.02)
    box(cabinet, '64748b', x * 0.2, 1.8, 0.9, 0.12, 0.6, 0.1, 0.02)
  }
  for (const [i, color] of ['ef4444', '22c55e', '3b82f6', 'f472b6'].entries()) {
    const x = 0.7 * i - 1.05
    box(cabinet, 'f8fafc', x, 3.68, 0, 0.45, 0.71, 0.45)
    box(cabinet, color, x, 4.11, 0, 0.48, 0.15, 0.48)
    box(cabinet, color, x, 3.68, 0.23, 0.36, 0.22, 0.02, 0)
  }
  return { room, bed, cabinet }
}
