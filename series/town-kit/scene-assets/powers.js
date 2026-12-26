import * as T from 'three'
const V = (...x) => new T.Vector3(...x),
  TAU = 2 * Math.PI,
  clamp = (x) => Math.max(0, Math.min(1, x))
const colors = {
  hot: 0xff4c06,
  gold: 0xffc831,
  mint: 0x36ffd2,
  arc: 0x4386ff,
  ice: 0x66faff,
}
export async function powers(scene, cam, lamp, root = '/external/') {
  const index = await (await fetch(root + 'effects.json')).json()
  const used =
    'ElecOrb ElecOrbOuter ElecRing ThunderRing4 RealLightningBloom ElectricPopB ElectricPopD CrispStar DiamondGlow SoftGlow FireEdge magic_01 magic_02 fire_01 flame_03 flame_02 spark_05 spark_06 light_03 star_04 star_08 twirl_01 twirl_03 smoke_04 muzzle_01 effect_1 effect_2 effect_4 spotlight_1 spotlight_4'.split(
      ' ',
    )
  const loader = new T.TextureLoader(),
    maps = {}
  await Promise.all(
    used.map(async (k) => {
      let t = await loader.loadAsync(root + index[k].file)
      maps[k] = t
      t.colorSpace = index[k].file.includes('ElecOrb')
        ? T.SRGBColorSpace
        : T.NoColorSpace
    }),
  )
  const sprites = [],
    planes = [],
    planeGeom = new T.PlaneGeometry()
  let t = 0,
    ns = 0,
    np = 0
  function begin(time) {
    t = time
    for (let i = 0; i < ns; i++) sprites[i].visible = false
    for (let j = 0; j < np; j++) planes[j].visible = false
    ns = np = 0
    lamp.intensity = 0
  }
  function spr(k, p, w, h, col = 0xffffff, opacity = 1, angle = 0, mode = 1) {
    if (!(w > 0 && h > 0 && opacity > 0.001)) return
    let o = sprites[ns++]
    if (!o) {
      o = new T.Sprite(
        new T.SpriteMaterial({
          depthWrite: false,
          transparent: true,
          fog: false,
        }),
      )
      sprites.push(o)
      scene.add(o)
    }
    o.visible = true
    o.position.copy(p)
    o.scale.set(w, h, 1)
    let m = o.material
    m.map = maps[k]
    m.rotation = angle
    m.blending = mode ? T.AdditiveBlending : T.NormalBlending
    m.opacity = opacity
    m.color.set(col)
    o.renderOrder = mode ? 6 : 4
  }
  function ring(k, p, size, col, op, ang, flat = false) {
    let o = planes[np++]
    if (!o) {
      o = new T.Mesh(
        planeGeom,
        new T.MeshBasicMaterial({
          depthWrite: false,
          transparent: true,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      )
      planes.push(o)
      scene.add(o)
    }
    o.visible = true
    o.material.map = maps[k]
    o.material.color.set(col)
    o.material.opacity = op
    o.renderOrder = 5
    o.scale.setScalar(Math.max(0.001, size))
    o.position.copy(p)
    o.rotation.set(flat ? -Math.PI / 2 : -0.21, 0, ang)
  }
  function glow(p, size, col, op = 1) {
    spr('SoftGlow', p, size, size, col, op)
  }
  function shine(p, col, intensity) {
    lamp.position.copy(p).add(V(0, 0.08, 0.39))
    lamp.intensity = intensity * 0.065
    lamp.color.set(col)
  }
  function charge(p, blue, size = 1) {
    const pulse = (0.83 + 0.065 * Math.sin(t * 16)) * size,
      fg = p.clone().add(V(0, 0, 0.12))
    glow(p, 1.22 * pulse, blue ? colors.arc : colors.hot, 0.42)
    if (blue) {
      spr('ElecOrb', fg, 0.85 * pulse, 0.85 * pulse, 0x225fff, 0.72, t * 6)
      spr(
        'ElecOrbOuter',
        fg,
        1.05 * pulse,
        1.05 * pulse,
        0x4371ff,
        0.71,
        -t * 10,
      )
      spr('spotlight_4', fg, 1.52 * pulse, 0.87 * pulse, colors.ice, 0.51, 0.25)
    } else {
      for (let i = 0; i < 10; i++) {
        let v = (t * 2.27 + i * 0.13) % 1,
          q = p
            .clone()
            .add(
              V(Math.cos(t * 6 + i * 7) * v * 0.16, v * 0.69 - 0.1, 0.03 * i),
            )
        spr(
          i % 2 ? 'flame_02' : 'flame_03',
          q,
          (0.7 - 0.42 * v) * pulse,
          (1.05 - 0.59 * v) * pulse,
          i % 3 ? 0xff5414 : 0xff9a00,
          (1 - v) * 1.41,
          Math.cos(i + 3 * t) * 0.7,
          0,
        )
      }
      spr('fire_01', fg, 0.91 * pulse, 0.85 * pulse, 0xff9b09, 1, -t * 3)
      spr('twirl_03', fg, 0.89 * pulse, 0.87 * pulse, 0xffb10c, 1, -t * 7)
      glow(fg, 0.53 * pulse, 0xffa214, 0.75)
      glow(fg, 0.28 * pulse, 0xfff9dc, 1.04)
    }
    shine(p, blue ? colors.ice : 0xff770a, 3.8 * size)
  }
  function bolt(from, to, col = colors.arc, thick = 1) {
    const delta = to.clone().sub(from),
      length = delta.length(),
      p = from.clone().lerp(to, 0.5)
    if (length < 0.04) return
    const right = V(1, 0, 0).applyQuaternion(cam.quaternion),
      up = V(0, 1, 0).applyQuaternion(cam.quaternion),
      ang = Math.atan2(delta.dot(up), delta.dot(right))
    const flicker = Math.floor(24 * t)
    spr(
      'RealLightningBloom',
      p,
      length * 1.15,
      1.22 * thick,
      col,
      0.6,
      ang + Math.PI * (flicker % 2),
    )
    spr(
      'RealLightningBloom',
      p,
      length * 1.04,
      1.3 * thick,
      0x91cbff,
      0.38,
      ang + Math.PI * ((1 + flicker) % 2),
    )
    let prev = from
    for (let i = 1; i <= 18; i++) {
      let v = i / 18,
        amp = Math.sin(Math.PI * v) * thick,
        next = from
          .clone()
          .lerp(to, v)
          .addScaledVector(
            up,
            amp *
              (Math.sin(i * 412 + flicker * 17) * 0.103 +
                0.048 * Math.sin(i * 25 - flicker * 4)),
          )
      let seg = next.clone().sub(prev),
        angle = Math.atan2(seg.dot(up), seg.dot(right)),
        mid = next.clone().lerp(prev, 0.5)
      spr('SoftGlow', mid, seg.length() * 2.2, 0.22 * thick, col, 0.36, angle)
      spr(
        'SoftGlow',
        mid,
        seg.length() * 2.1,
        0.045 * thick,
        0x78dfff,
        0.57,
        angle,
      )
      if (i % 6 === 3)
        spr('spark_05', mid, 0.42, 0.65, 0x81dcff, 0.86, i + t * 13)
      prev = next
    }
  }
  function projectile(start, end, v, blue) {
    let p = start.clone().lerp(end, v)
    if (v > 0) {
      const prev = start.clone().lerp(end, Math.max(0, v - 0.95)),
        q = prev.clone().lerp(p, 0.5)
      if (blue) bolt(prev, p)
      else {
        let d = p.clone().sub(prev),
          len = d.length(),
          ang = Math.atan2(d.y, d.x)
        spr('FireEdge', q, len, 0.61, 0xff5915, 0.91, ang)
        for (let i = 0; i < 16; i++) {
          let a = i / 16,
            pt = p
              .clone()
              .lerp(prev, a)
              .add(V(0, Math.sin(17 * a + 17 * t) * 0.048, 0))
          spr(
            'fire_01',
            pt,
            0.59 - 0.31 * a,
            0.59 - 0.3 * a,
            i % 3 ? 0xff5007 : 0xffc208,
            0.81 - a * 0.48,
            i * 0.56 - t * 8,
          )
          glow(pt, 0.4 - 0.18 * a, 0xff7007, 0.52 * (1 - a))
        }
      }
    }
    charge(p, blue, 1)
  }
  function burst(p, v, blue = false, size = 1) {
    if (v < 0 || v >= 1) return
    let f = (1 - v) * size,
      s = (0.39 + v ** 0.56 * 2.42) * size,
      col = blue ? colors.ice : colors.gold
    shine(p, col, 6 * f)
    glow(p, 1.56 * f, col, 0.28)
    spr(blue ? 'ElectricPopB' : 'twirl_01', p, s, s, col, f * 0.96, 3 * v)
    spr('effect_1', p, s * 1.78, s * 1.78, col, f * 0.92, -2 * v)
    spr('spotlight_4', p, 3.5 * f, 2.4 * f, 0xfffbe7, 0.45 * f, 0.41)
    for (let i = 0; i < 23; i++) {
      let angle = i * 2.4,
        d = size * (0.3 + (0.69 * (i % 5)) / 4) * v ** 0.63 * 1.95,
        pt = p
          .clone()
          .add(
            V(
              Math.cos(angle) * d,
              Math.sin(angle) * d - 0.59 * v * v,
              0.3 + 0.41 * Math.sin(i * 3.79) * v,
            ),
          )
      spr(
        i % 4 ? 'DiamondGlow' : 'star_08',
        pt,
        0.072 * f,
        (i % 4 ? 0.37 : 0.145) * f,
        col,
        0.99,
        angle + 1.57,
      )
      if (size > 0.5 && !blue && i % 4 === 0)
        spr(
          'smoke_04',
          pt,
          0.61 * v,
          0.61 * v,
          0xffcd86,
          0.48 * f,
          angle + v,
          0,
        )
    }
  }
  function heal(p, f = 1, cyan = true) {
    const col = cyan ? 0x02dfb8 : 0xff9304,
      s = f * (1 + 0.06 * Math.sin(t * 10)),
      q = p.clone().add(V(0, 0.05, 0.25))
    shine(q, col, s * (cyan ? 1.55 : 3.3))
    let dia = cyan ? 1.17 : 2.22
    glow(q, dia * 1.46 * s, col, 0.105)
    glow(q, 0.29 * s, 0xffffef, 0.23)
    spr('effect_2', q, dia * 1.69 * s, dia * 1.69 * s, col, 0.48, -t * 0.8)
    spr('magic_01', q, dia * s, dia * s, col, 2.6, t * 1.66)
    spr('magic_02', q, dia * 1.11 * s, dia * 1.11 * s, 0xfff3b8, 2.1, -t * 1.37)
    spr('twirl_03', q, dia * 0.94 * s, dia * 0.94 * s, col, 0.63, -t * 3)
    spr('spotlight_4', q, 1.3 * s, 0.91 * s, 0xfff9cf, 0.21, t * 0.68)
    if (cyan) {
      spr('light_03', q, dia * 0.84 * s, dia * 0.84 * s, 0x19e6ab, 0.57, -t)
      ring('magic_02', q, dia * 1.16 * s, 0x1efdd8, 1.9, t * 1.1)
    }
    if (!cyan) {
      ring(
        'magic_02',
        V(p.x, 0.038, p.z),
        2.35 * s,
        0xffdd42,
        0.94,
        t * 1.26,
        true,
      )
      ring(
        'twirl_01',
        V(p.x, 0.034, p.z),
        2.53 * s,
        0xffb817,
        1.1,
        -t * 2,
        true,
      )
    }
    for (let i = 0; i < 24; i++) {
      const v = (t * 0.83 + i * 0.394) % 1,
        angle = i * 5.58 + t * 1.8,
        amp = Math.sin(v * Math.PI) * s,
        rad = (0.26 + (i % 5) * 0.065) * dia
      let pos = p
        .clone()
        .add(
          V(
            Math.cos(angle) * rad,
            (v - 0.43) * (cyan ? 1.62 : 2.75),
            0.12 + Math.sin(angle) * rad * 0.84,
          ),
        )
      let len = (i % 3 ? 0.14 : 0.24) * amp
      spr(
        i % 3 ? 'CrispStar' : 'star_04',
        pos,
        len,
        len,
        i % 2 ? col : 0xfff2b7,
        amp,
        angle * 0.29,
      )
      if (cyan && i % 5 === 0) {
        for (let a of [0, Math.PI / 2])
          spr('SoftGlow', pos, len * 1.32, len * 0.45, col, 1.34, a)
      }
    }
  }
  return { begin, bolt, charge, heal, projectile, burst, used }
}
