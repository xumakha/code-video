// Chạy phim: nạp bối cảnh và diễn viên cần dùng, tính hình thuần theo t, vẽ phụ đề.
import { boot, clamp, ease, lerp } from './kit.js'
import { scenery } from './scenery.js'

/** makeSets(K) → { tên: async () => ({ g, light, props?, update? }) }
 *  makeShots({ K, S, def, scene, dolly }) gọi def(mã, 'bối cảnh', 'diễn viên', run(s, q))
 *  landscape: true cho phim 16:9. Khung chữ rộng K.UW × K.UH (720×1280 hoặc 1280×720). Mỗi tỉ lệ cần góc máy riêng, đọc K.landscape.
 *  cast { mã: [mẫu, tùy chọn] }, mẫu 'hero' là Jax. talk { vai trong timeline: mã diễn viên } để khớp miệng. */
export async function runFilm({ timeline, cast, makeSets, makeShots, talk = {}, cover, landscape = false }) {
  const args = new URLSearchParams(location.search), film = args.has('film'), wide = landscape || args.get('aspect') === '16:9'
  const K = await boot((wide ? 1920 : 1080) / (film ? 1 : 2), { ao: !args.has('noao'), landscape: wide })
  K.props = await K.lib.everyday(); K.scenery = scenery(K)
  const tl = typeof timeline === 'string' ? await (await fetch(timeline)).json() : timeline, dur = tl.at(-1).next
  const S = {}, defs = {}, makers = makeSets(K), words = (v) => v.split(' ').filter(Boolean)
  const def = (id, sets, who, run) => (defs[id] = { sets: words(sets), cast: words(who), run })
  function scene(name, over = {}) {
    for (const s of Object.values(S)) { s.g.visible = false; for (const p of s.props ?? []) p.visible = false }
    const s = S[name]; if (!s) throw Error('cảnh chưa khai báo bối cảnh ' + name)
    s.g.visible = true; for (const p of s.props ?? []) p.visible = true
    K.lights({ ...s.light, ...over }); return s
  }
  const dolly = (a, b, ta, tb, u, fov = 40, o) => K.shoot(K.mix3(a, b, u), K.mix3(ta, tb, u), Array.isArray(fov) ? lerp(...fov, u) : fov, o)
  makeShots({ K, S, def, scene, dolly })
  const ids = args.get('ids')?.split(',') ?? [...tl.map((s) => s.id), ...(cover ? ['cover'] : [])]
  for (const i of ids) if (!defs[i]) throw Error('timeline có mã chưa dựng: ' + i)
  for (const n of new Set(ids.flatMap((i) => defs[i].sets))) S[n] = await makers[n]()
  for (const n of new Set(ids.flatMap((i) => defs[i].cast))) await K.hire(n, ...cast[n])
  function setup(t, id) {
    const k = tl.find((s) => (id ? s.id === id : t < s.next)) ?? tl.at(-1), s = id === 'cover' ? 1 : t - k.start, d = k.next - k.start, who = talk[k.role]
    K.begin(t, who && { id: who, amp: k.amp?.[Math.floor(s * 30)] ?? 0 }, window.log)
    // s giây trong cảnh · q.u 0→1 cả cảnh · q.c(i) giây bắt đầu mảnh phụ đề i · q.blur số lần phơi sáng · q.floor bảng góc trên · q.over(ctx) vẽ thêm
    const q = { t, s, d, u: clamp(s / d), c: (i) => k.cues[Math.min(i, k.cues.length - 1)][0], blur: 1 }
    defs[id === 'cover' ? 'cover' : k.id].run(s, q); q.k = k; return q
  }
  window.draw = (t, clean = false, id) => {
    let q = setup(t, id); const n = film ? q.blur : 1
    K.expose(n, (f) => { const w = setup(t + f / 60, id); if (f === 0) q = w })
    if (!clean) K.overlay((x) => {
      q.over?.(x); if (id === 'cover') return
      if (q.floor) K.indicator(x, q.floor, { arrow: q.arrow ?? 0 })
      const cue = q.k.cues.findLast((a) => a[0] <= q.s); if (cue) K.subtitle(x, cue[1])
    })
    if (id === 'cover' && clean === 'title') K.overlay((x) => cover(x, K))
    return K.canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
  }
  window.setup = setup
  window.info = { shots: tl.map(({ id, start, next }) => ({ id, start, next })), dur, cover: !!cover, credits: K.assets.credits() + '\n' + K.props.credits() }
}
