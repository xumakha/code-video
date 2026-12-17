import {startStaticServer} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir='out/promise/',srv=await startStaticServer(),browser=await launchHeadlessBrowser()
const page=await browser.newPage()
page.on('pageerror',console.error);page.on('console',v=>{if(v.type()==='error')console.log(v.text())})
try{
await page.goto(srv.baseUrl+'/promise/index.html?capture=1&aspect=9:16&scale=.333333&layout=1')
await page.waitForFunction(()=>window.planView!==undefined)
for(let i=0;i<6;i++)fs.writeFileSync(dir+'plan'+i+'.jpg',Buffer.from(await page.evaluate(i=>window.planView(i),i),'base64'))
execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+'plan%d.jpg','-vf','scale=220:392,tile=3x2','-frames:v','1','-q:v','2',dir+'layout.jpg'])
}finally{await browser.close();await srv.close()}
