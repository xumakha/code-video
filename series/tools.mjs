import { resolve } from 'node:path'

export const venv = resolve(
  'out/venv',
  process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
)
