import {startStaticServer} from '../../core/render/server.mjs'
import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='out/motion-qa/'
fs.mkdirSync(dir,{recursive:true})
const server=await startStaticServer()
const b=await launchHeadlessBrowser()
try{
 const p=await b.newPage({viewport:{width:1100,height:720}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 await p.goto(server.baseUrl+'/series/town-kit/motions.html?capture')
 await p.waitForFunction(()=>window.ready,null,{timeout:12000})
 assert.equal(await p.evaluate(()=>window.count),180)
 await p.screenshot({path:dir+'ui.jpg'})
 await p.evaluate(()=>{document.querySelector('#screen').style.cssText='width:340px;height:340px;flex:none'})
 await p.waitForTimeout(100)
 for(let i=0;i<113;i++){
  const data=await p.evaluate(i=>window.preview(i,.47),i)
  fs.writeFileSync(dir+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 assert.equal(await p.evaluate(()=>window.preview(1,.47)), 'data:image/jpeg;base64,'+fs.readFileSync(dir+'1.jpg').toString('base64'))
 assert.deepEqual(errors,[])
 console.log('113 previews OK, 180 clips, repeatable seeks')
}finally{await b.close();await server.close()}
