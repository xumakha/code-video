import { mkdirSync, writeFileSync } from 'node:fs'
import { startStaticServer } from '../core/render/server.mjs'
import { launchHeadlessBrowser } from '../core/render/browser.mjs'

const samples = {
  lang: [0, 0.32, 2.5, 4.65, 5.5],
  'phat-minh': [0, 1.35, 2.8, 3.25, 5.3],
}
const key = process.argv[2]
if (key && !Object.hasOwn(samples, key)) throw Error('Chọn lang hoặc phat-minh')
const browser = await launchHeadlessBrowser()
const server = await startStaticServer()
try {
  mkdirSync('out/series', { recursive: true })
  for (const [name, times] of Object.entries(samples)) {
    if (key && key !== name) continue
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const url = new URL('/series/check.html?aspect=9:16&capture=1', server.baseUrl)
    if (name === 'phat-minh') url.searchParams.set('invention', '1')
    await page.goto(url.href)
    await page.waitForFunction(() => window.READY && window.seekTo)
    const jpg = await page.evaluate((times) => {
      const canvas = document.createElement('canvas')
      canvas.width = 225 * times.length
      canvas.height = 400
      const ctx = canvas.getContext('2d')
      const frame = document.getElementById('explainer-canvas')
      if (frame.width * 16 !== frame.height * 9) throw Error('Expected portrait video')
      times.forEach((sec, i) => {
        if (sec >= window.DUR) throw Error('Missing sample at ' + sec)
        window.seekTo(sec)
        ctx.drawImage(frame, i * 225, 0, 225, 400)
      })
      return canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
    }, times)
    await page.close()
    if (errors.length) throw Error(errors.join('\n'))
    const file = 'out/series/' + name + '.jpg'
    writeFileSync(file, Buffer.from(jpg, 'base64'))
    console.log(file)
  }
} finally {
  await browser.close()
  await server.close()
}
