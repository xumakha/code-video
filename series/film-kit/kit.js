// Bộ khung dựng phim dọc: máy quay, đèn, hậu kỳ, khối, chữ, diễn viên, đám đông. Hướng dẫn ở README.md cùng thư mục.
// Mọi thứ phụ thuộc thời gian đều nhận t từ ngoài vào. Không dùng Math.random hay Date.
import * as T from 'three'
import { EffectComposer } from '/node_modules/three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from '/node_modules/three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from '/node_modules/three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from '/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from '/node_modules/three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from '/node_modules/three/examples/jsm/postprocessing/ShaderPass.js'
import { RoomEnvironment } from '/node_modules/three/examples/jsm/environments/RoomEnvironment.js'
import { RGBELoader } from '/node_modules/three/examples/jsm/loaders/RGBELoader.js'
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { townLibrary } from '/series/town-kit/library.js'
import { seriesHero } from '/series/town-kit/series-hero.js'
import { createVillage } from '/series/village.js'
import { sceneAssets } from '/series/town-kit/scene-assets/library.js'
import { contactPoses } from '/series/town-kit/contact-poses.js'

export { T }
export const PI = Math.PI, TAU = 2 * PI
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const C = (h, k = 1) => new T.Color(h).multiplyScalar(k)
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x) }
export const out = (x) => 1 - (1 - clamp(x)) ** 3
export const inn = (x) => clamp(x) ** 3
export const back = (x) => { x = clamp(x); return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2 }
export const span = (t, a, b) => clamp((t - a) / (b - a))
export const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const pick = (list, i) => list[Math.floor(rnd(i) * list.length)]

export async function boot(width, { ao = true, landscape = false } = {}) {
  const height = Math.round(landscape ? (width * 9) / 16 : (width * 16) / 9)
  const UW = landscape ? 1280 : 720, UH = landscape ? 720 : 1280 // hệ tọa độ vẽ chữ
  const world = new T.Scene()
  const cam = new T.PerspectiveCamera(40, width / height, 0.05, 420)
  const gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  gl.setPixelRatio(1)
  gl.setSize(width, height)
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  gl.toneMapping = T.NeutralToneMapping

  const font = await new FontFace('Mont', 'url(/valley-ta/Montserrat-Black.ttf)').load()
  document.fonts.add(font)

  // ---------- Đèn: số lượng cố định để không phải dịch lại shader khi đổi cảnh ----------
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 1)
  const key = new T.DirectionalLight(0xffffff, 1)
  const rim = new T.DirectionalLight(0xffffff, 0)
  const spot = new T.SpotLight(0xffffff, 0, 60, 0.6, 0.6, 1.2)
  const pts = Array.from({ length: 4 }, () => new T.PointLight(0xffffff, 0, 10, 1.7))
  key.castShadow = spot.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  spot.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.025
  spot.shadow.bias = -0.0006
  spot.shadow.normalBias = 0.02
  world.add(hemi, key, key.target, rim, rim.target, spot, spot.target, ...pts)

  const pmrem = new T.PMREMGenerator(gl)
  const indoor = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const assets = await sceneAssets()
  const skies = {}, skyEnv = {}
  await Promise.all([['day', 'kloofendal_48d_partly_cloudy_puresky'], ['dusk', 'qwantani_dusk_2_puresky'], ['grey', 'kloofendal_overcast_puresky']].map(async ([k, id]) => {
    assets.used.add(id)
    const t = await new RGBELoader().loadAsync('/external/' + assets.catalog[id].sky)
    t.mapping = T.EquirectangularReflectionMapping
    skies[k] = t
    skyEnv[k] = pmrem.fromEquirectangular(t).texture
  }))
  world.fog = new T.FogExp2(0x000000, 0.01)
  const plainBg = new T.Color(0x000000)

  let eyeLight = 1
  // Đặt lại toàn bộ đèn mỗi khung hình, tránh rò trạng thái từ cảnh trước.
  function lights(o = {}) {
    const [sky, ground, hi] = o.hemi ?? [0xffffff, 0x808080, 1]
    hemi.color.set(sky); hemi.groundColor.set(ground); hemi.intensity = hi
    const k = { c: 0xffffff, i: 0, p: [4, 8, 6], t: [0, 0, 0], r: 8, far: 60, ...o.key }
    key.color.set(k.c); key.intensity = k.i
    key.position.set(...k.p); key.target.position.set(...k.t)
    const sc = key.shadow.camera
    if (sc.right !== k.r || sc.far !== k.far) {
      Object.assign(sc, { left: -k.r, right: k.r, top: k.r, bottom: -k.r, near: 0.5, far: k.far })
      sc.updateProjectionMatrix()
    }
    const m = { c: 0xffffff, i: 0, p: [-3, 5, -6], t: [0, 1, 0], ...o.rim }
    rim.color.set(m.c); rim.intensity = m.i; rim.position.set(...m.p); rim.target.position.set(...m.t)
    const s = { c: 0xffffff, i: 0, p: [0, 8, 4], t: [0, 0, 0], a: 0.6, pen: 0.6, d: 60, ...o.spot }
    spot.color.set(s.c); spot.intensity = s.i; spot.position.set(...s.p); spot.target.position.set(...s.t)
    spot.angle = s.a; spot.penumbra = s.pen; spot.distance = s.d
    pts.forEach((l, i) => {
      const q = o.pts?.[i]
      l.intensity = q ? q[4] : 0
      if (q) { l.position.set(q[0], q[1], q[2]); l.color.set(q[3]); l.distance = q[5] ?? 10 }
    })
    world.fog.color.set(o.fog?.[0] ?? 0x000000)
    world.fog.density = o.fog?.[1] ?? 0
    const bg = o.bg ?? 0x05070d
    if (typeof bg === 'string') {
      world.background = skies[bg]
      world.backgroundIntensity = o.bgi ?? 1
      world.backgroundBlurriness = o.blur ?? 0
      world.backgroundRotation.set(0, o.turn ?? 0, 0)
    } else { plainBg.set(bg); world.background = plainBg; world.backgroundIntensity = 1; world.backgroundBlurriness = 0 }
    world.environment = o.env && o.env !== 'room' ? skyEnv[o.env] : indoor
    world.environmentIntensity = o.envi ?? 0.3
    world.environmentRotation.set(0, o.turn ?? 0, 0)
    gl.toneMappingExposure = o.expo ?? 1
    bloom.strength = (o.bloom ?? 0.32) * 0.6
    bloom.radius = o.bloomR ?? 0.55
    bloom.threshold = o.bloomT ?? 1
    grade.uniforms.sat.value = o.sat ?? 1.08
    grade.uniforms.con.value = o.con ?? 1.06
    grade.uniforms.vig.value = o.vig ?? 0.3
    grade.uniforms.tint.value.set(...(o.tint ?? [1, 1, 1]))
    grade.uniforms.flash.value = 0
    grade.uniforms.black.value = 0
    aoPass.enabled = ao && (o.ao ?? true)
    aoPass.blendIntensity = o.aoi ?? 0.85
    eyeLight = o.eye ?? 1
  }

  // ---------- Hậu kỳ ----------
  const target = new T.WebGLRenderTarget(width, height, { samples: 4, type: T.HalfFloatType })
  const composer = new EffectComposer(gl, target)
  composer.addPass(new RenderPass(world, cam))
  const aoPass = new GTAOPass(world, cam, width, height)
  aoPass.updateGtaoMaterial({ radius: 0.34, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false })
  aoPass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.4, rings: 2, samples: 12 })
  // Hào quang, mặt nạ biểu cảm và vật trong suốt không được đổ bóng AO.
  aoPass.overrideVisibility = function () {
    const cache = this._visibilityCache
    world.traverse((o) => {
      cache.set(o, o.visible)
      if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO || (o.isMesh && o.material.transparent)) o.visible = false
    })
  }
  composer.addPass(aoPass)
  const bloom = new UnrealBloomPass(new T.Vector2(width / 2, height / 2), 0.3, 0.5, 1)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, vig: { value: 0.3 }, tint: { value: V(1, 1, 1) }, flash: { value: 0 }, black: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float sat,con,vig,flash,black;uniform vec3 tint;varying vec2 vUv;
    void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*tint;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
    c=mix(c,c*c*(3.-2.*c),clamp((con-1.)*2.2,0.,1.));vec2 q=vUv-.5;q.x*=.82;c*=1.-vig*smoothstep(.28,.82,length(q));
    c=mix(c,vec3(1.,.985,.94),flash);c*=1.-black;gl_FragColor=vec4(c,1.);}`,
  })
  composer.addPass(grade)

  // ---------- Khối và vật liệu ----------
  const add = (p, o, x = 0, y = 0, z = 0) => { p.add(o); o.position.set(x, y, z); return o }
  const group = (p, x = 0, y = 0, z = 0) => add(p, new T.Group(), x, y, z)
  const mats = new Map()
  function std(color, opts = {}) {
    const id = color + JSON.stringify(opts)
    if (!mats.has(id)) mats.set(id, new T.MeshStandardMaterial({ color, roughness: 0.82, ...opts }))
    return mats.get(id)
  }
  // Vật phát sáng: k > 1 cho hào quang khi qua hậu kỳ.
  function neon(color, k = 1.6) {
    const id = 'n' + color + '/' + k
    if (!mats.has(id)) mats.set(id, new T.MeshBasicMaterial({ color: C(color, k) }))
    return mats.get(id)
  }
  const asMat = (m) => (typeof m === 'number' ? std(m) : m)
  const cube = new T.BoxGeometry(), quad = new T.PlaneGeometry(), geos = new Map()
  const geo = (id, make) => { if (!geos.has(id)) geos.set(id, make()); return geos.get(id) }
  function mesh(p, g, m, x = 0, y = 0, z = 0) {
    const o = add(p, new T.Mesh(g, asMat(m)), x, y, z)
    o.castShadow = o.receiveShadow = !(o.material.isMeshBasicMaterial)
    return o
  }
  const box = (p, m, x, y, z, w, h, d) => { const o = mesh(p, cube, m, x, y, z); o.scale.set(w, h, d); return o }
  const slab = (p, m, x, y, z, w, h, d, r = 0.04) => mesh(p, geo(['s', w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 3, r)), m, x, y, z)
  const cyl = (p, m, x, y, z, a, b, h, n = 28) => mesh(p, geo(['c', a, b, h, n].join(), () => new T.CylinderGeometry(a, b, h, n)), m, x, y, z)
  const ball = (p, m, x, y, z, r, n = 24) => mesh(p, geo(['b', r, n].join(), () => new T.SphereGeometry(r, n, Math.round(n * 0.7))), m, x, y, z)
  const ring = (p, m, x, y, z, r, w, n = 48) => mesh(p, geo(['t', r, w, n].join(), () => new T.TorusGeometry(r, w, 10, n)), m, x, y, z)
  function panel(p, m, x, y, z, w, h) { const o = mesh(p, quad, m, x, y, z); o.scale.set(w, h, 1); o.castShadow = false; return o }
  function floor(p, m, x, y, z, w, d) { const o = panel(p, m, x, y, z, w, d); o.rotation.x = -PI / 2; return o }
  function rod(p, m, a, b, r = 0.03, n = 10) {
    const o = mesh(p, geo('rod' + n, () => new T.CylinderGeometry(1, 1, 1, n)), m)
    o.position.copy(a).lerp(b, 0.5)
    o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
    o.scale.set(r, a.distanceTo(b), r)
    return o
  }
  const tube = (p, m, points, r = 0.05, seg = 32) => mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), seg, r, 8), m)

  // Gom khối lặp lại thành InstancedMesh để cảnh nhiều chi tiết vẫn nhẹ.
  const paint = new T.MeshStandardMaterial({ roughness: 0.82 })
  const glow = new T.MeshBasicMaterial()
  const dummy = new T.Object3D()
  function batch(parent) {
    const rows = new Map()
    function push(shape, m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
      const lit = typeof m === 'number', hot = Array.isArray(m)
      const material = lit ? paint : hot ? glow : m
      const id = shape + '/' + material.uuid
      if (!rows.has(id)) rows.set(id, { shape, material, list: [], colors: [] })
      dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.set(w, h, d); dummy.updateMatrix()
      const e = rows.get(id)
      e.list.push(dummy.matrix.clone())
      if (lit) e.colors.push(C(m)); else if (hot) e.colors.push(C(m[0], m[1]))
    }
    return {
      box: (m, ...a) => push('box', m, ...a),
      cyl: (m, x, y, z, r, h, ry = 0, rx = 0, rz = 0) => push('cyl', m, x, y, z, r * 2, h, r * 2, ry, rx, rz),
      done() {
        for (const e of rows.values()) {
          const g = e.shape === 'box' ? cube : geo('unitcyl', () => new T.CylinderGeometry(0.5, 0.5, 1, 18))
          const o = new T.InstancedMesh(g, e.material, e.list.length)
          e.list.forEach((m, i) => { o.setMatrixAt(i, m); if (e.colors.length) o.setColorAt(i, e.colors[i]) })
          o.castShadow = o.receiveShadow = !e.material.isMeshBasicMaterial
          o.computeBoundingSphere()
          parent.add(o)
        }
      },
    }
  }

  // ---------- Vẽ trên canvas ----------
  function art(w, h, draw, opts = {}) {
    const el = document.createElement('canvas')
    el.width = w; el.height = h
    const x = el.getContext('2d')
    draw(x, w, h)
    const t = new T.CanvasTexture(el)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    t.generateMipmaps = opts.mip ?? true
    t.userData.redraw = (fn) => { x.clearRect(0, 0, w, h); fn(x, w, h); t.needsUpdate = true }
    return t
  }
  const lit = (map, k = 1, opts = {}) => new T.MeshBasicMaterial({ map, color: C(0xffffff, k), ...opts })
  const matte = (map, opts = {}) => new T.MeshStandardMaterial({ map, roughness: 0.86, ...opts })
  function words(x, msg, px, py, size, color = '#fff', { max, align = 'center', stroke, width: sw = 0.16, spacing = 0 } = {}) {
    x.font = size + 'px Mont'; x.textAlign = align; x.textBaseline = 'middle'; x.lineJoin = 'round'
    if (x.letterSpacing !== undefined) x.letterSpacing = spacing + 'px'
    if (stroke) { x.lineWidth = size * sw; x.strokeStyle = stroke; x.strokeText(msg, px, py, max) }
    x.fillStyle = color
    x.fillText(msg, px, py, max)
    if (x.letterSpacing !== undefined) x.letterSpacing = '0px'
  }
  const soft = art(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [p, a] of [[0, 1], [0.17, 0.74], [0.45, 0.27], [0.75, 0.06], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`)
    x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  })
  function halo(p, x, y, z, size, color = 0xffab38, opacity = 0.6, k = 1) {
    const o = add(p, new T.Sprite(new T.SpriteMaterial({ map: soft, color: C(color, k), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity })), x, y, z)
    o.scale.set(size, size, 1)
    return o
  }
  function pool(p, x, y, z, w, d, opacity = 0.5, color = 0x06060c) {
    const o = floor(p, new T.MeshBasicMaterial({ map: soft, color, transparent: true, opacity, depthWrite: false }), x, y, z, w, d)
    o.receiveShadow = false
    return o
  }
  // Tia sáng mềm: hai tấm giao nhau, mờ dần về cuối.
  const shaftMap = art(64, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g; x.fillRect(0, 0, 64, 256)
    x.globalCompositeOperation = 'destination-in'
    const s = x.createLinearGradient(0, 0, 64, 0)
    s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(0.5, 'rgba(0,0,0,1)'); s.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = s; x.fillRect(0, 0, 64, 256)
  })
  function ray(p, x, y, z, w, h, color = 0xffd9a0, opacity = 0.25, rz = 0) {
    const g = group(p, x, y, z)
    const m = new T.MeshBasicMaterial({ map: shaftMap, color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })
    for (const a of [0, PI / 2]) { const o = panel(g, m, 0, -h / 2, 0, w, h); o.rotation.y = a }
    g.rotation.z = rz
    g.userData.mat = m
    return g
  }

  const textures = {}
  async function surface(id, u = 1, v = 1, color = 0xffffff, opts = {}) {
    textures[id] ??= Promise.all([assets.texture(id), assets.texture(id, 'nor_gl')])
    const [map, normalMap] = (await textures[id]).map((t) => { const c = t.clone(); c.repeat.set(u, v); c.needsUpdate = true; return c })
    return new T.MeshStandardMaterial({ map, normalMap, color, roughness: 0.85, normalScale: new T.Vector2(0.6, 0.6), ...opts })
  }

  // ---------- Diễn viên ----------
  const lib = await townLibrary()
  const rig = createVillage(world, cam, { isPortrait: !landscape, W: UW, H: UH }, [])
  const poses = contactPoses(T)
  const cast = {}
  const masks = []
  async function hire(id, model, opts = {}) {
    const a = model === 'hero' ? await seriesHero(lib, world, rig) : await lib.actor(world, model, { rig, ...opts })
    a.base = a.root.scale.x
    a.root.visible = false
    a.root.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial) masks.push(o.material) })
    cast[id] = a
    return a
  }
  const shades = Array.from({ length: 16 }, () => pool(world, 0, 0, 0, 2.1, 1.3, 0.5))
  let clock = 0, shadeN = 0, talk = null, log = null
  function begin(t, voice, record) {
    clock = t; talk = voice; shadeN = 0; log = record
    for (const a of Object.values(cast)) a.root.visible = false
    for (const s of shades) s.visible = false
  }
  function act(id, x, z, yaw = 0, clip = 'idle', o = {}) {
    const a = cast[id], g = a.root
    g.visible = true
    g.position.set(x, o.y ?? 0, z)
    g.rotation.set(o.rx ?? 0, yaw, o.rz ?? 0, 'YXZ')
    g.scale.setScalar(a.base * (o.size ?? 1))
    const phase = o.t ?? clock
    a.play(clip, phase, { series: true, clock, blink: o.blink ?? true, face: o.face, gaze: o.gaze ?? 0, loop: o.loop, amp: talk?.id === id ? talk.amp : 0, blinkOffset: id.charCodeAt(0) * 0.31 })
    if (o.head) { a.joints.Head.rotation.x += o.head[0]; a.joints.Head.rotation.y += o.head[1] ?? 0; a.joints.Head.rotation.z += o.head[2] ?? 0 }
    if (o.shade !== false && shadeN < shades.length) {
      const s = shades[shadeN++]
      s.visible = true
      s.position.set(x, (o.y ?? 0) + 0.015, z)
      s.scale.set(2 * (o.size ?? 1), 1.25 * (o.size ?? 1), 1)
    }
    log?.(id, clip, x, z, phase)
    g.updateMatrixWorld(true)
    return a
  }
  const at = (a, part = 'Head', y = 0, z = 0, x = 0) => a.parts[part].localToWorld(V(x, y, z))
  const hand = (a, side = 'Right') => at(a, side + ' Arm', -0.86)
  const shoulder = (a, side = 'Right') => a.joints[side + ' Arm'].getWorldPosition(V())
  // Đưa tay tới một điểm trong hệ cảnh. w trộn với tư thế đang có.
  function reach(a, side, x, y, z, w = 1) {
    const j = a.joints[side + ' Arm'], old = j.quaternion.clone()
    const q = poses.reach(a, side, V(x, y, z))
    if (w < 1) { j.quaternion.copy(old.slerp(j.quaternion.clone(), w)); a.root.updateMatrixWorld(true); return hand(a, side) }
    a.root.updateMatrixWorld(true)
    return q
  }
  // Chân trần: trả về [trái, phải], gọi (true) để cởi giày.
  function barefoot(a, skin = [0.93, 0.62, 0.45]) {
    return ['Left', 'Right'].map((side) => {
      const part = a.parts[side + ' Leg'], bare = part.material.clone(), shod = part.material
      bare.onBeforeCompile = (s) => {
        s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=position.y;')
        s.fragmentShader = 'varying float vY;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nif(vY<-.55)diffuseColor.rgb=vec3(${skin});`)
      }
      return (on) => { part.material = on ? bare : shod }
    })
  }

  // ---------- Đám đông R6 dựng bằng InstancedMesh ----------
  const crowdFace = art(128, 128, (x) => {
    x.fillStyle = '#17131a'
    for (const k of [-1, 1]) { x.beginPath(); x.ellipse(64 + k * 21, 50, 7, 12, 0, 0, TAU); x.fill() }
    x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = '#17131a'
    x.beginPath(); x.arc(64, 66, 22, 0.35, PI - 0.35); x.stroke()
  })
  const headGeo = new T.LatheGeometry([[0, -0.27], [0.21, -0.27], [0.27, -0.21], [0.27, 0.21], [0.21, 0.27], [0, 0.27]].map(([a, b]) => new T.Vector2(a, b)), 18)
  const hairGeo = new T.SphereGeometry(0.315, 14, 9, 0, TAU, 0, PI * 0.46)
  const hairLong = (() => { const g = new T.CylinderGeometry(0.3, 0.33, 0.62, 14, 1, false, PI * 0.42, PI * 1.16); g.translate(0, -0.1, 0); return g })()
  const faceGeo = new T.CylinderGeometry(0.276, 0.276, 0.44, 14, 1, true, -0.8, 1.6)
  const SKIN = [0xf0c094, 0xe0a878, 0xc98a5c, 0x9c6440, 0xf6d0ac]
  const SHIRT = [0xd8433b, 0x2f78c8, 0xf0b63a, 0x3fa66a, 0x8a55c0, 0xe8e2d4, 0xe27a35, 0x2b3a55, 0xe06a9a, 0x4db7b5, 0x6b4a34, 0x9aa7b8]
  const PANTS = [0x22304a, 0x2a2a30, 0x5a4632, 0x3c4f6e, 0x6f6a62, 0x1c2430]
  const HAIR = [0x1c1618, 0x3a241a, 0x6e4426, 0xb98a48, 0x8a8a92, 0x2b1a14, 0x7c2f22]
  function crowd(parent, n, { seed = 0, scale = 1, shirts = SHIRT, pants = PANTS } = {}) {
    const mat = new T.MeshStandardMaterial({ roughness: 0.85 })
    const parts = {}
    const make = (id, g, material = mat) => { const o = new T.InstancedMesh(g, material, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); parts[id] = o; return o }
    for (const id of ['torso', 'armR', 'armL', 'legR', 'legL']) make(id, cube)
    make('head', headGeo); make('hair', hairGeo); make('long', hairLong)
    const f = make('face', faceGeo, new T.MeshBasicMaterial({ map: crowdFace, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    f.castShadow = f.receiveShadow = false
    for (let i = 0; i < n; i++) {
      const s = seed * 97 + i, shirt = C(pick(shirts, s * 1.7)), skin = C(pick(SKIN, s * 2.3)), leg = C(pick(pants, s * 3.1)), hair = C(pick(HAIR, s * 4.7))
      const sleeve = rnd(s * 5.3) > 0.45
      parts.torso.setColorAt(i, shirt); parts.armR.setColorAt(i, sleeve ? shirt : skin); parts.armL.setColorAt(i, sleeve ? shirt : skin)
      parts.legR.setColorAt(i, leg); parts.legL.setColorAt(i, leg); parts.head.setColorAt(i, skin)
      parts.hair.setColorAt(i, hair); parts.long.setColorAt(i, hair)
    }
    const root = new T.Matrix4(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = V(1, 1, 1), zero = new T.Matrix4().makeScale(0, 0, 0)
    const put = (id, i, px, py, pz, rx, sx, sy, sz, drop = 0, rz = 0) => {
      m.compose(V(px, py, pz), q.setFromEuler(e.set(rx, 0, rz)), one)
      const local = new T.Matrix4().makeTranslation(0, -drop, 0).multiply(new T.Matrix4().makeScale(sx, sy, sz))
      parts[id].setMatrixAt(i, root.clone().multiply(m).multiply(local))
    }
    return {
      n, parts,
      // step: pha bước chân, arms: 0 thả lỏng, 1 giơ cao; tall: tỉ lệ người
      set(i, x, y, z, yaw, { step = 0, stride = 0.7, arms = 0, tall = 1, lean = 0, nod = 0 } = {}) {
        const s = scale * tall
        const sw = Math.sin(step) * stride, bob = Math.abs(Math.sin(step)) * 0.05 * (stride > 0 ? 1 : 0)
        root.compose(V(x, y + bob * s, z), q.setFromEuler(e.set(lean, yaw, 0, 'YXZ')).clone(), V(s, s, s))
        e.order = 'XYZ'
        put('torso', i, 0, 1.32, 0, 0, 0.88, 0.88, 0.44)
        put('legR', i, 0.22, 0.88, 0, -sw, 0.43, 0.88, 0.43, 0.44)
        put('legL', i, -0.22, 0.88, 0, sw, 0.43, 0.88, 0.43, 0.44)
        const lift = arms * 2.7
        put('armR', i, 0.665, 1.64, 0, sw * 0.9 - lift, 0.43, 0.88, 0.43, 0.32, arms * 0.25)
        put('armL', i, -0.665, 1.64, 0, -sw * 0.9 - lift, 0.43, 0.88, 0.43, 0.32, -arms * 0.25)
        put('head', i, 0, 2.03, 0, nod, 1, 1, 1)
        put('face', i, 0, 2.03, 0, nod, 1, 1, 1)
        const long = rnd(seed * 31 + i * 7.7) > 0.55
        const crop = () => { m.compose(V(0, 2.16, -0.02), q.setFromEuler(e.set(nod, 0, 0)), V(1, 0.5, 1)); parts.long.setMatrixAt(i, root.clone().multiply(m)) }
        put('hair', i, 0, 2.1, -0.02, nod, 1, 1, 1)
        if (long) put('long', i, 0, 2.03, -0.02, nod, 1, 1, 1); else crop()
      },
      hide(i) { for (const o of Object.values(parts)) o.setMatrixAt(i, zero) },
      commit() { for (const o of Object.values(parts)) o.instanceMatrix.needsUpdate = true },
    }
  }

  // ---------- Máy quay ----------
  function shoot(p, t, fov = 40, { shake = 0, roll = 0 } = {}) {
    const [x, y, z] = p.isVector3 ? p.toArray() : p, [a, b, c] = t.isVector3 ? t.toArray() : t
    const h = (k, w) => Math.sin(clock * w + k * 2.1) * 0.6 + Math.sin(clock * w * 1.73 + k * 5.3) * 0.4
    const s = 0.006 + shake * 0.12, w = shake ? 31 : 1.3
    cam.position.set(x + h(1, w) * s, y + h(2, w) * s, z)
    cam.lookAt(a + h(3, w * 0.8) * s * 0.7, b + h(4, w * 0.9) * s * 0.7, c)
    cam.rotateZ(roll)
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k))

  // ---------- Khung chữ và xuất hình ----------
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  document.body.append(canvas)
  const ctx = canvas.getContext('2d', { willReadFrequently: false })
  const U = width / UW

  function render() {
    for (const m of masks) m.color.setScalar(eyeLight)
    composer.render()
  }
  // Nhòe chuyển động: trung bình n lần dựng trong một khung.
  function expose(n, sample) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    for (let i = 0; i < n; i++) {
      sample(i / n)
      render()
      ctx.globalAlpha = 1 / (i + 1)
      ctx.drawImage(gl.domElement, 0, 0, width, height)
    }
    ctx.globalAlpha = 1
  }
  function overlay(fn) { ctx.setTransform(U, 0, 0, U, 0, 0); fn(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0) }

  // Phụ đề: chữ trong [ngoặc] tô vàng.
  function subtitle(x, text, tint = '#ffd84a') {
    const size = landscape ? 44 : 50, y = landscape ? 630 : 996
    x.font = size + 'px Mont'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.textAlign = 'left'
    const runs = text.split(/(\[[^\]]*\])/).filter(Boolean).map((s) => (s[0] === '[' ? [s.slice(1, -1), tint] : [s, '#ffffff']))
    const total = runs.reduce((a, [s]) => a + x.measureText(s).width, 0)
    const k = Math.min(1, (UW - 80) / total)
    x.save(); x.translate(UW / 2, y); x.scale(k, k); x.translate(-total / 2, 0)
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 9; x.shadowOffsetY = 3
    let p = 0
    x.lineWidth = 11; x.strokeStyle = '#0a0d18'
    for (const [s] of runs) { x.strokeText(s, p, 0); p += x.measureText(s).width }
    x.shadowColor = 'transparent'
    p = 0
    for (const [s, col] of runs) { x.fillStyle = col; x.fillText(s, p, 0); p += x.measureText(s).width }
    x.restore()
  }
  // Bảng số tầng kiểu thang máy, cho biết đang ở đâu.
  function indicator(x, text, { arrow = 0, color = '#ffb84a', pop = 1, blink = 1 } = {}) {
    x.save()
    x.font = '38px Mont'; x.textBaseline = 'middle'; x.textAlign = 'left'
    const tw = x.measureText(text).width, w = tw + (arrow ? 112 : 64), h = 66
    x.translate(UW / 2, landscape ? 62 : 104); x.scale(pop, pop)
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 4
    x.fillStyle = 'rgba(10,13,22,.9)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 15); x.fill()
    x.shadowColor = 'transparent'
    x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,255,255,.16)'; x.stroke()
    x.globalAlpha = blink
    x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 12
    x.fillText(text, -w / 2 + (arrow ? 80 : 32), 2)
    if (arrow) {
      const o = (clock * 34) % 9
      x.translate(-w / 2 + 44, 0)
      for (const i of [0, 1]) {
        x.globalAlpha = blink * (i ? 0.45 : 1)
        const yy = -arrow * (i * 15 - 7) + arrow * -o * 0.35
        x.beginPath(); x.moveTo(-14, yy + arrow * 7); x.lineTo(14, yy + arrow * 7); x.lineTo(0, yy - arrow * 8); x.closePath(); x.fill()
      }
    }
    x.restore()
  }

  return {
    world, cam, gl, composer, grade, bloom, aoPass, skies, assets, lib, rig, poses, cast, canvas, ctx, width, height, U, UW, UH, landscape,
    lights, add, group, std, neon, mesh, box, slab, cyl, ball, ring, panel, floor, rod, tube, batch, geo, cube, quad,
    art, lit, matte, words, soft, halo, pool, ray, surface, hire, begin, act, at, hand, shoulder, reach, barefoot, crowd,
    shoot, mix3, render, expose, overlay, subtitle, indicator, get clock() { return clock },
  }
}
