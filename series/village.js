import * as T from 'three'
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { haircut, hairStyles, makeHairLibrary } from './hairstyles.js'

// Shared original R6-style character factory. +Y up, +Z forward, origin at feet.
// Build once per scene. Call begin(seconds) before posing visible actors each frame.
export function createVillage(stage, cam, st, track = []) {
  const cast = []
  const addHair = makeHairLibrary()
  let t = 0
  const pi = Math.PI,
    { sin, cos, abs } = Math,
    V = (...a) => new T.Vector3(...a)
  const TAU = 2 * pi,
    R = pi / 2,
    gold = 'f6b641',
    white = 'fff9ec',
    red = 'e33543',
    black = '10111a',
    cream = 'fff4ce'
  const ring = (p, c, x, y, z, r, w) =>
    mesh(
      p,
      cache(geom, 'ring' + r + ',' + w, () => new T.TorusGeometry(r, w, 8, 36)),
      c,
      x,
      y,
      z,
    )
  const local = (g, x = 0, y = 0, z = 0) => g.localToWorld(V(x, y, z))
  const geom = new Map(),
    mats = new Map(),
    cache = (map, key, make) => {
      if (!map.has(key)) map.set(key, make())
      return map.get(key)
    }
  function mat(c) {
    if (typeof c !== 'string') return c
    return cache(mats, c, () =>
      c[0] === '!'
        ? new T.MeshBasicMaterial({ color: '#' + c.slice(1) })
        : new T.MeshStandardMaterial({ color: '#' + c, roughness: 0.74 }),
    )
  }
  function put(p, o, x = 0, y = 0, z = 0) {
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  const G = (p, ...a) => put(p, new T.Group(), ...a),
    mesh = (p, g, c, ...a) => put(p, new T.Mesh(g, mat(c)), ...a)
  function B(p, c, x, y, z, w, h, d, r = 0) {
    let g = cache(geom, [w, h, d, r].join(), () =>
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    )
    return mesh(p, g, c, x, y, z)
  }
  function ball(p, c, x, y, z, w, h = w, d = w) {
    let o = mesh(
      p,
      cache(geom, 'sphere', () => new T.SphereGeometry(1, 20, 14)),
      c,
      x,
      y,
      z,
    )
    o.scale.set(w, h, d)
    return o
  }
  function cyl(p, c, x, y, z, r, h, b = r) {
    return mesh(
      p,
      cache(geom, ['c', r, h, b].join(), () => new T.CylinderGeometry(r, b, h, 24)),
      c,
      x,
      y,
      z,
    )
  }
  function panel(p, c, x, y, z, w, h) {
    return mesh(
      p,
      cache(geom, ['p', w, h].join(), () => new T.PlaneGeometry(w, h)),
      c,
      x,
      y,
      z,
    )
  }
  function paint(w, h, fn) {
    let a = document.createElement('canvas')
    a.width = w
    a.height = h
    fn(a.getContext('2d'), w, h)
    let tex = new T.CanvasTexture(a)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }
  const radial = paint(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [n, a] of [
      [0, 1],
      [0.32, 0.6],
      [0.66, 0.14],
      [1, 0],
    ])
      g.addColorStop(n, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  function pool(p, x, y, z, w, d, color = 0x080921, opacity = 0.78) {
    let o = panel(
      p,
      new T.MeshBasicMaterial({
        map: radial,
        transparent: true,
        color,
        opacity,
        depthWrite: false,
      }),
      x,
      y,
      z,
      w,
      d,
    )
    o.rotation.x = -pi / 2
    return o
  }
  function texMat(map, lit = true) {
    return lit
      ? new T.MeshStandardMaterial({ map, roughness: 0.92 })
      : new T.MeshBasicMaterial({ map })
  }
  function at(g, x, y, z, yaw = 0, rx = 0, rz = 0, size = 1) {
    g.visible = true
    g.position.set(x, y, z)
    g.rotation.set(rx, yaw, rz, 'YXZ')
    g.scale.setScalar(size)
    return g
  }
  function aim(x, y, z, a, b, c, fov = 47) {
    cam.position.set(x, y, z)
    cam.lookAt(a, b, c)
    cam.fov = st.isPortrait ? fov : (2 * Math.atan(Math.tan((fov * pi) / 360) * 0.8) * 180) / pi
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function view(v, x, y, z, fov = 47) {
    aim(v.x + x, v.y + y, v.z + z, v.x, v.y, v.z, fov)
  }
  function lock(p, c, start, bend, tip, w) {
    const pts = [],
      faces = []
    for (let j = 0; j < 4; j++) {
      let d = j / 3,
        v = start.clone().lerp(bend, d).lerp(bend.clone().lerp(tip, d), d),
        dir = tip.clone().sub(start).normalize()
      let ax = V(0, 0, 1).cross(dir)
      if (ax.length() < 0.05) ax.set(1, 0, 0)
      ax.normalize()
      const ay = dir.clone().cross(ax)
      for (let k = 0; k < 5; k++) {
        const h = (k * TAU) / 5,
          r = w * [0.72, 1, 0.59, 0.014][j]
        pts.push(
          ...v
            .clone()
            .addScaledVector(ax, r * cos(h))
            .addScaledVector(ay, r * sin(h) * 0.67)
            .toArray(),
        )
        let a = j * 5 + k,
          b = j * 5 + ((k + 1) % 5)
        if (j) faces.push(a - 5, b - 5, a, a, b - 5, b)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    mesh(p, g, c, 0, 0, 0)
  }
  function hairdo(p, palette, who) {
    const [c, b, d] = palette
    ball(p, b, 0, 0.195, -0.03, 0.337, 0.176, 0.326)
    if (who === 'M' || who === 'N' || who === 'D') {
      for (let i = -3; i <= 3; i++)
        ball(
          p,
          i % 2 ? b : c,
          i * 0.082,
          0.197 - abs(i) * 0.023,
          0.166 - 0.027 * i * i,
          0.115,
          0.107,
          0.138,
        )
      if (who === 'N') {
        for (let k of [-1, 1]) {
          ball(p, c, 0.312 * k, -0.012, -0.16, 0.132, 0.237, 0.16)
          ball(p, b, 0.38 * k, -0.195, -0.16, 0.107, 0.18, 0.119)
          for (let i of [-1, 1])
            B(p, red, 0.335 * k, 0.131 + i * 0.047, -0.078, 0.162, 0.106, 0.126, 0.03).rotation.z =
              k * i * 0.53
          ball(p, gold, 0.344 * k, 0.131, -0.008, 0.04)
        }
        return
      }
      ball(p, c, 0, 0.338, -0.2, 0.16, 0.154, 0.163)
      ring(p, gold, 0, 0.255, -0.157, 0.124, 0.021).rotation.x = R
      if (who === 'D') ball(p, d, 0, -0.07, -0.283, 0.31, 0.313, 0.108)
      return
    }
    for (let j = 0; j < 14; j++) {
      let a = (j * TAU) / 14,
        h = sin(j * 7.32),
        r = 0.353 + h * 0.036
      lock(
        p,
        palette[j % 3],
        V(0.03, 0.22, -0.025),
        V(0.31 * sin(a), 0.385 + h * 0.1, 0.29 * cos(a)),
        V(r * sin(a) + 0.062, 0.185 + 0.075 * h - 0.122 * (1 - cos(a)), r * cos(a)),
        0.145,
      )
    }
    for (let i = -3; i <= 3; i++) {
      let f = i / 3,
        y = 0.148 + 0.052 * cos(i * 3.74) + (who === 'F' ? 0.044 : 0)
      lock(
        p,
        palette[(i + 3) % 3],
        V(0.194 * f - 0.08, 0.283, 0.045),
        V(0.24 * f - 0.054, 0.286, 0.366 - abs(f) * 0.104),
        V(0.272 * f + 0.056, y, 0.342 - abs(f) * 0.127),
        0.091,
      )
    }
    for (let i = -2; i <= 2; i++)
      lock(
        p,
        palette[(i + 4) % 3],
        V(0.127 * i, 0.204, -0.147),
        V(0.115 * i, 0.382, -0.116),
        V(0.129 * i + 0.13, 0.399 + 0.059 * sin(i * 13.93), 0.042 + i * 0.066),
        0.136,
      )
  }
  // Local +x always points toward the temple. Mirror the complete lid and lashes together.
  function drawLashEye(c, x, y, side, mood, blink, gaze) {
    const closed = blink || ['eyes', 'laugh', 'cry'].includes(mood)
    const wide = mood === 'shock' || mood === 'fear'
    const stern = mood === 'angry' || mood === 'stern'
    const sad = ['sad', 'fear', 'cry'].includes(mood)
    const tilt = stern ? -0.36 : sad ? 0.22 : mood === 'confused' ? side * 0.23 : -0.05
    c.save()
    c.translate(x, y + 4)
    c.scale(side, 1)
    c.rotate(tilt)
    c.fillStyle = '#100d14'
    c.beginPath()
    const top = wide ? -67 : stern ? -15 : -38
    const bottom = wide ? 58 : stern ? 32 : 44
    if (closed) {
      const bend = mood === 'laugh' ? -52 : 29
      c.moveTo(-54, 0)
      c.quadraticCurveTo(0, bend - 10, 70, -10)
      c.quadraticCurveTo(0, bend + 20, -54, 0)
    } else {
      c.moveTo(-56, top + 9)
      c.quadraticCurveTo(-9, top - (wide ? 20 : 4), 54, top)
      c.lineTo(77, top - 11)
      c.lineTo(59, top + 17)
      c.bezierCurveTo(60, bottom, 32, bottom, -5, bottom)
      c.quadraticCurveTo(-57, bottom, -56, top + 9)
    }
    c.closePath()
    c.fill()
    if (!closed) {
      // Keep the lashes fixed while the iris moves behind the lid.
      c.save()
      c.beginPath()
      c.moveTo(-49, top + 17)
      c.quadraticCurveTo(-9, top + (wide ? -9 : 6), 51, top + 10)
      c.bezierCurveTo(53, bottom - 7, 27, bottom - 7, -5, bottom - 7)
      c.quadraticCurveTo(-48, bottom - 7, -49, top + 17)
      c.closePath()
      c.clip()
      c.fillStyle = '#fffdf1'
      c.fill()
      const look = side * Math.max(-1, Math.min(1, gaze))
      const radius = (bottom - top) * 0.48
      c.fillStyle = '#100d14'
      c.beginPath()
      c.ellipse(-2 + 17 * look, bottom - 13 - radius, 42, radius, 0, 0, TAU)
      c.fill()
      c.restore()
    }
    // Taper the outer lashes so the silhouette stays clear in wide shots.
    const edge = closed ? (mood === 'laugh' ? -13 : 7) : wide ? 36 : stern ? 12 : 24
    const length = closed ? 0.7 : 1
    c.beginPath()
    c.moveTo(43, edge)
    c.lineTo(66, edge + 22 * length)
    c.lineTo(34, edge + 6)
    c.lineTo(39, edge + 37 * length)
    c.lineTo(16, edge + (closed ? 3 : 12))
    c.fill()
    c.restore()
  }
  function mask(p, eyes) {
    let map = paint(512, 320, () => {}),
      ctx = map.image.getContext('2d'),
      prev = ''
    let m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    mesh(p, new T.CylinderGeometry(0.305, 0.305, 0.37, 52, 1, true, -1.14, 2.28), m, 0, -0.017, 0)
    return (mood, open, blink, gaze, who) => {
      let id = [mood, open, blink, gaze].join('/')
      if (prev === id) return
      prev = id
      ctx.clearRect(0, 0, 512, 320)
      const c = ctx,
        oval = (x, y, w, h, col, edge = 0, rot = 0) => {
          c.fillStyle = col
          c.beginPath()
          c.ellipse(x, y, w, h, rot, 0, TAU)
          c.fill()
          if (edge) {
            c.lineWidth = edge
            c.stroke()
          }
        }
      c.strokeStyle = '#151118'
      c.lineCap = 'round'
      const stroke = (a, b, d, e, f, g, w = 9) => {
        c.lineWidth = w
        c.beginPath()
        c.moveTo(a, b)
        c.quadraticCurveTo(d, e, f, g)
        c.stroke()
      }
      const upset = ['sad', 'fear', 'cry'].includes(mood),
        angry = ['angry', 'stern'].includes(mood),
        shock = ['shock', 'fear'].includes(mood),
        happy = ['smile', 'laugh'].includes(mood)
      for (let k of [-1, 1]) {
        let x = 256 + k * 92,
          y = 122
        if (eyes === 'lashes') {
          drawLashEye(c, x, y, k, mood, blink, gaze)
        } else if (blink || mood === 'eyes' || mood === 'laugh' || mood === 'cry') {
          stroke(x - 55, y, x, y + (mood === 'laugh' ? -57 : 31), x + 55, y)
        } else {
          oval(x, y, shock ? 71 : 63, shock ? 68 : 56, '#fffdf1', 7, -0.13 * k)
          oval(x + gaze * 21 - 10 * k, y + 3, shock ? 8 : 12, shock ? 17 : 24, '#151118')
          if (angry) {
            c.beginPath()
            c.moveTo(x - 69 * k, y - 9)
            c.lineTo(x + 68 * k, y - 54)
            c.stroke()
          }
        }
        const b = angry ? -29 : upset ? 31 : mood === 'confused' ? k * 31 : 4
        stroke(x - 48 * k, 41 - b, x, 20 - abs(b) * 0.56, x + 48 * k, 41 + b, 11)
        if (mood === 'cry') oval(x, 181, 15, 52, '#53cafb', 3)
      }
      let y = 237 + (who === 'P' ? 17 : 0)
      if (who === 'H' && (mood === 'grin' || mood === 'laugh')) {
        c.fillStyle = '#1c1015'
        c.beginPath()
        c.roundRect(163, 206, 186, 79, 34)
        c.fill()
        c.fillStyle = '#fffef1'
        for (let i = 0; i < 5; i++) if (i !== 2) c.fillRect(180 + i * 31, 213, 29, 32)
        oval(255, 270, 46, 10, '#f4626a')
      } else if (open || shock || mood === 'laugh' || mood === 'cry' || mood === 'blow') {
        let w = mood === 'laugh' ? 87 : mood === 'blow' ? 16 : shock ? 31 : open === 1 ? 49 : 65,
          h = mood === 'laugh' ? 59 : shock ? 41 : open * 14 + 9
        oval(256, y, w, h, '#19101a', 5)
        oval(256, y + h * 0.53, w * 0.62, h * 0.34, '#ec6469')
        if (happy || angry) oval(256, y - h * 0.55, w * 0.76, h * 0.29, '#fff')
      } else
        stroke(
          193,
          y,
          252,
          y + (happy ? 61 : upset ? -37 : mood === 'confused' ? -17 : 0),
          319,
          y - (mood === 'confused' ? 17 : 0),
          9,
        )
      map.needsUpdate = true
    }
  }
  const silver = ['e5eefb', 'aab8d2', 'ffffff'],
    blond = ['ed9b22', 'ffcf34', 'fff071'],
    brun = ['562a19', '8e3a16', 'ae5427'],
    jet = ['251f2b', '151119', '332c36']
  function actor(
    who, shirt, trousers, hair, skinTone = 'ffd16c', scale = 1, uniform = false,
    { eyes = who === 'M' || who === 'N' ? 'lashes' : 'classic' } = {},
  ) {
    let root = G(stage),
      rig = G(root),
      body = G(rig),
      head = G(body, 0, 1.04, 0),
      sh = pool(root, 0, 0.01, 0, 1.84, 1.09, 0x18162b, 0.77)
    root.scale.setScalar(scale)
    let hero = who === 'H'
    const fabric = shirt
    B(body, fabric, 0, 0.38, 0, 0.769, 0.758, 0.388, 0.012)
    let lim = [],
      specs = G(head)
    cyl(head, skinTone, 0, 0, 0, 0.302, 0.356)
    cyl(head, skinTone, 0, 0.203, 0, 0.255, 0.054, 0.302)
    cyl(head, skinTone, 0, -0.203, 0, 0.302, 0.054, 0.255)
    cyl(body, skinTone, 0, 0.761, 0, 0.167, 0.129)
    const update = mask(head, eyes)
    const hairstyle = hair?.style ? addHair(head, hair) : null
    if (hair && !hairstyle) hairdo(head, hair, who)

    if (hero) {
      const tx = paint(256, 256, (c) => {
        c.fillStyle = '#fff4cb'
        c.beginPath()
        for (let i = 0; i < 10; i++) {
          let r = i % 2 ? 53 : 123
          c.lineTo(128 + r * sin((i * pi) / 5), 128 - r * cos((i * pi) / 5))
        }
        c.fill()
      })
      panel(
        body,
        new T.MeshBasicMaterial({ map: tx, transparent: true }),
        0,
        0.43,
        0.202,
        0.398,
        0.4,
      )
      B(body, 'aa1f34', 0, 0.71, -0.253, 0.739, 0.216, 0.273, 0.08)
      B(body, 'aa1f34', 0, 0.124, 0.2, 0.5, 0.145, 0.027, 0.01)
      for (let k of [-1, 1]) B(body, cream, k * 0.162, 0.645, 0.209, 0.023, 0.217, 0.029)
    }

    for (let k of [-1, 1]) {
      if (who === 'F') {
        const r = G(head, 0.139 * k, 0.002, 0.306)
        r.rotation.y = 0.239 * k
        ring(r, black, 0, 0, 0, 0.133, 0.013)
        if (k === 1) B(head, black, 0, 0.023, 0.342, 0.052, 0.022, 0.026)

        B(head, black, k * 0.265, 0.055, 0.145, 0.019, 0.024, 0.264)
      }

      let arm = G(body, k * 0.58, 0.579, 0),
        elbow = G(arm, 0, -0.261, 0),
        leg = G(rig, k * 0.196, 0.774, 0),
        knee = G(leg, 0, -0.386, 0)
      B(arm, fabric, 0, 0.02, 0, 0.377, 0.347, 0.378, 0.009)
      B(arm, skinTone, 0, -0.204, 0, 0.371, 0.111, 0.373)
      B(elbow, skinTone, 0, -0.16, 0, 0.37, 0.323, 0.369, 0.008)
      if (who === 'F') B(elbow, fabric, 0, -0.055, 0, 0.378, 0.115, 0.376)
      if (hero) B(arm, white, 0, -0.08, 0, 0.381, 0.045, 0.384)
      if (hero) B(arm, white, 0, -0.012, 0, 0.381, 0.032, 0.384)
      B(leg, trousers, 0, -0.192, 0, 0.381, 0.389, 0.383, 0.008)
      B(knee, trousers, 0, -0.142, 0, 0.378, 0.299, 0.379)

      if (hero) B(leg, '263c60', 0, -0.357, 0, 0.384, 0.073, 0.387)
      if (who === 'F') B(leg, '5684ce', 0, -0.361, 0, 0.384, 0.042, 0.387)
      B(knee, hero ? red : black, 0, -0.301, 0.027, 0.386, 0.141, 0.457, 0.012)
      B(knee, white, 0, -0.363, 0.027, 0.387, 0.042, 0.464)
      B(knee, white, 0, -0.276, 0.255, 0.173, 0.029, 0.008)
      lim.push({ arm, elbow, leg, knee, k })
    }

    if (!hero && !uniform && who !== 'F')
      for (let y of [0.141, 0.588]) B(body, white, 0, y, 0, 0.778, 0.04, 0.397)
    const a = { who, root, rig, body, head, update, sh, lim, specs, scale, hairstyle }
    root.traverse((o) => {
      if (o.isMesh && !o.material.transparent) o.castShadow = true
    })
    cast.push(a)
    return a
  }
  const hand = (a, k) => local(a.lim[k < 0 ? 0 : 1].elbow, 0, -0.237, 0)
  function person(a, x, z, yaw = 0, mood = 'calm', o = {}) {
    let { root, body, rig, head, lim, specs, sh } = a
    let voice = track.find((l) => l.role === a.who && t >= l.start && t < l.end)
    let open = voice ? Math.round(2.67 * (voice.amp?.[Math.floor((t - voice.start) * 30)] || 0)) : 0
    const walk = o.walk ?? 0,
      dist = o.d ?? 0,
      run = o.run ?? 0,
      sit = o.sit || 0,
      step = (TAU * dist) / ((1.533 + 0.54 * run) * a.scale),
      breath = sin(t * 3.055 + a.who.charCodeAt(0))
    at(root, x, o.y || 0, z, yaw, 0, 0, a.scale)
    rig.rotation.set(0, 0, 0)
    rig.position.set(
      0,
      0.057 * abs(sin(step)) * walk +
        0.082 * run * walk * abs(sin(step)) -
        0.329 * sit +
        0.009 * breath,
      0,
    )
    body.position.y = 0.768
    body.rotation.set((o.lean || 0) + 0.139 * run * walk + 0.009 * breath, o.spin || 0, o.rock || 0)
    head.rotation.set(
      (o.nod || 0) + 0.022 * breath + (voice ? 0.045 * sin(10 * t) : 0),
      (o.turn || 0) + 0.031 * sin(2.43 * t),
      o.tilt || 0,
      'YXZ',
    )
    a.update(
      mood,
      open,
      !o.noBlink && (t + a.who.charCodeAt(0) * 0.244) % 3.57 < 0.109,
      o.look || 0,
      a.who,
    )
    sh.visible = !o.air
    specs.visible = !o.bare
    for (let { k, arm, elbow, leg, knee } of lim) {
      arm.position.set(k * 0.58, 0.579, 0)
      arm.scale.y = 1
      let w = walk * k * cos(step),
        up = walk * Math.max(0, -k * sin(step))
      leg.visible = true
      leg.rotation.x = -(0.592 + 0.22 * run) * w - 0.289 * up - 1.49 * sit
      knee.rotation.x = (0.469 + run * 0.65) * up + 1.49 * sit
      let gesture = voice && k === 1 ? 0.32 + 0.139 * sin(8 * t) : 0
      arm.rotation.set(
        (0.565 + 0.33 * run) * w - 0.054 - 0.267 * sit - gesture,
        0,
        k * (0.055 + 0.013 * breath + gesture * 0.46),
      )
      elbow.rotation.set(-0.024 - 0.535 * run * walk - 0.4 * gesture, 0, 0)
    }
    return a
  }
  function walk(a, x, z, yaw, d, mood = 'calm', o = {}) {
    return person(a, x, z, yaw, mood, { walk: 1, d, ...o })
  }
  function lift(a, k, f, side = 0.25, bend = 0) {
    let { arm, elbow } = a.lim[k < 0 ? 0 : 1]
    arm.rotation.set(-f, 0, k * side)
    elbow.rotation.x = -bend
  }
  function reach(a, k, pt, w = 1) {
    if (w <= 0) return
    let { arm, elbow } = a.lim[k < 0 ? 0 : 1],
      v = a.body.worldToLocal(pt.clone()).sub(arm.position)
    // Let the shoulder roll towards the grip before solving for elbow rotation.
    let roll = Math.min(0.211, Math.max(0, v.length() - 0.516)) * w
    if (roll > 0) {
      let shift = v.clone().setLength(roll)
      arm.position.add(shift)
      v.sub(shift)
    }
    arm.scale.y = 1 + w * Math.min(0.23, Math.max(0, v.length() / 0.498 - 1))
    v.divideScalar(arm.scale.y)
    const down = V(0, -1, 0),
      d = v.length(),
      axis = v.normalize(),
      r = 0.261,
      l = 0.237,
      f = Math.max(0.029, Math.min(d, r + l - 0.0001))
    let perp = V(0.32 * k, -1, -0.13)
    perp.addScaledVector(axis, -perp.dot(axis)).normalize()
    let m = (f * f + r * r - l * l) / (2 * f),
      q = axis
        .clone()
        .multiplyScalar(m)
        .addScaledVector(perp, Math.sqrt(Math.max(0, r * r - m * m)))
    let qa = new T.Quaternion().setFromUnitVectors(down, q.clone().normalize()),
      qe = qa
        .clone()
        .invert()
        .multiply(
          new T.Quaternion().setFromUnitVectors(down, axis.multiplyScalar(f).sub(q).normalize()),
        )
    arm.quaternion.slerp(qa, w)
    elbow.quaternion.slerp(qe, w)
    return hand(a, k).distanceTo(pt)
  }
  function close(a, dist = 2.006, angle = 0.166, dy = 0.035, y = -0.026) {
    let v = local(a.head, 0, y, 0),
      r = a.root.rotation.y + angle
    view(v, dist * sin(r), dy, dist * cos(r))
  }
  function rnd(i) {
    let s = sin(i * 63.3299 + 264.25) * 5728.72813
    return s - Math.floor(s)
  }
  function surface(col, mode = 0) {
    const tx = paint(512, 512, (c, w, h) => {
      c.fillStyle = '#' + col
      c.fillRect(0, 0, w, h)
      if (mode) {
        let m = mode === 1 ? 8 : 4
        for (let j = 0; j < m; j++)
          for (let i = -1; i <= m; i++) {
            let x = ((i + (j % 2) / 2) * 1024) / m,
              y = (j * 512) / m
            c.strokeStyle = '#0b1b2930'
            c.lineWidth = 4
            c.strokeRect(x, y, 1024 / m, 512 / m)
            c.fillStyle = rnd(i + j * 45) > 0.49 ? '#ffffff0c' : '#20112512'
            c.fillRect(x, y, 1024 / m, 512 / m)
          }
      }
      for (let i = 0; i < 13000; i++) {
        c.fillStyle = i % 2 ? '#ffffff17' : '#0b12211a'
        c.fillRect(512 * rnd(i), 512 * rnd(i + 52), mode === 3 ? 23 : 3, 2)
      }
    })
    tx.wrapS = tx.wrapT = T.RepeatWrapping
    tx.repeat.set(5, 4)
    return texMat(tx)
  }

  function begin(seconds) {
    t = seconds
    for (const a of cast) a.root.visible = false
  }
  function hero(hair = brun) {
    return actor('H', 'ed303b', '213359', hair)
  }
  function lighting(renderer) {
    const sky = new T.HemisphereLight(0xfff7ec, 0xbab2cc, 1.75)
    stage.add(sky)
    const sun = new T.DirectionalLight(0xffe6bf, 2.12)
    stage.add(sun, sun.target)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -7, right: 7, bottom: -7, top: 7, near: 0.1, far: 39 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias = -0.00038
    sun.shadow.normalBias = 0.014
    const rim = new T.DirectionalLight(0xfff9cf, 1.566)
    rim.position.set(3, 5, -6)
    stage.add(rim)

    return (x = 0, y = 0, z = 0, night = false) => {
      sky.color.set(night ? 0xc1cbff : 0xfffaff)
      sky.intensity = night ? 1.48 : 2.32
      sun.color.set(night ? 0xffddcd : 0xffefcc)
      sun.intensity = night ? 1.174 : 2.407
      rim.color.set(night ? 0x448dff : 0xffcc77)
      rim.intensity = night ? 3.667 : 1.29
      sun.target.position.set(x, y, z)
      sun.position.copy(sun.target.position).add(V(-4.34, 7, 5.201))
    }
  }
  return {
    begin,
    hero,
    actor,
    person,
    walk,
    lift,
    reach,
    hand,
    close,
    aim,
    view,
    lighting,
    surface,
    mask,
    box: B,
    group: G,
    haircut,
    hairStyles,
    hair: { brun, blond, silver, jet },
  }
}
