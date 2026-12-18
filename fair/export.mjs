import {startStaticServer,REPO_ROOT} from '../core/render/server.mjs'
import {launchHeadlessBrowser} from '../core/render/browser.mjs'
import {videoPath} from '../core/render/video-path.mjs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
process.env.CODE_VIDEO_DIR=path.join(path.dirname(videoPath('folder')),'vong-du-quay')
const out='out/fair/', dest=videoPath('vong-du-quay.mp4')
const {shots}=JSON.parse(fs.readFileSync('fair/timing.json','utf8'))
const frames=shots.map(s=>Math.round(30*s)), n=frames.at(-1)
if(!fs.existsSync(out+'mix.wav'))throw Error('Run python fair/music.py')
const dir=out+'frames/'
fs.mkdirSync(dir,{recursive:true})
const audit=JSON.parse(fs.readFileSync(out+'audit.json','utf8'))
if(Object.keys(audit.errors).length||audit.total!==n)throw Error('Run node fair/validate.mjs')
const check=fs.readFileSync(out+'readcheck.log')
if(!JSON.parse(check.toString(check[0]===255?'utf16le':'utf8').replace(/^\uFEFF/,'')).passed) throw Error('Readcheck failed')
const cacheKey=createHash('sha256')
for(const file of ['fair/index.html','out/fair/scene.json','fair/timing.json','core/runtime/stage.js','core/runtime/motion.js','valley-ta/Montserrat-Black.ttf'])cacheKey.update(fs.readFileSync(file))
const signature=cacheKey.digest('hex')
const frameName=i=>dir+String(i).padStart(5,'0')+'.jpg'
console.time('render');const srv=await startStaticServer({rootDir:REPO_ROOT}),browser=await launchHeadlessBrowser()
try{
 const page=await browser.newPage({viewport:{width:1080,height:1920}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 await page.goto(srv.baseUrl+'/fair/index.html?capture=1&aspect=9%3A16')
 await page.waitForFunction(()=>window.READY)
 const count=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=720;c.height=1280
   const ctx=c.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high'
   const src=document.getElementById('explainer-canvas')
   window.frame=f=>{window.seekTo(f/30);ctx.drawImage(src,0,0,720,1280);return c.toDataURL('image/jpeg',.975).split(',')[1]}
   return Math.round(30*window.DUR)
 })
 if(n!==count)throw Error('Picture and sound duration mismatch')
 for(let k=0;k<frames.length-1;k++){
   const key=dir+'shot-'+k+'.key'
   const cached=fs.existsSync(key)&&fs.readFileSync(key,'utf8')===signature
   if(!cached)fs.writeFileSync(key,signature)
   for(let i=frames[k];i<frames[k+1];i++){
     if(cached&&fs.existsSync(frameName(i))&&fs.statSync(frameName(i)).size>1500)continue
     const image=Buffer.from(await page.evaluate(i=>window.frame(i),i),'base64')
     if(errors.length)throw Error(errors.join('\n'))
     fs.writeFileSync(frameName(i)+'.tmp',image)
     fs.renameSync(frameName(i)+'.tmp',frameName(i))
   }
   console.log('shot',k+1,'/ 37, frames',frames[k+1],'/',n)
 }
}finally{await browser.close();await srv.close()}
execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-start_number','0','-i',dir+'%05d.jpg','-i',out+'mix.wav','-frames:v',String(n),'-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-metadata','title=Lười leo 100 bậc thang nên bạn xây luôn thứ này?!','-movflags','+faststart',dest],{stdio:'inherit'})
for(const [src,ext] of [[out+'thumbnail.png','png'],[out+'vong-du-quay.srt','srt'],['fair/post.txt','txt']])fs.copyFileSync(src,videoPath('vong-du-quay.'+ext))
fs.copyFileSync(out+'fair.blend',videoPath('vong-du-quay.blend'))
fs.copyFileSync('fair/caption.txt',videoPath('caption.txt'))
console.log('Encoded',n,dest)

console.timeEnd('render')