import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
process.env.CODE_VIDEO_DIR=path.join(os.homedir(),'Downloads','video 3d','cua-tu-dong')
const out='out/pizza36/',full=process.argv.includes('full'),dir=out+'frames/'
fs.mkdirSync(dir,{recursive:true})
const srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
try{
const page=await browser.newPage({viewport:{width:1080,height:1920}})
page.on('pageerror',console.error)
await page.goto(srv.baseUrl+'/pizza36/index.html?capture=1&aspect=9%3A16')
await page.waitForFunction(()=>window.READY,null,{timeout:5500})
await page.evaluate(()=>{
let c=document.createElement('canvas');c.width=720;c.height=1280
let ctx=c.getContext('2d');ctx.imageSmoothingQuality='high'
window.frame=t=>{window.seekTo(t);ctx.drawImage(document.getElementById('explainer-canvas'),0,0,720,1280);return c.toDataURL('image/jpeg',.962).split(',')[1]}
})
const tests=[1,5.5,9,11.8,13,15.9,17.8,19.1,21.45,26.5,28,31,35,38,41,46,50,53,54,57,60,63,66,69,72,74.5,75.5,78.8,80,83.5]
for(let i=0;i<(full?2550:tests.length);i++){
let buf=Buffer.from(await page.evaluate(t=>window.frame(t),full?i/30:tests[i]),'base64')
fs.writeFileSync(full?dir+String(i).padStart(4,'0')+'.jpg':out+'test'+i+'.jpg',buf)
if(full&&i%150===0)console.log(i)
}
}finally{await browser.close();await srv.close()}
if(full){
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'%04d.jpg','-i',out+'mix.wav','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',videoPath('cua-tu-dong.mp4')])
for(let f of ['post.txt','cua-tu-dong.srt'])fs.copyFileSync(out+f,videoPath(f))
fs.copyFileSync(dir+'0000.jpg',videoPath('thumbnail.jpg'))
}

