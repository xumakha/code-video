import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { delimiter, join } from 'node:path'
import { PYTHON } from '../core/render/python.mjs'
import { venv } from './tools.mjs'

const series = process.argv[2]
if (!['lang', 'phat-minh'].includes(series)) throw Error('npm run studio:check -- lang | phat-minh')
function check(ok, label) {
  console.log(ok ? '[OK]' : '[THIẾU]', label)
  if (!ok) process.exitCode = 1
}
check(Number(process.versions.node.split('.')[0]) >= 20, 'Node.js 20+')
check(existsSync('valley-ta/Montserrat-Black.ttf'), 'Montserrat Black')
if (process.platform === 'win32') {
  process.env.PATH +=
    delimiter + join(process.env.ProgramFiles || 'C:/Program Files', 'ClipClip/Tools/FFmpeg')
}
for (const cmd of ['ffmpeg', 'ffprobe']) {
  check(spawnSync(cmd, ['-version']).status === 0, cmd)
}
let browser
try {
  const { launchHeadlessBrowser } = await import('../core/render/browser.mjs')
  if (!existsSync('node_modules/three/build/three.module.js')) throw Error('Thiếu three')
  browser = await launchHeadlessBrowser()
  const page = await browser.newPage()
  check(
    await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')),
    'Chrome / WebGL 2',
  )
} catch (err) {
  check(false, 'npm run studio:setup, Chrome hoặc CHROME_PATH. ' + err.message.split('\n')[0])
} finally {
  await browser?.close()
}
const python = existsSync(venv) ? venv : PYTHON
const deps = spawnSync(python, ['-c', 'import numpy, scipy, PIL, fontTools'])
check(deps.status === 0, 'Python + series/requirements.txt (' + python + ')')
if (deps.status === 0) {
  const audio = spawnSync(python, ['-m', 'series.audio', series], {
    stdio: 'inherit',
    env: { ...process.env, PYTHONUTF8: '1' },
  })
  if (audio.status !== 0) process.exitCode = 1
}
