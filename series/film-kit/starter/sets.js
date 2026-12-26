// Ba bối cảnh mẫu. Mỗi bối cảnh có đủ: nền có vật liệu, khối lớn hai bên, chi tiết lặp, vật nhỏ tiền cảnh, nguồn sáng nhìn thấy được.
import { V, C, PI, TAU, lerp, rnd, pick } from '/series/film-kit/kit.js'
import { look } from '/series/film-kit/looks.js'

export function makeSets(K) {
  const { world, group, box, slab, cyl, ball, panel, floor, tube, batch, neon, std, art, lit, matte, words, halo, pool, ray } = K
  const { grass, terrain, sunDisc, mountains } = K.scenery

  // Ngõ nhỏ ban đêm: hai dãy nhà cao dẫn mắt về nguồn sáng cuối ngõ
  async function alley() {
    const g = group(world), b = batch(g)
    floor(g, await K.surface('cobblestone_floor_08', 5, 9, 0x6b7078, { roughness: 0.42, metalness: 0.1 }), 0, 0, 2, 12, 32)
    for (const s of [-1, 1]) for (let r = -4; r < 6; r++) for (let f = 0; f < 5; f++) {
      const i = r * 7 + f * 3 + (s > 0 ? 50 : 0), x = s * (3.05 + rnd(i) * 0.38), z = 3.4 - r * 2.35, y = f * 1.92, col = pick([0x5a3626, 0x7a4a2c, 0x36505a, 0x465a4c, 0x5b4a3c], i * 1.3)
      b.box(col, x + s * 0.7, y + 0.96, z, 2.3, 1.86, 2.3)
      for (let j = 0; j < 7; j++) b.box(C(col, 0.72).getHex(), x - s * 0.47, y + 0.96, z - 1 + j * 0.33, 0.05, 1.84, 0.07) // sóng tôn
      if (rnd(i * 2.1) > 0.3) { b.box(0x17191d, x - s * 0.49, y + 1.05, z + 0.3, 0.06, 0.86, 0.76); b.box(rnd(i * 5.7) > 0.4 ? [0xffb35a, 1.35] : 0x1a222b, x - s * 0.525, y + 1.05, z + 0.3, 0.03, 0.7, 0.6) } // cửa sổ, [màu, >1] là phát sáng
      if (rnd(i * 4.9) > 0.6) for (let c = 0; c < 4; c++) b.box(pick([0xb8433a, 0xd8c69a, 0x3a7fa8, 0xd59a3a], i + c * 3), x - s * 0.78, y + 0.62, z - 0.7 + c * 0.3, 0.025, 0.5, 0.22) // quần áo phơi
    }
    b.done()
    for (let i = 0; i < 5; i++) { const z = 1.4 - i * 1.6, y = 5.2 + rnd(i) * 1.9, pts = Array.from({ length: 11 }, (_, j) => V(lerp(-2.7, 2.7, j / 10), y - Math.sin((PI * j) / 10) * 0.6, z)); tube(g, 0x0d1014, pts, 0.018, 24); const p = pts[3 + (i % 5)]; ball(g, neon(0xffb35a, 2.1), p.x, p.y - 0.12, p.z, 0.07); halo(g, p.x, p.y - 0.12, p.z, 1.1, 0xff9a3a, 0.34) }
    const glow = ball(g, neon(0xffd890, 2), 0, 4.4, -9, 1.5, 40); glow.material.fog = false
    // Đầu ngõ phía sau lưng máy: cận mặt quay ngược lại vẫn có nền
    slab(g, 0x3b4654, 0, 4, 13.2, 8, 8, 0.4); for (let i = 0; i < 12; i++) panel(g, neon(rnd(i) > 0.4 ? 0xffb35a : 0x5a8fc0, 0.9), -1.8 + (i % 3) * 1.8, 1.4 + Math.floor(i / 3) * 1.7, 12.98, 0.8, 0.95).rotation.y = PI
    halo(g, 0, 4.4, -8.8, 11, 0xffa040, 0.55)
    await K.props.place(g, 'furniture/cardboardBoxClosed', { size: 0.8, at: [-1.85, 0, -1.2], yaw: 0.4 })
    return { g, glow, light: look('alleyNight') }
  }

  // Phòng nhỏ có bàn: đồ nghề cũ, một bóng đèn, cửa sổ xanh
  async function room() {
    const g = group(world), wood = await K.surface('wooden_panels', 1.5, 1, 0xb98a5c)
    floor(g, std(0x4a3426), 0, 0, 0, 8, 8)
    const paper = art(512, 512, (x) => { x.fillStyle = '#6e4a38'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? '30,18,14' : '190,140,100'},.10)`; x.fillRect(rnd(i) * 512, rnd(i * 3) * 512, 20 + rnd(i * 5) * 120, 8 + rnd(i * 7) * 60) } })
    panel(g, matte(paper), 0, 2, -2.2, 8, 4)
    for (let i = -5; i <= 5; i++) box(g, 0x3a261c, i * 0.7, 2, -2.17, 0.05, 4, 0.05)
    slab(g, 0x2c1c14, -1.5, 2.4, -2.14, 1.3, 1.5, 0.1); panel(g, neon(0x4a7fb0, 0.9), -1.5, 2.4, -2.08, 1.1, 1.3); box(g, 0x2c1c14, -1.5, 2.4, -2.05, 0.06, 1.3, 0.05); box(g, 0x2c1c14, -1.5, 2.4, -2.05, 1.1, 0.06, 0.05)
    slab(g, wood, 0.3, 0.8, 0.15, 2.5, 0.12, 1.1); for (const [x, z] of [[-0.8, -0.3], [1.4, -0.3], [-0.8, 0.6], [1.4, 0.6]]) box(g, 0x4a3020, x, 0.38, z, 0.12, 0.76, 0.12)
    cyl(g, 0x1a1512, 0.5, 3.5, 0.3, 0.012, 0.012, 1); cyl(g, 0x3a4a3c, 0.5, 3.05, 0.3, 0.1, 0.36, 0.2); ball(g, neon(0xffc070, 2.4), 0.5, 2.92, 0.3, 0.1); halo(g, 0.5, 2.9, 0.3, 1.5, 0xffa040, 0.4)
    const chest = group(g, 0.3, 0.86, 0.12); slab(chest, 0x4e2f22, 0, 0.02, 0, 0.7, 0.04, 0.45); for (const s of [-1, 1]) { slab(chest, 0x4e2f22, s * 0.33, 0.17, 0, 0.04, 0.3, 0.45); slab(chest, 0x4e2f22, 0, 0.17, s * 0.21, 0.7, 0.3, 0.04) }
    const lid = group(chest, 0, 0.32, -0.22); slab(lid, 0x5f3826, 0, 0.03, 0.22, 0.74, 0.06, 0.49); box(lid, 0xd8a83a, 0, 0.0, 0.47, 0.12, 0.1, 0.03)
    return { g, lid, light: look('lampRoom') }
  }

  // Đồng cỏ: tiền cảnh cỏ và hoa, trung cảnh đồi, hậu cảnh núi ba lớp, mặt trời trước mặt nhân vật
  async function field() {
    const g = group(world), h = (x, z) => { const k = Math.min(1, Math.max(0, (Math.hypot(x, z) - 8) / 16)); return k * (1.1 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.09) + 0.4 * Math.sin(x * 0.23 + z * 0.17)) }
    terrain(g, h, 180, 120, await K.surface('grass_ground', 60, 60, 0x9fd06a, { roughness: 1 }), -40)
    const near = grass(g, 24000, 24, 0.3, { colors: [0x6fbf3a, 0x8fd24a, 0x58a834, 0xa6dc5e], h, z0: -4 })
    const b = batch(g); for (let i = 0; i < 90; i++) { const x = (rnd(i) - 0.5) * 16, z = 2 - rnd(i * 3) * 16; b.box(pick([0xff7a9a, 0xffd84a, 0xffffff, 0xb07aff], i), x, h(x, z) + 0.26, z, 0.09, 0.09, 0.09, rnd(i) * TAU) } b.done()
    mountains(g, [[-52, 13, 0x7f9a86], [-72, 21, 0x93abb4], [-95, 31, 0xb4c9d8]])
    sunDisc(g, 3, 23, -88, 2.4)
    return { g, update: (t) => (near.time.value = t), light: look('sunnyField') }
  }
  return { alley, room, field }
}
