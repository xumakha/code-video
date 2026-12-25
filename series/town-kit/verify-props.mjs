import fs from 'node:fs'
import {startStaticServer} from '../../core/render/server.mjs'
import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
const server=await startStaticServer(),browser=await launchHeadlessBrowser()
const dir='out/prop-source/',items=JSON.parse(fs.readFileSync('series/town-kit/local-props/catalog.json')), results={}
fs.mkdirSync(dir,{recursive:true})
const errors=[]
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(!r.ok())errors.push(r.url())})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
 await page.goto(server.baseUrl+'/series/town-kit/props-check.html')
 await page.waitForFunction(()=>window.ready,null,{timeout:15000})
 for(const [i,id] of Object.keys(items).entries()){
  try{
   const [image,dims]=await page.evaluate(id=>window.shot(id),id)
   fs.writeFileSync(dir+i+'.webp',Buffer.from(image.split(',')[1],'base64'))
   results[id]={...items[id],image,dims}
  }catch(e){errors.push(id+e.message.slice(0,160))}
 }
 fs.writeFileSync(dir+'preview.jpg',Buffer.from((await page.evaluate(()=>window.test())).split(',')[1],'base64'))
 fs.writeFileSync(dir+'credits.txt',await page.evaluate(()=>window.attribution))
 fs.writeFileSync(dir+'results.json',JSON.stringify(results))
 console.log('Loaded',Object.keys(results).length,'Errors',errors.length,errors.slice(0,6))
 if(errors.length)process.exitCode=1
}finally{await browser.close();await server.close()}
