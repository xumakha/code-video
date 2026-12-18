import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const dir='out/dad/',srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
const wide=process.argv.includes('wide'),full=process.argv.includes('full')
page.on('pageerror',err=>console.log(err.stack))
async function open(q=''){
 await page.goto(srv.baseUrl+'/dad/index.html?capture=1&aspect='+(wide||q.includes('angle')?'16%3A9':'9%3A16')+q);
 await page.waitForFunction(()=>window.READY,null,{timeout:45000})}
try{
 await open()
 const {shots}=JSON.parse(fs.readFileSync('dad/timing.json','utf8'))
 fs.writeFileSync(dir+'BO_CHO_CON.png',Buffer.from(await page.evaluate(()=>window.still()),'base64'))
 const start=Math.round(shots[23]*30),end=Math.round(shots[26]*30)
 fs.mkdirSync(dir+'tape',{recursive:true})
 for(let n=start;n<end;n++){
  const b=await page.evaluate(i=>window.tape(i),n)
  fs.writeFileSync(dir+'tape/'+String(n-start).padStart(4,'0')+'.jpg',Buffer.from(b,'base64'))
 }
 execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',dir+'tape/%04d.jpg','-ss',String(start/30),'-i',dir+'mix.wav','-t',String((end-start)/30),'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac',dir+'gia-dinh.mp4'])
}finally{await browser.close();await srv.close()}