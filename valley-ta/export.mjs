import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import { videoPath } from "../core/render/video-path.mjs"
import fs from 'node:fs'
const srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
const page=await browser.newPage({viewport:{width:1080,height:1920}})
page.on('pageerror',e=>console.error(e.stack))
const out='out/valley-ta/'
fs.mkdirSync(out,{recursive:true})
try{
await page.goto(srv.baseUrl+'/valley-ta/index.html?capture=1&aspect=9%3A16')
await page.waitForFunction(()=>window.READY)
const n=await page.evaluate(()=>{
 const c=document.createElement('canvas');c.width=720;c.height=1280
 const ctx=c.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high'
 const src=document.getElementById('explainer-canvas')
 window.frame=f=>{window.seekTo(f/30);ctx.drawImage(src,0,0,720,1280);return c.toDataURL('image/jpeg',.965).split(',')[1]}
 return Math.round(30*window.DUR)
})
const proc=spawn('ffmpeg',['-v','error','-y','-framerate','30','-f','image2pipe','-vcodec','mjpeg','-i','-','-i',out+'mix.wav','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-metadata','title=Khi bạn quá lười đi đường đèo!','-movflags','+faststart',videoPath('duong-deo-tuan-anh.mp4')],{stdio:['pipe','ignore','inherit']})
const end=once(proc,'close')
for(let i=0;i<n;i++){
 const frame=Buffer.from(await page.evaluate(i=>window.frame(i),i),'base64')
 if(!proc.stdin.write(frame))await once(proc.stdin,'drain')
 if(i%300===0)console.log(i,n)
}
proc.stdin.end()
const [status]=await end;if(status!==0)throw Error('Encode failure')
console.log('Encoded',n)
}finally{await browser.close();await srv.close()}
