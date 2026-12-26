// Ngoại cảnh dùng chung: cỏ đung đưa, địa hình nhấp nhô, đĩa mặt trời, dãy núi nhiều lớp.
import { T, V, C, PI, TAU, clamp, lerp, rnd, pick } from './kit.js'

export function scenery(K) {
  const { group, ball, neon, halo, mesh, std } = K
  // Cỏ đung đưa bằng shader, cùng một đồng hồ với phim
  function grass(p, n, R, height, { colors, keep = () => true, h = () => 0, blade = 0.02, seed = 1, z0 = 0 }) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 0.45, 0.6, 0.06, -0.55, 0.6, 0.06, 0, 1, 0.2], 3))
    g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3))
    g.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4])
    const time = { value: 0 }, m = new T.MeshStandardMaterial({ roughness: 0.9, side: T.DoubleSide })
    m.onBeforeCompile = (s) => {
      s.uniforms.time = time
      s.vertexShader = 'uniform float time;varying float vH;\n' + s.vertexShader.replace('#include <project_vertex>', `vH=position.y;
        vec4 mvPosition=instanceMatrix*vec4(transformed,1.);float ww=position.y*position.y*.16*length(instanceMatrix[1].xyz);
        mvPosition.x+=ww*(sin(time*1.7+mvPosition.x*.6+mvPosition.z*.4)+.4*sin(time*4.1+mvPosition.x*2.3));
        mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)
      s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.45+.8*vH;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    }
    const o = new T.InstancedMesh(g, m, n), d = new T.Object3D()
    let k = 0
    for (let i = 0; k < n && i < n * 3; i++) {
      const a = TAU * rnd(i * 1.7 + seed), r = R * rnd(i * 2.9 + seed) ** 0.62, x = Math.cos(a) * r, z = z0 + Math.sin(a) * r
      if (!keep(x, z)) continue
      const s = height * (0.55 + 0.8 * rnd(i * 4.3))
      d.position.set(x, h(x, z) - 0.01, z); d.rotation.set(0, TAU * rnd(i * 5.9), 0); d.scale.set(blade * (0.7 + 0.7 * rnd(i)), s, s); d.updateMatrix()
      o.setMatrixAt(k, d.matrix); o.setColorAt(k, C(pick(colors, i * 3.7), 0.85 + 0.3 * rnd(i * 7))); k++
    }
    o.count = k; o.receiveShadow = true; o.frustumCulled = false; o.userData.noAO = true
    p.add(o)
    return { o, time }
  }
  function terrain(p, h, size, seg, mat, z0 = 0) {
    const g = new T.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2); g.translate(0, 0, z0)
    const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, h(a.getX(i), a.getZ(i))); g.computeVertexNormals()
    const o = new T.Mesh(g, mat); o.receiveShadow = true; p.add(o); return o
  }

  const sunDisc = (p, x, y, z, s) => { const g = group(p, x, y, z); const c = ball(g, neon(0xfff6da, 7), 0, 0, 0, s * 0.5, 24); c.material.fog = false; g.userData.h = [halo(g, 0, 0, 0, s * 7, 0xffe2a0, 0.75), halo(g, 0, 0, 0, s * 18, 0xffcf80, 0.3)]; return g }
  // Núi xếp lớp: càng xa càng nhạt và ngả màu trời. layers: [[z, cao, màu], ...]
  function mountains(p, layers, { seed = 3, n = 9, spread = 0.95 } = {}) {
    layers.forEach(([z, h, color], l) => {
      for (let i = 0; i < n; i++) {
        const k = seed * 31 + l * 17 + i, s = h * (0.42 + 0.75 * rnd(k * 1.37)), g = new T.ConeGeometry(s * 0.75, s, 9, 5), a = g.attributes.position
        for (let j = 0; j < a.count; j++) { const y = a.getY(j) / s + 0.5; if (y < 0.98) { a.setX(j, a.getX(j) * (0.82 + 0.4 * rnd(k + j * 1.3))); a.setZ(j, a.getZ(j) * (0.82 + 0.4 * rnd(k + j * 2.1))) } }
        const flat = g.toNonIndexed(); flat.computeVertexNormals()
        const o = mesh(p, flat, std(color, { flatShading: true }), (i - (n - 1) / 2) * h * spread + h * 1.1 * (rnd(k * 2.3) - 0.5), s * 0.42, z); o.castShadow = false; o.userData.noAO = true
      }
    })
  }
  return { grass, terrain, sunDisc, mountains }
}
