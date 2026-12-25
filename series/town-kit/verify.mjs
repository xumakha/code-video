import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {startStaticServer} from '../../core/render/server.mjs'
import {launchHeadlessBrowser} from '../../core/render/browser.mjs'
const browser=await launchHeadlessBrowser()
const server=await startStaticServer()
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('response',r=>{if(!r.ok())console.error(r.status(),r.url())})
 await page.goto(server.baseUrl+'/series/town-kit/cast.html?capture')
 await page.waitForFunction(()=>window.ready,null,{timeout:15000})
 await page.evaluate(()=>window.verify())
 for(const key of ['cast','faces','clips','models','props']){
   const img=await page.evaluate(k=>window.sheet(k),key)
   fs.writeFileSync('out/town-library/'+key+'.jpg',Buffer.from(img.split(',')[1],'base64'))
   console.log(key)
 }
 await page.evaluate(()=>window.demo())
 const shot=t=>page.evaluate(s=>{
   window.frame(s)
   return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
 },t)
 const first=await shot(1)
 await shot(8)
 if(first!==await shot(1))throw Error('Seek mismatch')
 if(process.argv.includes('--film')){
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','out/town-library/demo.mp4'],{stdio:['pipe','ignore','inherit']})
  const closed=once(encoder,'close')
  try{
   for(let i=0;i<360;i++){
    if(!encoder.stdin.write(Buffer.from(await shot(i/30),'base64')))await once(encoder.stdin,'drain')
   }
  }finally{encoder.stdin.end()}
  if((await closed)[0])throw Error('Encoding failed')
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close();await server.close()}
