import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import crypto from 'node:crypto'
const srv=await startStaticServer(),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage()
await page.goto(srv.baseUrl+'/promise/index.html?capture=1&aspect=9:16&scale=.333333')
await page.waitForFunction(()=>window.READY===true,null,{timeout:90000})
const {events,shots}=JSON.parse(fs.readFileSync('out/promise/plan.json'))
let times=[...new Set([...events.flatMap(e=>[e.time-.05,e.time+.17,e.time+.54]),...shots.map(s=>s.start+(s.end-s.start)*.47)])].sort((a,b)=>a-b)
const hash=async t=>crypto.createHash('sha256').update(await page.evaluate(t=>window.snap(t),t)).digest('hex')
const old={},diff=[]
for(const t of times) old[t]=await hash(t)
for(const t of times.reverse())if(await hash(t)!==old[t])diff.push([t,shots.find(s=>s.start<=t&&t<s.end)?.action])
console.log(times.length,diff)
fs.writeFileSync('out/promise/scrub.json',JSON.stringify({total:times.length,diff}))
if(diff.length)process.exitCode=1
}finally{await browser.close();await srv.close()}
