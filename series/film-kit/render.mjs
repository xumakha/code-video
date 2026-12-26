#!/usr/bin/env node
// Dựng phim bằng film-kit. <trang> là thư mục chứa index.html, ví dụ episodes/<slug>. Kết quả nằm ở out/<tên thư mục>/.
//   node series/film-kit/render.mjs still  <trang> all|mã,mã [.12,.5,.9]   ảnh thử + sheet1.jpg, sheet2.jpg...
//   node series/film-kit/render.mjs check  <trang>                         tìm nhân vật bước tại chỗ
//   node series/film-kit/render.mjs film   <trang> [khung đầu] [khung cuối] JPEG 1080×1920; khung có sẵn được giữ lại. Thêm --wide để thử 16:9
//   node series/film-kit/render.mjs encode <trang> mix.wav ra.mp4          ghép MP4 rồi kiểm số khung, khung đen, đứng hình
import { launchHeadlessBrowser } from '../../core/render/browser.mjs'
import { startStaticServer } from '../../core/render/server.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync as run, spawnSync } from 'node:child_process'
const wide = process.argv.includes('--wide'), [mode, dir, a, b] = process.argv.slice(2).filter((v) => v !== '--wide')
if (!['still', 'check', 'film', 'encode'].includes(mode) || !dir) { console.error('Cách dùng: node series/film-kit/render.mjs still|check|film|encode <trang> ...'); process.exit(2) }
const page = dir.replace(/\/$/, ''), D = `out/${path.basename(page)}/`, pad = (n, k) => String(n).padStart(k, '0'); fs.mkdirSync(D, { recursive: true })
if (mode === 'encode') {
  const files = fs.readdirSync(D + 'frames').filter((f) => /^f\d{5}\.jpg$/.test(f)).sort(), N = files.length
  files.forEach((f, i) => { if (f !== `f${pad(i, 5)}.jpg`) throw Error('thiếu khung ' + i) })
  run('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', D + 'frames/f%05d.jpg', '-i', a, '-frames:v', N, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', String(N / 30), '-movflags', '+faststart', b])
  const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', b, '-vf', 'scale=270:480,blackdetect=d=0.1,freezedetect=d=1:n=-55dB', '-an', '-f', 'null', '-']).stderr.toString()
  console.log(N, 'khung', (N / 30).toFixed(2), 'giây\n' + (log.split('\n').filter((l) => /black_start|freeze_start|freeze_dur/.test(l)).join('\n') || 'không khung đen, không đứng hình'))
  if (N / 30 >= 180) throw Error('dài quá 3 phút')
  process.exit()
}
const s = await startStaticServer({ extraMount: os.homedir() + '/.code-video/assets/scenes' }), br = await launchHeadlessBrowser()
try {
  const p = await br.newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 900)) })
  await p.goto(`${s.baseUrl}/${page}/index.html?${mode}=1${wide ? '&aspect=16:9' : ''}${mode === 'still' && a && a !== 'all' ? '&ids=' + a : ''}`)
  for (let i = 0; !(await p.evaluate(() => !!window.info)); i++) { if (errors.length || i > 360) throw Error(errors.join('\n') || 'nạp quá 90 giây'); await new Promise((r) => setTimeout(r, 250)) }
  const { shots, dur, cover } = await p.evaluate(() => window.info)
  const shot = async (f, t, clean = false, id) => fs.writeFileSync(f, Buffer.from(await p.evaluate(([t, c, i]) => draw(t, c, i), [t, clean, id]), 'base64'))
  if (mode === 'still') {
    fs.rmSync(D + 'still', { recursive: true, force: true }); fs.mkdirSync(D + 'still'); let n = 0
    for (const k of shots) if (!a || a === 'all' || a.split(',').includes(k.id)) for (const u of (b ?? '.12,.5,.9').split(',').map(Number)) { await shot(`${D}still/${pad(n, 3)}.jpg`, k.start + (k.next - k.start) * u); console.log(n++, k.id, u) }
    if (cover && (!a || a === 'all' || a.split(',').includes('cover'))) { await shot(`${D}still/${pad(n, 3)}.jpg`, 0, 'title', 'cover'); console.log(n++, 'cover') }
    run('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', D + 'still/%03d.jpg', '-vf', `scale=300:-1,tile=6x${Math.ceil(Math.min(n, 18) / 6)}:padding=4`, D + 'sheet%d.jpg'])
    console.log('xem', D + 'sheet1.jpg')
  } else if (mode === 'check') {
    const bad = await p.evaluate(() => {
      const bad = {}; let prev = {}
      for (let t = 0; t < info.dur; t += 0.1) {
        const cur = {}, id = info.shots.find((s) => t < s.next).id; window.log = (a, c, x, z) => (cur[a] = [c, x, z, id]); setup(t)
        for (const [a, [c, x, z]] of Object.entries(cur)) { const o = prev[a]; if (o && o[3] === id && o[0] === c && /walk|sprint|carry|trudge|rush|tiptoe|run|prance|skip/.test(c) && Math.hypot(x - o[1], z - o[2]) < 0.02) bad[`${id}/${a}/${c}`] = (bad[`${id}/${a}/${c}`] ?? 0) + 1 }
        prev = cur
      }
      return bad
    })
    console.log('bước tại chỗ:', JSON.stringify(bad)); if (Object.keys(bad).length) process.exitCode = 1
  } else {
    const to = Number(b || Math.round(dur * 30)); fs.mkdirSync(D + 'frames', { recursive: true })
    for (let j = Number(a || 0); j < to; j++) { const f = `${D}frames/f${pad(j, 5)}.jpg`; if (fs.existsSync(f)) continue; await shot(f, (j + 0.01) / 30); if (j % 150 === 0) console.log(j, '/', to) }
    console.log('xong', to)
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally { await br.close(); await s.close() }
