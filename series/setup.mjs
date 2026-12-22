import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { PYTHON } from '../core/render/python.mjs'
import { venv } from './tools.mjs'

function run(cmd, ...args) {
  execFileSync(cmd, args, { stdio: 'inherit' })
}
if (Number(process.versions.node.split('.')[0]) < 20) throw Error('Cần Node.js 20+')
if (!existsSync('node_modules/playwright-core') || !existsSync('node_modules/three')) {
  run(process.execPath, process.env.npm_execpath, 'ci', '--no-audit', '--no-fund')
}
if (!existsSync(venv)) run(PYTHON, '-m', 'venv', 'out/venv')
run(venv, '-m', 'pip', 'install', '-r', 'series/requirements.txt')
console.log('Python cho các lệnh dựng phim và biến PYTHON', venv)
run(process.execPath, 'series/preview.mjs', ...process.argv.slice(2))
