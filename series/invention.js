import * as T from 'three'
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Shared camera, materials, shadow rig and captions for mechanism explainers.
export function createInvention(st, subs = []) {
  const P = st.isPortrait,
    W = st.W,
    H = st.H,
    g = st.ctx,
    { min, max } = Math
  const world = new T.Scene(),
    V = T.Vector3,
    pi = Math.PI
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(P ? 720 : 1280, P ? 1280 : 720, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  world.background = new T.Color(0xa8d9f3)
  world.fog = new T.Fog(0xcbe3ea, 11, 30)
  const sun = new T.DirectionalLight(0xfff3db, 2.22)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.009
  const fill = new T.HemisphereLight(0xc2dcff, 0x9489ae, 1.4)
  world.add(sun, sun.target, fill)
  function group(parent = world, x = 0, y = 0, z = 0) {
    const a = new T.Group()
    parent.add(a)
    a.position.set(x, y, z)
    return a
  }
  const mat = new Map(),
    geos = new Map()
  const asphalt = 0x555e66,
    cream = 0xb9b8ad,
    ivory = 0xfff6d9,
    soil = 0xc6a77c,
    ink = 0x222738,
    gold = 0xe5b342,
    red = 0xef3822
  const cube = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(1),
    cyl = new T.CylinderGeometry(1, 1, 1, 16),
    cone = new T.CylinderGeometry(0.18, 1, 1, 8)
  function material(c) {
    if (!mat.has(c))
      mat.set(c, new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }))
    return mat.get(c)
  }
  function mesh(p, geo, c, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1) {
    const m = new T.Mesh(geo, typeof c === 'number' ? material(c) : c)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.castShadow = m.receiveShadow = true
    p.add(m)
    return m
  }
  function b(p, c, x, y, z, w, h, d, r = 0) {
    if (!r) return mesh(p, cube, c, x, y, z, w, h, d)
    const key = [w, h, d, r].join()
    if (!geos.has(key)) geos.set(key, new RoundedBoxGeometry(w, h, d, 1, r))
    return mesh(p, geos.get(key), c, x, y, z)
  }
  function batch(p) {
    const sets = new Map()
    for (const a of [...p.children])
      if (a.isMesh) {
        const k = a.geometry.uuid + a.material.uuid
        if (!sets.has(k)) sets.set(k, [])
        sets.get(k).push(a)
      }
    for (const list of sets.values())
      if (list.length > 1) {
        const m = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
        m.castShadow = m.receiveShadow = true
        list.forEach((a, i) => {
          a.updateMatrix()
          m.setMatrixAt(i, a.matrix)
          p.remove(a)
        })
        p.add(m)
      }
  }
  const cam = new T.PerspectiveCamera(44, W / H, 0.035, 330),
    ortho = new T.OrthographicCamera()
  let eye = cam
  function view(a, d, lens = 35, span = 0) {
    eye = span ? ortho : cam
    if (span) {
      const size = span * (P ? 1 : 2.05)
      ortho.left = -size / 2
      ortho.right = size / 2
      ortho.top = (size * H) / W / 2
      ortho.bottom = -ortho.top
      ortho.near = 0.05
      ortho.far = 400
    } else cam.fov = (2 * Math.atan((P ? 18 : 12) / lens) * 180) / pi
    eye.position.set(...a)
    eye.lookAt(...d)
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
    const r = span ? 58 : min(35, max(4, eye.position.distanceTo(new V(...d)) * 0.85))
    sun.target.position.set(...d)
    sun.position.copy(sun.target.position).add(new V(-47, 76, 37))
    Object.assign(sun.shadow.camera, {
      left: -r,
      right: r,
      top: r,
      bottom: -r,
      near: 0.1,
      far: 210,
    })
    sun.shadow.camera.updateProjectionMatrix()
  }
  function draw() {
    renderer.render(world, eye)
    g.drawImage(renderer.domElement, 0, 0, W, H)
  }
  function project(x, y, z) {
    const a = new V(x, y, z).project(eye)
    return [((1 + a.x) * W) / 2, ((1 - a.y) * H) / 2]
  }
  function text(s, y, size, color, maxWidth) {
    st.drawText(s, W / 2, y, {
      family: 'Montserrat',
      weight: 900,
      size,
      align: 'center',
      baseline: 'middle',
      color,
      strokeColor: '#17212a',
      strokeWidth: size * 0.125,
      shadowColor: '#0007',
      shadowBlur: 5,
      maxWidth,
      role: 'caption',
    })
  }
  function captions(t) {
    const sub = subs.find((a) => t >= a[0] && t < a[1])
    if (!sub) return
    const s = sub[2],
      words = s.split(' '),
      lines = [s],
      size = P ? 56 : 51
    g.font = '900 ' + size + 'px Montserrat'
    const w = P ? st.safe.w - 43 : W * 0.7
    if (g.measureText(s).width > w) {
      let k = 1
      for (let i = 1; i < words.length; i++)
        if (
          max(
            g.measureText(words.slice(0, i).join(' ')).width,
            g.measureText(words.slice(i).join(' ')).width,
          ) <
          max(
            g.measureText(words.slice(0, k).join(' ')).width,
            g.measureText(words.slice(k).join(' ')).width,
          )
        )
          k = i
      lines.splice(0, 1, words.slice(0, k).join(' '), words.slice(k).join(' '))
    }
    lines.forEach((a, j) =>
      text(
        a,
        min(H * 0.816, st.safe.bottom - 35) + (j - lines.length + 1) * size * 1.29,
        size,
        '#fffef6',
        w,
      ),
    )
  }

  return {
    world,
    renderer,
    group,
    mesh,
    box: b,
    batch,
    view,
    draw,
    project,
    text,
    captions,
    material,
    cyl,
    cone,
    rock,
  }
}
