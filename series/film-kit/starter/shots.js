// Bốn cảnh mẫu: toàn cảnh có phối cảnh sâu, cận mặt thoại, chi tiết đạo cụ có tay chạm, ngoại cảnh cảm xúc.
import { PI, V, clamp, ease, lerp, out, back, span } from '/series/film-kit/kit.js'

export const CAST = { hero: ['hero'], mom: ['grandma', { eyes: 'lashes' }] }

export function makeShots({ K, S, def, scene, dolly }) {
  const { act, reach, shoot, cast } = K
  def('alley', 'alley', 'hero mom', (s, q) => {
    const l = scene('alley'); l.glow.scale.setScalar(1 + 0.05 * Math.sin(q.t * 2))
    act('mom', -0.75, -0.4, PI, 'v_watch', { head: [0.2] })
    // Đi thật: vị trí thay đổi cùng pha bước, tới nơi thì đổi sang tư thế đứng
    const go = Math.min(1, s / 1.1); act('hero', 0.8, lerp(2.0, -0.2, go), PI, go < 1 ? 'travel_walk' : 'v_ponder', { t: s })
    dolly([0.2, 1.4, 7.6], [0, 1.7, 5.4], [0, 2.9, -7], [0, 2.8, -7], ease(q.u * 1.6), 46)
  })
  def('face', 'alley', 'mom', (s, q) => {
    scene('alley', { hemi: [0x8090a8, 0x5a4030, 1.0], key: { c: 0xffc490, i: 2.3, p: [2, 6, -8], t: [0, 0.6, 1], r: 9 }, pts: [[0.8, 3.4, 5, 0xffa050, 14, 9]], fog: [0x1a1410, 0.02], bloom: 0.25 })
    act('mom', 0, 0.2, PI, 'v_watch', { t: 0, face: s < q.c(1) ? 'smile' : 'shock', head: [0.12] })
    shoot([lerp(0.55, 0.4, ease(q.u * 3)), 1.85, lerp(-3.1, -2.7, out(q.u * 2))], [0, 1.86, 0.2], 36) // lướt nhanh rồi dừng ở mặt
  })
  def('box', 'room', 'hero', (s, q) => {
    const l = scene('room', { spot: { c: 0xffd0a0, i: 15, p: [0.5, 3.1, 1.2], t: [0.3, 1, -0.2], a: 1.05, pen: 0.9 } }), open = back(span(s, q.c(1), q.c(1) + 0.4)); l.lid.rotation.x = -1.9 * open
    act('hero', 0.3, -0.62, 0, 'idle', { face: s > q.c(2) ? 'confused' : 'calm', head: [-0.32], shade: false })
    reach(cast.hero, 'Left', 0.62, 1.24 + 0.34 * open, 0.12 - 0.3 * open) // tay chạm nắp hộp
    if (s < q.c(2)) shoot([-0.5, 2.15, 1.9], [0.3, 1.15, 0.1], 40); else shoot([0.75, 2.75, 1.75], [0.25, 1.75, -0.55], 44) // máy cao để nắp hộp không che mặt
  })
  def('field', 'field', 'hero mom', (s, q) => {
    scene('field').update(q.t)
    act('mom', -0.55, 0, PI, 'v_watch', { head: [0.15] }); act('hero', 0.75, 0.15, PI - 0.25, 'idle', { head: [0, 0.4] })
    dolly([0.2, 1.3, 3.4], [0, 2.1, 7.2], [0, 2.1, -6], [0, 3.5, -16], ease(q.u * 1.3), 48)
  })
  def('cover', 'alley', 'hero mom', () => { scene('alley', { spot: { c: 0xffe0b8, i: 30, p: [1.6, 3.6, 5], t: [0.6, 1.7, 0.5], a: 0.42, pen: 0.9 } }); act('mom', -0.55, 0, PI, 'v_watch', { head: [0.2] }); act('hero', 0.6, 0.5, 0.15, 'idle', { face: 'shock' }); shoot([0, 1.6, 4.6], [0, 2.35, -4], 44) })
}
