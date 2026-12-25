import {existsSync} from 'node:fs'
import {startStaticServer} from '../../core/render/server.mjs'

if (!existsSync('out/town-library/catalog.json')) {
  throw Error('Run python series/town-kit/import_town.py with a trusted Town Story Engine path first.')
}
const server = await startStaticServer({port: Number(process.env.TOWN_PORT || 18846)})
console.log(server.baseUrl + '/series/town-kit/cast.html')
